import { StyleSheet, Text, View } from 'react-native';

import { theme } from '@/theme';

/** Renders the currently active external WebVTT cue above the native video controls. */
export function SubtitleOverlay({ text, bottom = 96 }: { text: string | null; bottom?: number }) {
  if (!text) return null;
  return (
    <View pointerEvents="none" style={[styles.wrap, { bottom }]}>
      <Text style={styles.text}>{text}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    position: 'absolute',
    left: 20,
    right: 20,
    alignItems: 'center',
  },
  text: {
    color: theme.colors.white,
    fontSize: 17,
    lineHeight: 23,
    fontWeight: '600',
    textAlign: 'center',
    backgroundColor: 'rgba(0,0,0,0.62)',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 6,
    overflow: 'hidden',
    textShadowColor: 'rgba(0,0,0,0.9)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 3,
  },
});
