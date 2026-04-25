module.exports = function (api) {
  api.cache(true);
  return {
    presets: [["babel-preset-expo", { unstable_transformImportMeta: true }]],
    // Must be last — transforms worklet functions for reanimated
    plugins: ["react-native-reanimated/plugin"],
  };
};
