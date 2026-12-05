import { router } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';
import {
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { getHome } from '@/api/chophim';
import { Chip } from '@/components/chip';
import { HeroCarousel } from '@/components/hero-carousel';
import { MovieRail } from '@/components/movie-rail';
import { ErrorView, LoadingView } from '@/components/state-views';
import { theme } from '@/theme';
import type { HomeResponse } from '@/types/models';

type BrowseTarget = {
  title: string;
  list?: string;
  country?: string;
  genres?: string;
  type?: string;
};

const SECTION_TARGETS: Record<string, BrowseTarget> = {
  latest: { title: 'Phim mới cập nhật' },
  korean: { title: 'Phim Hàn Quốc', country: 'han-quoc' },
  chinese: { title: 'Phim Trung Quốc', country: 'trung-quoc' },
  'us-uk': { title: 'Phim Âu Mỹ', country: 'au-my' },
  'top10-series': { title: 'Top phim bộ', type: 'series' },
  series: { title: 'Phim bộ mới', list: 'phim-bo' },
  cinema: { title: 'Phim chiếu rạp', list: 'phim-chieu-rap' },
};

const QUICK_LINKS: BrowseTarget[] = [
  { title: 'Phim lẻ', list: 'phim-le' },
  { title: 'Phim bộ', list: 'phim-bo' },
  { title: 'Chiếu rạp', list: 'phim-chieu-rap' },
  { title: 'Hoạt hình', genres: 'hoat-hinh' },
  { title: 'Hàn Quốc', country: 'han-quoc' },
  { title: 'Âu Mỹ', country: 'au-my' },
];

function openBrowse(target: BrowseTarget) {
  const params: Record<string, string> = { title: target.title };
  if (target.list) params.list = target.list;
  if (target.country) params.country = target.country;
  if (target.genres) params.genres = target.genres;
  if (target.type) params.type = target.type;
  router.navigate({ pathname: '/browse', params });
}

export default function HomeScreen() {
  const [data, setData] = useState<HomeResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async (mode: 'initial' | 'refresh' = 'initial') => {
    if (mode === 'refresh') setRefreshing(true);
    else setLoading(true);
    setError(null);
    try {
      const response = await getHome();
      setData(response);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Không thể tải trang chủ.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  return (
    <SafeAreaView edges={['top']} style={styles.safeArea}>
      <View style={styles.topBar}>
        <View style={styles.brandRow}>
          <View style={styles.brandDot} />
          <Text style={styles.brand}>CHOPHIM</Text>
        </View>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Tìm kiếm"
          hitSlop={10}
          onPress={() => router.navigate('/search')}
          style={({ pressed }) => [styles.searchButton, pressed && styles.pressed]}>
          <Text style={styles.searchGlyph}>⌕</Text>
        </Pressable>
      </View>

      {loading && !data ? (
        <LoadingView label="Đang tải phim…" />
      ) : error && !data ? (
        <ErrorView message={error} onRetry={() => load()} />
      ) : data ? (
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.content}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={() => load('refresh')}
              tintColor={theme.colors.brand}
            />
          }>
          <HeroCarousel movies={data.hero} />

          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.quickLinks}>
            {QUICK_LINKS.map((target) => (
              <Chip key={target.title} label={target.title} onPress={() => openBrowse(target)} />
            ))}
          </ScrollView>

          {data.sections.map((section) => (
            <MovieRail
              key={section.id}
              title={section.title}
              movies={section.movies}
              layout={section.layout}
              onSeeAll={() => openBrowse(SECTION_TARGETS[section.id] ?? { title: section.title })}
            />
          ))}
        </ScrollView>
      ) : null}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: theme.colors.bg,
  },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: theme.spacing.lg,
    paddingTop: theme.spacing.xs,
    paddingBottom: theme.spacing.sm,
  },
  brandRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
  },
  brandDot: {
    width: 9,
    height: 9,
    borderRadius: 5,
    backgroundColor: theme.colors.brand,
  },
  brand: {
    color: theme.colors.text,
    fontSize: 17,
    fontWeight: '900',
    letterSpacing: 3,
  },
  searchButton: {
    width: 34,
    height: 34,
    borderRadius: 17,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: theme.colors.surfaceAlt,
  },
  searchGlyph: {
    color: theme.colors.text,
    fontSize: 20,
    fontWeight: '700',
    marginTop: -2,
  },
  content: {
    paddingBottom: theme.spacing.xxl,
  },
  quickLinks: {
    paddingHorizontal: theme.spacing.lg,
    paddingTop: theme.spacing.lg,
    gap: theme.spacing.sm,
  },
  pressed: {
    opacity: 0.65,
  },
});
