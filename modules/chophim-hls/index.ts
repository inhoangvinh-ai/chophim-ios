import { requireOptionalNativeModule } from 'expo-modules-core';

// The native side registers the expo-video transport provider in OnCreate.
// Requiring the module here makes sure that happens before the first player
// source is created. Optional so web and Android bundles still load.
export default requireOptionalNativeModule('ChophimHls');
