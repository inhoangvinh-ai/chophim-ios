import { FlatList, StyleSheet, type StyleProp, type ViewStyle } from 'react-native';
import type { ReactElement } from 'react';

import { MovieCard } from '@/components/movie-card';
import { useGridColumns } from '@/lib/grid';
import { theme } from '@/theme';
import type { Movie } from '@/types/models';

interface MovieGridProps {
  movies: Movie[];
  header?: ReactElement | null;
  empty?: ReactElement | null;
  footer?: ReactElement | null;
  onEndReached?: () => void;
  refreshing?: boolean;
  onRefresh?: () => void;
  contentContainerStyle?: StyleProp<ViewStyle>;
}

export function MovieGrid({
  movies,
  header,
  empty,
  footer,
  onEndReached,
  refreshing = false,
  onRefresh,
  contentContainerStyle,
}: MovieGridProps) {
  const { columns, gap, padding, cardWidth } = useGridColumns();

  return (
    <FlatList
      key={columns}
      data={movies}
      numColumns={columns}
      keyExtractor={(item) => item.slug}
      renderItem={({ item }) => <MovieCard movie={item} width={cardWidth} />}
      columnWrapperStyle={{ gap, paddingHorizontal: padding }}
      contentContainerStyle={[styles.content, { gap: 18 }, contentContainerStyle]}
      ListHeaderComponent={header ?? undefined}
      ListEmptyComponent={empty ?? undefined}
      ListFooterComponent={footer ?? undefined}
      onEndReached={onEndReached}
      onEndReachedThreshold={0.6}
      refreshing={refreshing}
      onRefresh={onRefresh}
      showsVerticalScrollIndicator={false}
      keyboardShouldPersistTaps="handled"
      keyboardDismissMode="on-drag"
      style={styles.list}
    />
  );
}

const styles = StyleSheet.create({
  list: {
    flex: 1,
    width: '100%',
    maxWidth: 1100,
    alignSelf: 'center',
  },
  content: {
    paddingTop: theme.spacing.md,
    paddingBottom: theme.spacing.xxxl,
  },
});
