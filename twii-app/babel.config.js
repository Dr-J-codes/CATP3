module.exports = function (api) {
  api.cache(true);
  return {
    presets: ['babel-preset-expo'],
    // Using Metro withNativeWind; Babel plugin disabled to avoid web bundling error
  };
}
