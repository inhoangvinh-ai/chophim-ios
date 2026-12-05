// https://docs.expo.dev/guides/using-eslint/
const { defineConfig } = require('eslint/config');
const expoConfig = require('eslint-config-expo/flat');

module.exports = defineConfig([
  expoConfig,
  {
    ignores: ['dist/*'],
  },
  {
    rules: {
      // Data fetching inside effects is the simplest pattern for this app and does not
      // imply an external store. Async state updates are still guarded by cleanup flags.
      'react-hooks/set-state-in-effect': 'off',
      // expo-video exposes an imperative player object. Seeking and playback control
      // require assigning to properties such as `player.currentTime`.
      'react-hooks/immutability': 'off',
    },
  },
]);
