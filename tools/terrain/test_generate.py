"""Fast checks for the offline terrain rules. No survey downloads."""
import json
import unittest

import numpy as np

from generate import DATUM, DOWNSTREAM, GRIDS, MOUND, POND, ROOT, encode, fit_edge, parent_plane, relative_height
from hydro import deltas


class TerrainTests(unittest.TestCase):
    def test_coverage(self):
        boundary = np.array(json.loads((ROOT / 'shared/boundary.json').read_text())).T
        west, north, east, south, _ = GRIDS[0]
        margin = np.array([east, south]) - boundary.max(axis=1)
        self.assertTrue((margin >= 400).all())
        self.assertTrue((boundary.min(axis=1) - [west, north] >= 400).all())

    def test_water_reference(self):
        # No adjustment to Queens', the upper river at Granta, or high ground.
        x = np.array([-167, -100, 1088, 1088])
        z = np.array([199, 310, -880, -880])
        ground = np.array([7.5, 6.81, 4.5, 12.0])
        expected = ground - [DATUM, DATUM, DOWNSTREAM, DATUM]
        np.testing.assert_allclose(relative_height(x, z, ground), expected)
        # Increasing survey levels must stay ordered through the transition.
        levels = relative_height(1088, -880, np.linspace(4, 10, 601))
        self.assertTrue((np.diff(levels) > 0).all())

    def test_jesus_lock(self):
        # The two upstream paths use the same reference as Queens'.
        # Hold the interior of Jesus Green clear of the common water plane.
        x = np.array([46.3, 92.9, 360.3, 393.9])
        z = np.array([-832.4, -876.8, -871.6, -999.7])
        odn = np.array([6.20, 6.27, 4.90, 5.00])
        expected = odn - [DATUM, DATUM, DOWNSTREAM, DOWNSTREAM]
        np.testing.assert_allclose(relative_height(x, z, odn), expected)
        # At the lock itself, rising ground must keep its order.
        levels = relative_height(223.3, -975.4, np.linspace(4, 10, 601))
        self.assertTrue((np.diff(levels) > 0).all())

    def test_refinement(self):
        parent = np.zeros((4, 4), dtype=np.int16)
        parent[1:3, 1:3] = [[17, 61], [33, 142]]
        child = np.zeros((5, 5), dtype=np.int16)
        outer = (0, 0, 12, 12, 4)
        fit_edge(parent, outer, (4, 4, 8, 8, 1), child)
        np.testing.assert_array_equal(parent[1:3, 1:3], [[16, 60], [32, 144]])
        np.testing.assert_array_equal(child[0], [16, 27, 38, 49, 60])
        np.testing.assert_array_equal(child[:, -1], [60, 81, 102, 123, 144])
        # Halfway through the feather, on the NW-SE diagonal.
        self.assertEqual(child[2, 2], (16 + 144) / 4)
        # Below the diagonal the north-east corner has zero weight.
        self.assertEqual(child[3, 2], .75 * (.25*16 + .25*32 + .5*144))
        with self.assertRaises(ValueError):
            fit_edge(parent, outer, (3, 4, 7, 8, 1), child)

    def test_insets(self):
        # The plane of each parent triangle, with a NW-SE diagonal.
        plane = parent_plane(np.array([[0, 8], [4, 20]]), (5, 5), 4)
        np.testing.assert_array_equal(plane[0], [0, 2, 4, 6, 8])
        np.testing.assert_array_equal(plane.diagonal(), [0, 5, 10, 15, 20])
        self.assertEqual(plane[3, 1], .25*0 + .5*4 + .25*20)
        # Both sit on cell corners of the outer grid, clear of each other.
        west, north, _, _, step = GRIDS[0]
        for x0, z0, x1, z1, _ in (MOUND, POND):
            self.assertFalse(any((x-west) % step for x in (x0, x1)) or any((z-north) % step for z in (z0, z1)))
        survey = json.loads((ROOT / 'shared/terrainData.json').read_text(encoding='ascii'))
        self.assertEqual([g['parent'] for g in survey['grids']], [-1, 0, 1, 2, 0, 0])

    def test_z64(self):
        # Covers signed deltas, continuation digits and the west-edge reset.
        heights = np.array([[20, 18, 18, 66], [3, 2, 23, 4]], dtype=np.int16)
        self.assertEqual(encode(heights), 'oBDAgDGBqBlB')

    def test_published_slopes(self):
        survey = json.loads((ROOT / 'shared/terrainData.json').read_text(encoding='ascii'))
        self.assertEqual(survey['codec'], 'z64')
        for grid in survey['grids']:
            rows = np.fromiter(deltas(grid['data']), dtype=np.int32)
            y = rows.reshape(grid['height'], grid['width']).cumsum(axis=1) / survey['scale']
            step = grid['step']
            dx, dz = np.diff(y, axis=1) / step, np.diff(y, axis=0) / step
            # Each triangle uses one east-west and one north-south edge.
            # The banks of the Hauser pond are steeper, but closed to walkers.
            limit = 1.7 if (grid['x'], grid['z']) == POND[:2] else .70
            self.assertLess(np.hypot(dx[:-1], dz[:, 1:]).max(), limit)
            self.assertLess(np.hypot(dx[1:], dz[:, :-1]).max(), limit)
            if step == 16:
                def ground(x, z):
                    return y[(z-grid['z'])//step, (x-grid['x'])//step]

                # Check the actual output near the riverside footway,
                # across the low inland green and on both road approaches.
                self.assertTrue(.45 < ground(48, -832) < .9)
                self.assertGreater(ground(208, -880), .2)
                self.assertAlmostEqual(ground(-48, -640) + DATUM, 7.55, delta=.03)
                self.assertAlmostEqual(ground(208, -1024) + DATUM, 8.37, delta=.03)
                crest = y[(-896 - grid['z']) // step, (-192 - grid['x']) // step]
                self.assertAlmostEqual(crest + DATUM, 32.26, delta=.6)


if __name__ == '__main__':
    unittest.main()
