"""Estimate historic tree canopies using the Environment Agency's 2022 lidar.
Run after tools/heights/survey.py with its Python environment + scipy.
Pass a JSON export of centreTrees. Keep both survey additions out of the input.
"""
import json
import sys
from pathlib import Path
from urllib.request import urlopen
from zipfile import ZipFile

import numpy as np
import pyproj
import rasterio
import shapely
from rasterio.windows import Window
from scipy.ndimage import maximum_filter, gaussian_filter

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[3]
CACHE = ROOT / 'tools/heights/.venv'
TMP = HERE / '.venv'
pyproj.datadir.append_data_dir(str(CACHE))
proj = pyproj.Transformer.from_crs(4326, 27700, always_xy=True, accuracy=1, allow_ballpark=False)
city = json.loads((ROOT / 'client/src/geo/city.json').read_text(encoding='utf-8'))
land = json.loads((ROOT / 'client/src/geo/landscape.json').read_text(encoding='utf-8'))
p = city['projection']
mapped = [t for t in json.loads(Path(sys.argv[1]).read_text(encoding='utf-8')) if not t['id'].startswith(('l', 'v'))]
z, x = np.mgrid[-443:339, -444:374]
e, n = proj.transform(p['lon'] + x/p['east'], p['lat'] - z/p['north'])
mask = np.zeros(x.shape, bool)


def sample(product):
    out = np.zeros(x.shape, float)
    for grid, x0 in [('TL4055',540000), ('TL4555',545000)]:
        path = CACHE / f'{product}-{grid}.zip'
        if product == 'first_return_dsm':
            path = TMP / f'{grid}.zip'
            path.parent.mkdir(exist_ok=True)
            if not path.exists():
                uri = 'https://environment.data.gov.uk/tiles/collections/survey/lidar_composite_first_return_dsm/2022/1/'
                with urlopen(uri+grid, timeout=120) as response:
                    path.write_bytes(response.read())
        with ZipFile(path) as f:
            name, = [s for s in f.namelist() if s.endswith('.tif')]
        inside = (e >= x0) & (e < x0+5000)
        col = (e[inside] - x0).astype(int)
        row = (260000-n[inside]).astype(int)
        with rasterio.open(f'zip://{path.as_posix()}!{name}') as src:
            data = src.read(1, window=Window(col.min(), row.min(), np.ptp(col)+1, np.ptp(row)+1))
            out[inside] = data[row-row.min(),col-col.min()]
    return out


terrain = sample('dtm')
upper = sample('first_return_dsm') - terrain
lower = sample('last_return_dsm') - terrain
multi = upper - lower > 1.6
crown = np.where((upper > 3.2) & (upper < 39), upper, 0)
density = gaussian_filter(multi.astype(float), 2.)
canopy = gaussian_filter(crown, 1.7)
for obj in city['buildings'] + land['water']:
    b = shapely.Polygon(obj['points'], obj.get('holes', [])).buffer(0)
    lo, s, hi, u = (int(a) for a in b.bounds)
    sl = np.s_[max(0,s+442):u+445,max(0,lo+443):hi+446]
    mask[sl] |= shapely.contains_xy(b, x[sl], z[sl])

# Identify likely crowns. A strong difference between first and last returns
# helps separate trees from roofs. Avoid mapped walls, paths and quay edges.
trees = np.array([m['point'] for m in mapped])
ineligible = mask.copy()
for road in land['roads']:
    if len(road['points']) < 2:
        continue
    width = 4.2 if road['tags'].get('highway') in ('primary','residential','tertiary','unclassified') else 2.2
    b = shapely.LineString(road['points']).buffer(width)
    lo, s, hi, u = (int(a) for a in b.bounds)
    sl = np.s_[max(0,s+442):u+445,max(0,lo+443):hi+446]
    ineligible[sl] |= shapely.contains_xy(b,x[sl],z[sl])
ineligible |= maximum_filter(mask, 7)


def dimensions(i,j):
    window = np.s_[i-3:i+4,j-3:j+4]
    h = np.percentile(crown[window][~mask[window]],90)
    # Estimate radius from the median of 16 radial cuts at half crown height.
    angle, d = np.mgrid[0:2*np.pi:16j,1:13]
    r = np.rint(i + np.sin(angle)*d).astype(int)
    c = np.rint(j + np.cos(angle)*d).astype(int)
    cuts = (crown[r,c] > h*.48) & ~mask[r,c]
    length = np.maximum.accumulate(cuts[:,::-1],axis=1)[:,::-1]
    radial = np.median((np.cumprod(length & (np.cumsum(~cuts,axis=1) < 2),axis=1)).sum(axis=1))
    return [round(float(h),1),round(float(np.clip(radial,h*.18,min(h*.44,9.5))),1)]


measured = {}
missing = []
for entry in mapped:
    # Keep the manually calibrated Trinity pair independent of the peak fit.
    if entry['id'].startswith('t') and 'diameter_crown' in entry['tags']:
        continue
    j, i = round(entry['point'][0])+444,round(entry['point'][1])+443
    if not (12<i<canopy.shape[0]-13 and 12<j<canopy.shape[1]-13): continue
    if density[i,j] > .08 and canopy[i,j] > 3 and not mask[i,j]:
        measured[entry['id']] = dimensions(i,j)
peaks = (canopy == maximum_filter(canopy,11)) & (canopy>6.8) & (density>.19) & ~ineligible
chosen = sorted(np.argwhere(peaks), key=lambda ij: -canopy[tuple(ij)])
for i,j in chosen:
    if not (12<i<canopy.shape[0]-13 and 12<j<canopy.shape[1]-13): continue
    point = [int(x[i,j]),int(z[i,j])]
    if point[0] > -52 or not (-418 < point[0] < 344 and -424 < point[1] < 310): continue
    h, r = dimensions(i,j)
    if np.min(np.linalg.norm(trees-point,axis=1)) < max(6.5,r*1.33): continue
    trees = np.vstack([trees,point])
    key = 'l'+str(1000000+i*1000+j)
    missing.append({'id': key, 'point': point, 'tags': {'natural':'tree'}})
    measured[key] = [h,r]
print(len(measured),'canopies including',len(missing),'unmapped',measured.get('n1106279121'))
print(np.percentile(np.array(list(measured.values())),[0,20,50,90,100],axis=0))
(HERE/'canopy.json').write_text(json.dumps({'measured':measured,'missing':missing},separators=(',',':'))+'\n',encoding='utf-8')
