import { useWindowDimensions } from 'react-native';

/** Responsive poster-grid dimensions used by Browse and Search. */
export function useGridColumns(maxWidth = 1100) {
  const { width } = useWindowDimensions();
  const columns = width >= 1000 ? 6 : width >= 820 ? 5 : width >= 600 ? 4 : 3;
  const contentWidth = Math.min(width, maxWidth);
  const padding = width >= 600 ? 24 : 16;
  const gap = width >= 600 ? 16 : 12;
  const cardWidth = Math.floor((contentWidth - padding * 2 - gap * (columns - 1)) / columns);

  return { columns, contentWidth, padding, gap, cardWidth };
}
