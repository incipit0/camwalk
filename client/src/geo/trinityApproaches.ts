import { shop } from './shopApproach'

// Camera targets on the surveyed Trinity Street elevations. See
// docs/places/trinity-approaches.md for tenancy dates and doorway estimates.
export const trinityApproaches = [
  // East side. 14A is the narrow basement door beside Free People.
  shop(
    'w1288648571',
    'n302359385',
    '14A Trinity Street',
    'Basement entrance · Trinity Street',
    [50.31, -287.26],
    [53.33, -287.01],
    '2648',
    'Bar 2648',
    '2648 Cambridge'
  ),
  shop(
    'w1288648586',
    'n2379150443',
    'Clarendon Fine Art',
    '23–24 Trinity Street',
    [41.84, -345.49],
    [46.26, -346.78],
    '23 Trinity Street',
    '24 Trinity Street',
    'Clarendon Cambridge'
  ),
  // West side, running south from the Angel Court passage.
  shop(
    'w1288738591',
    'n2379150454',
    'Jigsaw',
    '27–28 Trinity Street',
    [49.29, -318.08],
    [45.39, -316.88],
    '27 Trinity Street',
    '28 Trinity Street'
  ),
  shop(
    'w1288738585',
    'n2379150455',
    'Seasalt',
    '29–30 Trinity Street',
    [51.6, -307.93],
    [47.81, -307.34],
    '29 Trinity Street',
    '30 Trinity Street',
    'Seasalt Cornwall'
  ),
  shop(
    'w1288738589',
    'n2379150435',
    'SageBrown',
    '31 Trinity Street',
    [52.36, -293.98],
    [48.83, -293.81],
    'Sage Brown'
  ),
  shop(
    'w1288738586',
    'n2379150440',
    'Monsoon',
    '32 Trinity Street',
    [52.3, -287.92],
    [48.57, -288.19],
    'Monsoon Boutique'
  ),
  shop(
    'w1288738587',
    'n2379150446',
    'Sweaty Betty',
    '38 Trinity Street',
    [45.9, -255.95],
    [42.29, -256.86],
    'Sweaty Betty Cambridge'
  ),
]
