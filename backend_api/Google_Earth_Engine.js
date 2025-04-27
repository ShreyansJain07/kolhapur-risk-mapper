// Run this code on Google Earth Engine

var powerLines = ee.FeatureCollection('projects/ee-shreyansjain1603/assets/data_converted');

var buffer50m = powerLines.map(function(f) { return f.buffer(50, 1); });

var studyArea = buffer50m.union(1);

var startDate = ee.Date('2020-01-01');
var endDate = ee.Date('2024-12-31');

// --- Landsat 8 Processing ---
var maskScaleAndSelectL8 = function(image) {
  var qa = image.select('QA_PIXEL');
  var cloudShadowBitMask = (1 << 4);
  var cloudsBitMask = (1 << 3);
  var dilatedCloudBitMask = (1 << 1);
  var mask = qa.bitwiseAnd(cloudShadowBitMask).eq(0)
                 .and(qa.bitwiseAnd(cloudsBitMask).eq(0))
                 .and(qa.bitwiseAnd(dilatedCloudBitMask).eq(0));
  var opticalBands = image.select('SR_B.*').multiply(0.0000275).add(-0.2);
  return image.addBands(opticalBands, null, true)
              .updateMask(mask)
              .select(['SR_B2', 'SR_B3', 'SR_B4', 'SR_B5'])
              .copyProperties(image, ['system:time_start']);
};

var calculateLandsatIndices = function(image) {
  var ndvi = image.normalizedDifference(['SR_B5', 'SR_B4']).rename('NDVI');
  var ndwi = image.normalizedDifference(['SR_B3', 'SR_B5']).rename('NDWI');
  var cvi = image.expression('(NIR * RED) / (GREEN * GREEN)', {
                 'NIR': image.select('SR_B5'), 'RED': image.select('SR_B4'), 'GREEN': image.select('SR_B3')
               }).rename('CVI');
  var evi = image.expression('2.5 * ((NIR - RED) / (NIR + 6 * RED - 7.5 * BLUE + 1))', {
                 'NIR': image.select('SR_B5'), 'RED': image.select('SR_B4'), 'BLUE': image.select('SR_B2')
               }).rename('EVI');
  
  return ee.Image.cat([ndvi, ndwi, cvi, evi])
             .copyProperties(image, ['system:time_start']); // Copy time from original L8
};

var landsatIndexed = ee.ImageCollection('LANDSAT/LC08/C02/T1_L2')
  .filterBounds(studyArea)
  .filterDate(startDate, endDate)
  .map(maskScaleAndSelectL8)
  .map(calculateLandsatIndices);

// --- MODIS LST ---
var modisLST = ee.ImageCollection('MODIS/061/MOD11A1') // Daily 1km
  .filterBounds(studyArea)
  .filterDate(startDate, endDate)
  .map(function(image) {
    var lstCelsius = image.select('LST_Day_1km').multiply(0.02).subtract(273.15).rename('LST');
    return lstCelsius.copyProperties(image, ['system:time_start']);
  });

// --- AGBD and Tree Cover (Static Images) ---
var agbdImage = ee.ImageCollection('NASA/ORNL/biomass_carbon_density/v1')
  .filterBounds(studyArea)
  .select('agb')
  .mean()
  .rename('agb');

var treeCoverImage = ee.ImageCollection('MODIS/006/MOD44B') // Yearly VCF
  .filterBounds(studyArea)
  .filterDate(startDate, endDate)
  .select('Percent_Tree_Cover')
  .mean()
  .rename('Percent_Tree_Cover');

var staticLayers = agbdImage.addBands(treeCoverImage);

var nWeeks = endDate.difference(startDate, 'week').round();
var weeks = ee.List.sequence(0, nWeeks.subtract(1));

var weeklyData = weeks.map(function(w) {
  var weekStartDate = startDate.advance(ee.Number(w), 'week');
  var weekEndDate = weekStartDate.advance(1, 'week');

  var landsatWeeklyFiltered = landsatIndexed.filterDate(weekStartDate, weekEndDate);
  var lstWeeklyFiltered = modisLST.filterDate(weekStartDate, weekEndDate);

  var landsatWeeklyMean = ee.Algorithms.If(
      landsatWeeklyFiltered.size().gt(0),
      landsatWeeklyFiltered.mean(),
      ee.Image([0, 0, 0, 0]).rename(['NDVI', 'NDWI', 'CVI', 'EVI']).updateMask(ee.Image(0))
  );

  var lstWeeklyMean = ee.Algorithms.If(
      lstWeeklyFiltered.size().gt(0),
      lstWeeklyFiltered.mean(),
      ee.Image(0).rename('LST').updateMask(ee.Image(0))
  );

  var combinedWeekly = ee.Image(landsatWeeklyMean)
      .addBands(ee.Image(lstWeeklyMean))
      .addBands(staticLayers);

  return combinedWeekly.reduceRegions({
    collection: buffer50m,
    reducer: ee.Reducer.mean(),
    scale: 30,
  }).map(function(f) {
    return f.set({
      'year': weekStartDate.get('year'),
      'week': weekStartDate.get('week'),
      'isodate': weekStartDate.format('YYYY-MM-dd')
    });
  });
});

var finalFeatures = ee.FeatureCollection(weeklyData).flatten();

Export.table.toDrive({
  collection: finalFeatures,
  description: 'PowerLines_Weekly_Data_Fixed',
  folder: 'GEE_Exports',
  fileFormat: 'CSV',
  selectors: ['isodate', 'year', 'week', 'NDVI', 'NDWI', 'CVI', 'EVI', 'LST', 'agb', 'Percent_Tree_Cover']
});

print('Export Task Created: PowerLines_Weekly_Data_Fixed');