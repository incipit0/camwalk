"""Small synthetic controls for the western survey. No archives or network needed."""
import unittest

import numpy as np

from west_canopy import LEFT, TOP, peaks, select


class CanopyTests(unittest.TestCase):
    def test_return_spread(self):
        y, x = np.mgrid[-24:25, -24:25]
        radius = x*x + y*y
        crown = np.where(radius <= 36, 16.0 - 0.2*radius, 0).astype('float32')
        # The same dome without a return gap could be a roof.
        self.assertFalse(list(peaks(crown, np.zeros_like(crown))))
        peak, = list(peaks(crown, np.where(radius <= 25, 11.0, 0)))
        _, i, j, h, r = peak
        self.assertEqual((i, j), (24, 24))
        self.assertTrue(15 < h < 16)
        self.assertTrue(5 <= r <= 7)
        # A narrow line of multiple returns is insufficient.
        self.assertFalse(list(peaks(crown, np.where(x == 0, 10.0, 0))))

    def test_clearance_and_clustering(self):
        def project(east, north):
            return east - LEFT - .5, TOP - north - .5

        def polygon(x):
            return [[(x-1, -1), (x+1, -1), (x+1, 1), (x-1, 1)], []]

        geo = dict(corridors=[[(0, 10), (100, 10)]], streets=[([(10, -10), (10, 10)], 3.4)],
                   buildings=[polygon(20)], water=[polygon(30)], rivers=[[(40, -8), (40, 8)]],
                   walls=[[(50, -5), (50, 5)]], objects=[(60, 2)], plazas=[polygon(70)],
                   trees=[(80, 5)])
        # Each item is negative score, row, column, height, radius.
        blocked = [(-18, 0, x, 18, 6) for x in range(10, 81, 10)]
        pair = [(-9, 0, 90, 12, 4), (-16, 0, 96, 18, 5)]
        outside = [(-16, 42, 96, 18, 5)]
        # Preserve the higher surveyed peak, regardless of input order.
        rows = blocked + pair + outside
        expected = [[960, 0, 180, 50]]
        self.assertEqual(select(geo, project, rows), expected)
        self.assertEqual(select(geo, project, reversed(rows)), expected)


if __name__ == '__main__':
    unittest.main()
