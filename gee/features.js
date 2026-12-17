// G1: Sentinel-2 values for three seasons of 2021 at the G2 points (Ejura-Sekyedumase)
var pts = ee.FeatureCollection('projects/dauntless-ember-447017-e7/assets/g1_points');
var aoi = pts.geometry().bounds().buffer(2000);
var s2  = ee.ImageCollection('COPERNICUS/S2_SR_HARMONIZED');
var cs  = ee.ImageCollection('GOOGLE/CLOUD_SCORE_PLUS/V1/S2_HARMONIZED');

// Median image for one season, keeping only clear pixels (Cloud Score+ of 0.6 or more)
function season(start, end, tag) {
  var img = s2.filterBounds(aoi).filterDate(start, end)
    .linkCollection(cs, ['cs'])
    .map(function (i) { return i.updateMask(i.select('cs').gte(0.6)); })
    .median();
  var ndvi = img.normalizedDifference(['B8', 'B4']);
  return img.select(['B4', 'B8', 'B11']).addBands(ndvi)
    .rename([tag + '_red', tag + '_nir', tag + '_swir', tag + '_ndvi']);
}

// Dry season, main season and late season of 2021: 12 values per point
var feats = season('2021-01-01', '2021-03-01', 'dry')
  .addBands(season('2021-05-01', '2021-09-01', 'main'))
  .addBands(season('2021-09-01', '2021-12-01', 'late'));

// 1) The 12 values at every point, saved as a CSV for the Python script
var table = feats.sampleRegions({collection: pts, properties: ['id', 'set', 'map', 'ref'], scale: 10});
Export.table.toDrive({collection: table, description: 'g1_features', fileFormat: 'CSV'});

// 2) A quick cropland map from the training points, only for looking at
var train = table.filter(ee.Filter.eq('set', 'train'));
var rf = ee.Classifier.smileRandomForest(300).train(train, 'ref', feats.bandNames());
Map.centerObject(aoi, 11);
Map.addLayer(feats.classify(rf).clip(aoi), {min: 0, max: 1, palette: ['f2e9d8', '2e7d32']}, 'Cropland (local model)');
