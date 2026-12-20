# CamWalk third-party notices

The [Apache License, Version 2.0](LICENSE) covers CamWalk’s original source code, including the procedural modelling code. The data and assets used by that code retain their own terms. Keep the relevant source credits and licence notices with any material you redistribute.

## Map and survey data

- **© [OpenStreetMap contributors](https://www.openstreetmap.org/copyright).** The adapted [map database](client/src/geo/README.md), [building heights](tools/heights/README.md) and [tree canopy database](client/src/three/vegetation/README.md) are available under the [Open Database Licence 1.0](https://opendatacommons.org/licenses/odbl/1-0/).
- **Environment Agency.** © Environment Agency copyright and/or database right 2022. All rights reserved. The source LiDAR data is available under the [Open Government Licence v3.0](https://www.nationalarchives.gov.uk/doc/open-government-licence/version/3/). See the [terrain and roof surveys](client/public/heights/credits.html) and [vegetation survey](client/public/vegetation/credits.html) for the datasets used.
- **Department for Transport.** CamWalk uses [National Public Transport Access Nodes (NaPTAN)](https://www.data.gov.uk/dataset/ff93ffc1-6656-47d8-9155-85ea0b8f2251/naptan) to identify and position bus stops. © Crown copyright and database right 2026. Contains public sector information licensed under the [Open Government Licence v3.0](https://www.nationalarchives.gov.uk/doc/open-government-licence/version/3/).

## Environmental audio

The crowd and duck sounds use field recordings released under [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/). The [recording credits](client/src/audio/field/README.md) list the creators, original recordings and edits for each sound.

## Photographs, materials and rendered views

The [photo credits](client/public/reconstructions/credits.html) list photographers, original images, changes and licences by location. In the running app, open **Photo credits** to browse them. The licence and version vary by image, including CC BY and CC BY-SA. The same credits are relevant when sharing [map tiles and street previews](client/public/atlas) that incorporate those images.

- [Xu Zhimo memorial stone Kings College Cambridge 1 of 2](https://commons.wikimedia.org/wiki/File:Xu_Zhimo_memorial_stone_Kings_College_Cambridge_1_of_2.JPG) by Charles01, via Wikimedia Commons. The [original photograph](client/public/xu-zhimo/stone.jpg) and adapted marble texture (cropped, projected, contrast adjusted on the inscription and tiled on the rough sides and back) are licensed under [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/).
- [William Pitt sculpture at Pembroke College, Cambridge](https://commons.wikimedia.org/wiki/File:William_Pitt_sculpture_at_Pembroke_College,_Cambridge.jpg) by Vysotsky, via Wikimedia Commons. The [source image](client/public/memorials/pitt.jpg) and sections projected onto the statue and library window are licensed under [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/).
- [Marlowe-Fletcher Plaque](https://commons.wikimedia.org/wiki/File:Marlowe-Fletcher_Plaque.JPG) by Wozzy25, via Wikimedia Commons. The [source image](client/public/memorials/marlowe.jpg) and its projection onto the Corpus Christi Old Court memorial are licensed under [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/).
- [War Memorial at Pembroke College, Cambridge](https://commons.wikimedia.org/wiki/File:War_Memorial_at_Pembroke_College,_Cambridge.jpg) by Vysotsky, via Wikimedia Commons. The [source image](client/public/memorials/hitcham.jpg) and perspective-adjusted crops of its three panels are licensed under [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/).
- [King’s College Chapel and Wilkins’ Screen](client/public/chapel/README.md) lists the source for each façade texture.
- [Panorama sources](client/public/panoramas/README.md) covers the CC0 Pembroke photograph and Bastian Greshake Tzovaras’s CC BY-SA 4.0 street photographs. The [reconstruction notes](tools/reconstruction/README.md) identify the street adaptations, triangulated points and depth grids shared under CC BY-SA 4.0.
- [Material sources](client/public/materials/README.md) and [vegetation credits](client/public/vegetation/credits.html) identify the CC0 surfaces, lighting environments, shop interiors and plant textures.

## Software and fonts

The [client](client/package.json), [server](server/package.json) and [development tools](package.json) use third-party packages. The [lockfile](package-lock.json) records their versions. When distributing a build, include the applicable licence texts and notices from the packages you bundle.

Nunito (Copyright 2014 The Nunito Project Authors) and Pixelify Sans (Copyright 2021 The Pixelify Sans Project Authors) use the [SIL Open Font License 1.1](https://openfontlicense.org/open-font-license-official-text/). After `npm ci`, their full notices are in `node_modules/@fontsource/nunito/LICENSE` and `node_modules/@fontsource/pixelify-sans/LICENSE`.
