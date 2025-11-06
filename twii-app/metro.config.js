// Enable NativeWind v4 CSS interop in Metro for all platforms (including web)
const { getDefaultConfig } = require('expo/metro-config');
const { withNativeWind } = require('nativewind/metro');

const config = getDefaultConfig(__dirname, { isCSSEnabled: true });

module.exports = withNativeWind(config, {
  input: './global.css',
});
