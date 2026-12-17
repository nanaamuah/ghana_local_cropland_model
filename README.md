# A local cropland model for Ejura-Sekyedumase District

This project follows on from [district_cropland](https://github.com/nanaamuah/district_cropland). It asks whether a simple model trained on local labels, using Sentinel-2 images from three seasons of 2021, can map cropland better than ESA WorldCover in the same district. A short report is in `report.qmd` ([view the rendered report](https://nanaamuah.github.io/ghana_local_cropland_model/report.html)).

## Data

- 250 labelled points from the district_cropland project (100 for training, 150 for testing), uploaded to Google Earth Engine as an asset
- Sentinel-2 surface reflectance (`COPERNICUS/S2_SR_HARMONIZED`) with Cloud Score+ for cloud masking, in Google Earth Engine
- WorldCover class areas (`map_area_ha.csv`) from the district_cropland project

## Folders

```
gee/features.js        Earth Engine script: season values at each point, exported as g1_features.csv
scripts/model.py       random forest, area-weighted accuracy, feature importance figure
data/raw/              g1_points.csv, g1_features.csv, map_area_ha.csv
outputs/               feature_importance.png
```

## How to run

1. Upload `g1_points.csv` to Earth Engine as a table asset and change the asset path in `gee/features.js`.
2. Run `gee/features.js` in the Earth Engine Code Editor and start the export in the Tasks tab.
3. Put `g1_features.csv` from Google Drive into `data/raw/`, then:

```
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
python scripts/model.py
```

## Results

On the 150 test points, the local model had an area-weighted accuracy of 0.80, against 0.76 for WorldCover. The dry-season shortwave infrared (SWIR) band was the most important input, followed by SWIR in the main and late seasons.

## AI use

I used Claude (Opus 5.5) to help write the README and report in a structured way, and Github Copilot to debug the scripts in Positron.

![Visitor Count](https://api.visitorbadge.io/api/visitors?path=nanaamuah/ghana_local_cropland_model&countColor=%23263759)
