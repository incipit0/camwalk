"""Small synthetic rasters exercise the offline fitter without survey downloads."""
import unittest

import numpy as np
import shapely

from regional import estimate, terrain


class RegionalRoof(unittest.TestCase):
    def setUp(self):
        self.x, self.y = terrain.WEST, terrain.NORTH - 16
        self.base = [(0, 0), (10, 0), (10, 8), (0, 8)]
        self.roof = np.full((16, 16), 6., dtype=np.float32)

    def fit(self, points=None, holes=()):
        def translate(ring):
            return [(self.x + x, self.y + y) for x, y in ring]
        poly = shapely.Polygon(translate(points or self.base), [translate(h) for h in holes])
        return estimate(poly, self.roof)

    def test_flat_and_outliers(self):
        self.roof[-2, 1] = 13
        self.roof[-2, 5] = 0
        self.assertEqual(self.fit(), ('flat', [60, 60]))

    def test_gable_eave_edge_survives_reversal_and_rotation(self):
        for i in range(8):
            self.roof[-1-i, :10] = 6 + .5 * min(i+.5, 7.5-i)
        self.roof[-2, 1] = 10.5
        for points in (self.base, list(reversed(self.base))):
            self.assertEqual(self.fit(points), ('gable', [60, 80, 1]))
            self.assertEqual(self.fit(points[1:] + points[:1]), ('gable', [60, 80, 2]))

    def test_court_excludes_tall_returns_and_forbids_a_gable(self):
        self.roof[-7:-1, 2:8] = 29
        hole = [(2, 1), (8, 1), (8, 7), (2, 7)]
        self.assertEqual(self.fit(holes=[hole]), ('flat', [60, 60]))
        for i in range(8):
            self.roof[-1-i, :10] = 6 + .5 * min(i+.5, 7.5-i)
        self.assertEqual(self.fit(holes=[hole])[0], 'bounds')

    def test_fail_closed(self):
        self.assertEqual(self.fit([(1, 1), (3, 1), (3, 3), (1, 3)]), ('small', None))
        self.roof[:, 2:8] = 0
        self.assertEqual(self.fit(), ('sparse', None))
        self.roof[-1, 0] = np.nan
        with self.assertRaisesRegex(ValueError, 'Missing surface'):
            self.fit()

    def test_low_annex_on_one_side(self):
        self.roof[:, :3] = 3
        self.roof[:, 3:] = 9
        self.assertEqual(self.fit(), ('flat', [90, 90]))


if __name__ == '__main__':
    unittest.main()
