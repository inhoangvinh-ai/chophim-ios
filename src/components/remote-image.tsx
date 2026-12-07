import { Image, type ImageProps } from 'expo-image';
import { useEffect, useMemo, useState, type ReactNode } from 'react';
import {
  StyleSheet,
  View,
  type StyleProp,
  type ViewStyle,
} from 'react-native';

import { imageCandidates } from '@/api/config';
import { brandMark } from '@/assets';
import { theme } from '@/theme';

interface RemoteImageProps extends Omit<ImageProps, 'source' | 'onError' | 'placeholder'> {
  uri?: string | null;
  fallbackUri?: string | null;
  width?: number;
  placeholder?: ReactNode;
  onError?: () => void;
}

export function RemoteImage({
  uri,
  fallbackUri,
  width = 500,
  placeholder,
  onError,
  style,
  ...props
}: RemoteImageProps) {
  const candidates = useMemo(() => {
    const list = [
      ...imageCandidates(uri, width),
      ...imageCandidates(fallbackUri, width),
    ];
    return [...new Set(list)];
  }, [fallbackUri, uri, width]);

  const [index, setIndex] = useState(0);

  useEffect(() => {
    setIndex(0);
  }, [fallbackUri, uri, width]);

  if (candidates.length === 0 || index >= candidates.length) {
    if (placeholder) return placeholder;
    return (
      <View style={[styles.placeholder, style as StyleProp<ViewStyle>]}>
        <Image source={brandMark} style={styles.placeholderMark} contentFit="contain" />
      </View>
    );
  }

  return (
    <Image
      {...props}
      style={style}
      source={candidates[index]}
      onError={() => {
        setIndex((value) => value + 1);
        onError?.();
      }}
    />
  );
}

const styles = StyleSheet.create({
  placeholder: {
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: theme.colors.surfaceAlt,
  },
  placeholderMark: {
    width: '58%',
    height: '58%',
    opacity: 0.5,
  },
});
