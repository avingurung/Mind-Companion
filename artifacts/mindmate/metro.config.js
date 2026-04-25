const { getDefaultConfig } = require("expo/metro-config");

// getDefaultConfig already auto-detects pnpm workspace roots, watchFolders, and nodeModulesPaths
module.exports = getDefaultConfig(__dirname);
