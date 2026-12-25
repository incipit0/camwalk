import type { PlacePlan } from '../../places'

// Trees on the green of Victoria Park and the tall ones in the gardens behind the
// houses, up to Primrose Croft and the school.
//
// Places, heights and crowns are read by eye off the Environment Agency 1 m first
// return survey flown on 11 December 2019. The survey of the green and of
// everything east of it lies almost 2 m south-east of the map, so those trees are
// moved back by that much. Kinds on the green: the conservation area appraisal of
// June 2012 names large whitebeams and birches with younger ashes between them.
// Which is which is an estimate. Two trees beside the drive of Primrose Croft
// stand up to 2 m further from it than in the survey. The kinds in the gardens are
// not known.
export default {
  trees: [
    [163.3, -1428.2, 13.2, 9, 'Sorbus'],
    [153.8, -1418.7, 12.6, 9, 'Sorbus'],
    [166.8, -1416.7, 12.8, 8.5, 'Betula'],
    [163.8, -1407.2, 10.6, 8.5, 'Sorbus'],
    [156.8, -1403.7, 13.0, 9, 'Sorbus'],
    [147.3, -1404.2, 11.2, 7.5, 'Betula'],
    [161.3, -1387.7, 11.6, 8, 'Fraxinus'],
    [153.3, -1385.7, 14.3, 9.5, 'Sorbus'],
    [145.3, -1383.7, 11.1, 6, 'Betula'],
    [158.3, -1378.2, 8.6, 7, 'Fraxinus'],
    [142.8, -1374.2, 13.7, 8, 'Sorbus'],
    [148.3, -1377.2, 13.9, 7, 'Betula'],
    [153.8, -1370.2, 14.3, 8, 'Sorbus'],
    [146.3, -1365.7, 14.2, 8, 'Sorbus'],
    [150.8, -1362.2, 12.5, 6.5, 'Betula'],
    [151.3, -1412.2, 5.2, 3.4, 'Fraxinus'],
    [21.6, -1446.3, 20.7, 17],
    [7.6, -1428.3, 14.6, 9],
    [15.6, -1366.3, 17.3, 8],
    [-0.4, -1418.3, 8.6, 6],
    [89.6, -1427.3, 12.1, 11],
    [85.6, -1361.3, 14.7, 11],
    [114.3, -1481.2, 11.4, 7.5],
    [122.3, -1443.2, 10.6, 5.5],
    [161.3, -1485.7, 19.9, 11],
    [171.3, -1474.2, 15.0, 9],
    [175.3, -1483.2, 14.4, 8],
    [184.3, -1476.2, 13.9, 8],
    [201.3, -1467.2, 12.9, 9],
    [210.3, -1449.2, 15.3, 9],
    [218.3, -1453.2, 17.4, 8.5],
    [220.3, -1444.2, 17.2, 11],
    [219.3, -1427.2, 17.6, 10],
    [233.3, -1438.2, 14.5, 7.5],
    [240.3, -1426.2, 20.8, 12],
    [251.3, -1421.2, 13.7, 9],
    [242.3, -1404.2, 15.5, 9],
    [209.3, -1383.2, 12.0, 7],
    [199.3, -1389.2, 9.8, 7],
    [239, -1360, 11.4, 9.5],
    [253, -1378.5, 8.1, 7],
    [74.6, -1369.3, 8.5, 5],
  ],
} satisfies PlacePlan
