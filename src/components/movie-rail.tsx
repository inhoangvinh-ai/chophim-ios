import { FlatList, Pressable, StyleSheet, Text, View } from 'react-native';

import { MovieCard } from '@/components/movie-card';
import { theme } from '@/theme';
import type { Movie } from '@/types/models';

interface MovieRailProps {
  title: string;
  movies: Movie[];
  layout?: string;
  onSeeAll?: () => void;
}

export function MovieRail({ title, movies, layout, onSeeAll }: MovieRailProps) {
  const landscape = layout === 'landscape';
  const ranked = layout === 'ranked';
  const cardWidth = landscape ? 230 : ranked ? 132 : 128;

  if (movies.length === 0) return null;

  return (
    <View style={styles.section}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>{title}</Text>
        {onSeeAll ? (
          <Pressable
            accessibilityRole="button"
            onPress={onSeeAll}
            hitSlop={8}
            style={({ pressed }) => pressed && styles.pressed}>
            <Text style={styles.seeAll}>Xem tất cả</Text>
          </Pressable>
        ) : null}
      </View>

      <FlatList
        horizontal
        data={movies}
        showsHorizontalScrollIndicator={false}
        keyExtractor={(item) => item.slug}
        contentContainerStyle={styles.listContent}
        renderItem={({ item, index }) => (
          <MovieCard
            movie={item}
            width={cardWidth}
            variant={landscape ? 'landscape' : 'poster'}
            rank={ranked ? index + 1 : undefined}
          />
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  section: {
    marginTop: theme.spacing.xl,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: theme.spacing.lg,
    marginBottom: theme.spacing.md,
  },
  headerTitle: {
    color: theme.colors.text,
    fontSize: 19,
    fontWeight: '800',
    letterSpacing: -0.2,
    flexShrink: 1,
  },
  seeAll: {
    color: theme.colors.textDim,
    fontSize: 13,
    fontWeight: '600',
  },
  listContent: {
    paddingHorizontal: theme.spacing.lg,
    gap: theme.spacing.md,
    paddingBottom: 2,
  },
  pressed: {
    opacity: 0.65,
  },
});
