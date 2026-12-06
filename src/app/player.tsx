import { useEvent, useEventListener } from 'expo';
import { router, useLocalSearchParams } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useVideoPlayer, VideoView, type VideoSource } from 'expo-video';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ActivityIndicator,
  AppState,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { imageUrl, resolveMediaUrl } from '@/api/config';
import { SubtitleOverlay } from '@/components/subtitle-overlay';
import { formatDuration } from '@/lib/format';
import { findCue, parseVtt, type SubtitleCue } from '@/lib/vtt';
import { recordHistory } from '@/store/library';
import { theme } from '@/theme';
import type { Movie } from '@/types/models';

const HLS_PATTERN = /\.m3u8(?:$|[?#])/i;
const SAVE_INTERVAL_SECONDS = 5;
const MIN_SAVE_POSITION_SECONDS = 3;

function first(value: string | string[] | undefined): string | undefined {
  return Array.isArray(value) ? value[0] : value;
}

function readStartPosition(value: string | undefined): number {
  const parsed = Number(value);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : 0;
}

export default function PlayerScreen() {
  const params = useLocalSearchParams<{
    url?: string | string[];
    movieName?: string | string[];
    movieSlug?: string | string[];
    poster?: string | string[];
    serverName?: string | string[];
    episodeName?: string | string[];
    episodeSlug?: string | string[];
    subtitleUrl?: string | string[];
    subtitleLabel?: string | string[];
    position?: string | string[];
  }>();
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();

  const url = resolveMediaUrl(first(params.url)) ?? '';
  const movieName = first(params.movieName) ?? 'Phim';
  const movieSlug = first(params.movieSlug) ?? '';
  const poster = first(params.poster) ?? '';
  const serverName = first(params.serverName) ?? '';
  const episodeName = first(params.episodeName) ?? '';
  const episodeSlug = first(params.episodeSlug) ?? '';
  const subtitleUrl = resolveMediaUrl(first(params.subtitleUrl)) ?? '';
  const subtitleLabel = first(params.subtitleLabel) ?? '';
  const startPosition = readStartPosition(first(params.position));

  const isLandscape = width > height;
  const [expanded, setExpanded] = useState(isLandscape);
  const [cues, setCues] = useState<SubtitleCue[]>([]);
  const [cueText, setCueText] = useState<string | null>(null);
  const [subtitleEnabled, setSubtitleEnabled] = useState(true);
  const [subtitleLoading, setSubtitleLoading] = useState(false);
  const [subtitleError, setSubtitleError] = useState<string | null>(null);
  const wasLandscape = useRef(isLandscape);

  // Watching a video in landscape should always use the full-screen layout.
  // Rotating back to portrait returns to the normal player screen.
  useEffect(() => {
    if (isLandscape) {
      setExpanded(true);
    } else if (wasLandscape.current) {
      setExpanded(false);
    }
    wasLandscape.current = isLandscape;
  }, [isLandscape]);

  const artwork = useMemo(() => imageUrl(poster, 600), [poster]);

  const source = useMemo<VideoSource>(() => {
    if (!url) return null;
    return {
      uri: url,
      contentType: HLS_PATTERN.test(url) ? 'hls' : 'auto',
      metadata: {
        title: episodeName ? `${movieName} · ${episodeName}` : movieName,
        artist: 'Chophim',
        artwork,
      },
    };
  }, [url, movieName, episodeName, artwork]);

  const player = useVideoPlayer(source, (instance) => {
    instance.timeUpdateEventInterval = 0.5;
    instance.staysActiveInBackground = true;
    instance.showNowPlayingNotification = true;
    instance.keepScreenOnWhilePlaying = true;
    instance.play();
  });

  const statusEvent = useEvent(player, 'statusChange', { status: player.status });
  const playingEvent = useEvent(player, 'playingChange', { isPlaying: player.playing });
  const isPlaying = Boolean(playingEvent.isPlaying);

  // Keep the latest progress in a ref so we only persist every few seconds
  // and never lose the final position when the screen unmounts.
  const progressRef = useRef({ position: startPosition, duration: 0, lastSaved: 0 });

  useEffect(() => {
    progressRef.current = { position: startPosition, duration: 0, lastSaved: 0 };
  }, [startPosition, url]);

  const movie = useMemo<Movie>(
    () => ({
      _id: movieSlug || url,
      name: movieName,
      slug: movieSlug,
      origin_name: '',
      type: 'single',
      poster_url: poster,
      thumb_url: poster,
    }),
    [movieSlug, movieName, poster, url]
  );

  const saveProgress = useCallback(
    (force: boolean) => {
      const { position, duration, lastSaved } = progressRef.current;
      if (!movieSlug || !url || duration <= 0) return;
      if (position < MIN_SAVE_POSITION_SECONDS) return;
      if (!force && Math.abs(position - lastSaved) < SAVE_INTERVAL_SECONDS) return;

      const finalPosition = position >= duration - 1 ? duration : position;
      progressRef.current.lastSaved = finalPosition;
      recordHistory({
        movie,
        serverName,
        episodeName,
        episodeSlug,
        linkM3u8: url,
        subtitleUrl: subtitleUrl || null,
        subtitleLabel: subtitleLabel || null,
        position: finalPosition,
        duration,
        updatedAt: Date.now(),
      });
    },
    [
      movie,
      movieSlug,
      url,
      serverName,
      episodeName,
      episodeSlug,
      subtitleUrl,
      subtitleLabel,
    ]
  );

  // Persist on unmount and whenever the app leaves the foreground.
  useEffect(() => () => saveProgress(true), [saveProgress]);

  useEffect(() => {
    const subscription = AppState.addEventListener('change', (state) => {
      if (state !== 'active') saveProgress(true);
    });
    return () => subscription.remove();
  }, [saveProgress]);

  // Resume once the source has loaded, then make sure the stream starts.
  const resumeApplied = useRef(false);
  useEffect(() => {
    resumeApplied.current = false;
  }, [url]);

  useEventListener(player, 'sourceLoad', () => {
    if (!resumeApplied.current) {
      resumeApplied.current = true;
      const duration = player.duration;
      if (
        startPosition > 5 &&
        (!Number.isFinite(duration) || duration <= 0 || startPosition < duration - 5)
      ) {
        player.currentTime = startPosition;
      }
    }
    player.play();
  });

  useEventListener(player, 'timeUpdate', ({ currentTime }) => {
    progressRef.current.position = currentTime;
    const duration = player.duration;
    if (Number.isFinite(duration) && duration > 0) progressRef.current.duration = duration;

    saveProgress(false);

    const text = subtitleEnabled ? (findCue(cues, currentTime)?.text ?? null) : null;
    setCueText((previous) => (previous === text ? previous : text));
  });

  // External WebVTT is fetched and rendered by the app: expo-video cannot
  // attach sidecar subtitle files, especially on iOS HLS playback.
  useEffect(() => {
    if (!subtitleUrl) {
      setCues([]);
      setCueText(null);
      setSubtitleError(null);
      setSubtitleLoading(false);
      return;
    }

    const controller = new AbortController();
    let active = true;

    setCues([]);
    setCueText(null);
    setSubtitleEnabled(true);
    setSubtitleError(null);
    setSubtitleLoading(true);

    fetch(subtitleUrl, {
      signal: controller.signal,
      headers: { Accept: 'text/vtt, text/plain, */*' },
    })
      .then(async (response) => {
        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        return response.text();
      })
      .then((text) => {
        if (!active) return;
        const parsed = parseVtt(text);
        setCues(parsed);
        if (parsed.length === 0) {
          setSubtitleError('Tệp phụ đề trống hoặc không hợp lệ.');
        }
      })
      .catch((error: unknown) => {
        if (!active) return;
        if (error instanceof Error && error.name === 'AbortError') return;
        setSubtitleError(error instanceof Error ? error.message : 'Không tải được phụ đề.');
      })
      .finally(() => {
        if (active) setSubtitleLoading(false);
      });

    return () => {
      active = false;
      controller.abort();
    };
  }, [subtitleUrl]);

  const close = useCallback(() => {
    saveProgress(true);
    player.pause();
    if (router.canGoBack()) router.back();
    else router.replace('/');
  }, [player, saveProgress]);

  const togglePlayback = useCallback(() => {
    if (player.playing) player.pause();
    else player.play();
  }, [player]);

  const toggleSubtitles = useCallback(() => {
    if (subtitleEnabled) setCueText(null);
    setSubtitleEnabled((value) => !value);
  }, [subtitleEnabled]);

  const retry = useCallback(() => {
    if (!source) return;
    player.replaceAsync(source).then(() => player.play()).catch(() => {});
  }, [player, source]);

  if (!url) {
    return (
      <View style={styles.screen}>
        <StatusBar style="light" />
        <View style={styles.missing}>
          <Text style={styles.missingTitle}>Không có luồng phát</Text>
          <Text style={styles.missingText}>
            Tập phim này chưa có đường dẫn video. Hãy quay lại và chọn server hoặc tập khác.
          </Text>
          <Pressable
            accessibilityRole="button"
            onPress={close}
            style={({ pressed }) => [styles.primaryButton, pressed && styles.pressed]}>
            <Text style={styles.primaryButtonText}>Quay lại</Text>
          </Pressable>
        </View>
      </View>
    );
  }

  const videoHeight = Math.min(width * (9 / 16), height * 0.58);
  const subtitleReady = cues.length > 0;
  const subtitleStatus = subtitleLoading
    ? 'Đang tải phụ đề…'
    : subtitleError
      ? subtitleError
      : subtitleReady
        ? `${subtitleLabel || 'Phụ đề ngoài'} · ${cues.length} dòng`
        : 'Tập này không có phụ đề ngoài.';
  const headerTitle = [
    serverName,
    episodeName,
  ]
    .filter(Boolean)
    .join(' • ');

  const header = (
    <View style={[styles.header, { paddingTop: insets.top + theme.spacing.sm }]}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Quay lại"
        onPress={close}
        hitSlop={10}
        style={({ pressed }) => [styles.roundButton, pressed && styles.pressed]}>
        <Text style={styles.roundGlyph}>‹</Text>
      </Pressable>

      <View style={styles.headerText}>
        <Text style={styles.headerTitle} numberOfLines={1}>
          {movieName}
        </Text>
        {headerTitle ? (
          <Text style={styles.headerSubtitle} numberOfLines={1}>
            {headerTitle}
          </Text>
        ) : null}
      </View>

      <Pressable
        accessibilityRole="button"
        accessibilityLabel={subtitleEnabled ? 'Tắt phụ đề' : 'Bật phụ đề'}
        accessibilityState={{ disabled: !subtitleReady }}
        disabled={!subtitleReady}
        onPress={toggleSubtitles}
        hitSlop={10}
        style={({ pressed }) => [
          styles.roundButton,
          subtitleReady && subtitleEnabled && styles.roundButtonActive,
          !subtitleReady && styles.roundButtonDisabled,
          pressed && styles.pressed,
        ]}>
        <Text style={[styles.ccGlyph, subtitleReady && subtitleEnabled && styles.ccGlyphActive]}>
          CC
        </Text>
      </Pressable>
    </View>
  );

  return (
    <View style={styles.screen}>
      <StatusBar style="light" hidden={expanded} />

      {expanded ? (
        <View style={StyleSheet.absoluteFill}>
          <VideoView
            player={player}
            style={StyleSheet.absoluteFill}
            contentFit="contain"
            nativeControls
            fullscreenOptions={{ enable: false }}
            allowsPictureInPicture={false}
          />
          <SubtitleOverlay text={cueText} bottom={insets.bottom + 92} />

          <View
            pointerEvents="box-none"
            style={[
              styles.floatingControls,
              {
                paddingTop: insets.top + theme.spacing.sm,
                paddingLeft: insets.left + theme.spacing.lg,
                paddingRight: insets.right + theme.spacing.lg,
              },
            ]}>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Thoát toàn màn hình"
              onPress={() => setExpanded(false)}
              hitSlop={10}
              style={({ pressed }) => [styles.floatingButton, pressed && styles.pressed]}>
              <Text style={styles.roundGlyph}>‹</Text>
            </Pressable>

            <View style={styles.floatingControlsSpacer} />

            <Pressable
              accessibilityRole="button"
              accessibilityLabel={subtitleEnabled ? 'Tắt phụ đề' : 'Bật phụ đề'}
              accessibilityState={{ disabled: !subtitleReady }}
              disabled={!subtitleReady}
              onPress={toggleSubtitles}
              hitSlop={10}
              style={({ pressed }) => [
                styles.floatingButton,
                subtitleReady && subtitleEnabled && styles.roundButtonActive,
                !subtitleReady && styles.roundButtonDisabled,
                pressed && styles.pressed,
              ]}>
              <Text
                style={[
                  styles.ccGlyph,
                  subtitleReady && subtitleEnabled && styles.ccGlyphActive,
                ]}>
                CC
              </Text>
            </Pressable>
          </View>
        </View>
      ) : (
        <View style={styles.body}>
          {header}

          <View style={[styles.videoWrap, { height: videoHeight }]}>
            <VideoView
              player={player}
              style={StyleSheet.absoluteFill}
              contentFit="contain"
              nativeControls
              fullscreenOptions={{ enable: false }}
              allowsPictureInPicture
            />
            <SubtitleOverlay text={cueText} bottom={72} />
            {statusEvent.status === 'loading' ? (
              <View pointerEvents="none" style={styles.loadingBadge}>
                <ActivityIndicator color={theme.colors.white} size="small" />
                <Text style={styles.loadingText}>Đang tải luồng phát…</Text>
              </View>
            ) : null}
          </View>

          <ScrollView
            showsVerticalScrollIndicator={false}
            contentContainerStyle={[
              styles.info,
              { paddingBottom: insets.bottom + theme.spacing.xxl },
            ]}>
            <View style={styles.infoHeader}>
              <View style={styles.infoTitleBlock}>
                <Text style={styles.episodeLabel}>{episodeName || 'Đang phát'}</Text>
                <Text style={styles.infoTitle} numberOfLines={2}>
                  {movieName}
                </Text>
                {serverName ? <Text style={styles.infoMeta}>{serverName}</Text> : null}
              </View>

              {startPosition > 0 ? (
                <View style={styles.resumeBadge}>
                  <Text style={styles.resumeBadgeText}>
                    Tiếp tục từ {formatDuration(startPosition)}
                  </Text>
                </View>
              ) : null}
            </View>

            <View style={styles.controls}>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Tua lại 10 giây"
                onPress={() => player.seekBy(-10)}
                style={({ pressed }) => [styles.controlButton, pressed && styles.pressed]}>
                <Text style={styles.controlGlyph}>−10</Text>
                <Text style={styles.controlHint}>giây</Text>
              </Pressable>

              <Pressable
                accessibilityRole="button"
                accessibilityLabel={isPlaying ? 'Tạm dừng' : 'Phát'}
                onPress={togglePlayback}
                style={({ pressed }) => [
                  styles.playButton,
                  pressed && styles.pressed,
                ]}>
                <Text style={styles.playGlyph}>{isPlaying ? '❚❚' : '▶'}</Text>
              </Pressable>

              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Tua tới 10 giây"
                onPress={() => player.seekBy(10)}
                style={({ pressed }) => [styles.controlButton, pressed && styles.pressed]}>
                <Text style={styles.controlGlyph}>+10</Text>
                <Text style={styles.controlHint}>giây</Text>
              </Pressable>

              <View style={styles.controlSpacer} />

              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Phát lại từ đầu"
                onPress={() => {
                  player.currentTime = 0;
                  player.play();
                }}
                style={({ pressed }) => [styles.controlButton, pressed && styles.pressed]}>
                <Text style={styles.controlGlyph}>↺</Text>
                <Text style={styles.controlHint}>Đầu</Text>
              </Pressable>

              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Toàn màn hình"
                onPress={() => setExpanded(true)}
                style={({ pressed }) => [styles.controlButton, pressed && styles.pressed]}>
                <Text style={styles.controlGlyph}>⛶</Text>
                <Text style={styles.controlHint}>Rộng</Text>
              </Pressable>
            </View>

            {statusEvent.status === 'error' ? (
              <View style={styles.errorBox}>
                <Text style={styles.errorTitle}>Không phát được video</Text>
                <Text style={styles.errorText}>
                  {statusEvent.error?.message ??
                    'Luồng phát có thể đã hết hạn hoặc server đang gặp sự cố.'}
                </Text>
                <Pressable
                  accessibilityRole="button"
                  onPress={retry}
                  style={({ pressed }) => [styles.retryButton, pressed && styles.pressed]}>
                  <Text style={styles.retryText}>Thử lại</Text>
                </Pressable>
              </View>
            ) : null}

            <View style={styles.subtitleRow}>
              <View style={styles.subtitleInfo}>
                <Text style={styles.subtitleTitle}>Phụ đề ngoài</Text>
                <Text
                  style={[styles.subtitleStatus, subtitleError ? styles.subtitleStatusError : null]}
                  numberOfLines={2}>
                  {subtitleStatus}
                </Text>
              </View>

              <Pressable
                accessibilityRole="button"
                accessibilityLabel={subtitleEnabled ? 'Tắt phụ đề' : 'Bật phụ đề'}
                accessibilityState={{ disabled: !subtitleReady }}
                disabled={!subtitleReady}
                onPress={toggleSubtitles}
                style={({ pressed }) => [
                  styles.subtitleToggle,
                  subtitleReady && subtitleEnabled && styles.subtitleToggleActive,
                  !subtitleReady && styles.subtitleToggleDisabled,
                  pressed && styles.pressed,
                ]}>
                <Text
                  style={[
                    styles.subtitleToggleText,
                    subtitleReady && subtitleEnabled && styles.subtitleToggleTextActive,
                  ]}>
                  {subtitleEnabled && subtitleReady ? 'Đang bật' : 'Đang tắt'}
                </Text>
              </Pressable>
            </View>

            <Text style={styles.note}>
              Dùng thanh điều khiển của trình phát để tua hoặc chuyển sang chế độ toàn màn hình.
              Phụ đề ngoài được hiển thị bởi ứng dụng nên vẫn hoạt động khi xoay ngang.
            </Text>
          </ScrollView>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: theme.colors.black,
  },
  body: {
    flex: 1,
    backgroundColor: theme.colors.bg,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.md,
    paddingHorizontal: theme.spacing.lg,
    paddingBottom: theme.spacing.md,
    backgroundColor: theme.colors.bg,
  },
  floatingControls: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.md,
  },
  floatingControlsSpacer: {
    flex: 1,
  },
  floatingButton: {
    width: 42,
    height: 42,
    borderRadius: 21,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(0,0,0,0.55)',
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: 'rgba(255,255,255,0.22)',
  },
  headerText: {
    flex: 1,
    gap: 2,
  },
  headerTitle: {
    color: theme.colors.text,
    fontSize: 16,
    fontWeight: '800',
  },
  headerSubtitle: {
    color: theme.colors.textDim,
    fontSize: 12,
    fontWeight: '600',
  },
  roundButton: {
    width: 38,
    height: 38,
    borderRadius: 19,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: theme.colors.surfaceAlt,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: theme.colors.border,
  },
  roundButtonActive: {
    backgroundColor: theme.colors.brandSoft,
    borderColor: theme.colors.brand,
  },
  roundButtonDisabled: {
    opacity: 0.4,
  },
  roundGlyph: {
    color: theme.colors.white,
    fontSize: 28,
    lineHeight: 30,
    marginTop: -3,
    marginLeft: -2,
  },
  ccGlyph: {
    color: theme.colors.textFaint,
    fontSize: 12,
    fontWeight: '900',
    letterSpacing: 0.4,
  },
  ccGlyphActive: {
    color: theme.colors.brand,
  },
  videoWrap: {
    width: '100%',
    backgroundColor: theme.colors.black,
  },
  loadingBadge: {
    position: 'absolute',
    alignSelf: 'center',
    top: '50%',
    marginTop: -22,
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.sm,
    backgroundColor: 'rgba(0,0,0,0.65)',
    borderRadius: theme.radius.pill,
    paddingHorizontal: theme.spacing.md,
    paddingVertical: theme.spacing.sm,
  },
  loadingText: {
    color: theme.colors.white,
    fontSize: 12,
    fontWeight: '600',
  },
  info: {
    paddingHorizontal: theme.spacing.lg,
    paddingTop: theme.spacing.xl,
    gap: theme.spacing.lg,
  },
  infoHeader: {
    gap: theme.spacing.sm,
  },
  infoTitleBlock: {
    gap: 3,
  },
  episodeLabel: {
    color: theme.colors.brand,
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 1.4,
    textTransform: 'uppercase',
  },
  infoTitle: {
    color: theme.colors.text,
    fontSize: 24,
    lineHeight: 29,
    fontWeight: '900',
    letterSpacing: -0.4,
  },
  infoMeta: {
    color: theme.colors.textDim,
    fontSize: 13,
    fontWeight: '600',
  },
  resumeBadge: {
    alignSelf: 'flex-start',
    backgroundColor: theme.colors.brandSoft,
    borderRadius: theme.radius.pill,
    paddingHorizontal: theme.spacing.md,
    paddingVertical: 5,
  },
  resumeBadgeText: {
    color: theme.colors.text,
    fontSize: 11,
    fontWeight: '700',
  },
  controls: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.sm,
    padding: theme.spacing.sm,
    borderRadius: theme.radius.lg,
    backgroundColor: theme.colors.surface,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: theme.colors.borderSoft,
  },
  controlButton: {
    minWidth: 46,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 1,
    paddingVertical: theme.spacing.xs,
  },
  controlGlyph: {
    color: theme.colors.text,
    fontSize: 16,
    fontWeight: '800',
  },
  controlHint: {
    color: theme.colors.textFaint,
    fontSize: 9,
    fontWeight: '600',
  },
  playButton: {
    width: 46,
    height: 46,
    borderRadius: 23,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: theme.colors.brand,
  },
  playGlyph: {
    color: theme.colors.onBrand,
    fontSize: 15,
    fontWeight: '900',
    letterSpacing: -0.5,
  },
  controlSpacer: {
    flex: 1,
  },
  errorBox: {
    gap: theme.spacing.xs,
    padding: theme.spacing.md,
    borderRadius: theme.radius.md,
    backgroundColor: theme.colors.errorSoft,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: theme.colors.errorBorder,
  },
  errorTitle: {
    color: theme.colors.text,
    fontSize: 14,
    fontWeight: '800',
  },
  errorText: {
    color: theme.colors.textDim,
    fontSize: 12,
    lineHeight: 18,
  },
  retryButton: {
    alignSelf: 'flex-start',
    marginTop: theme.spacing.xs,
    backgroundColor: theme.colors.brand,
    borderRadius: theme.radius.pill,
    paddingHorizontal: theme.spacing.lg,
    paddingVertical: 7,
  },
  retryText: {
    color: theme.colors.onBrand,
    fontSize: 12,
    fontWeight: '800',
  },
  subtitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.md,
    paddingTop: theme.spacing.md,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: theme.colors.borderSoft,
  },
  subtitleInfo: {
    flex: 1,
    gap: 2,
  },
  subtitleTitle: {
    color: theme.colors.text,
    fontSize: 14,
    fontWeight: '700',
  },
  subtitleStatus: {
    color: theme.colors.textDim,
    fontSize: 12,
    lineHeight: 17,
  },
  subtitleStatusError: {
    color: theme.colors.error,
  },
  subtitleToggle: {
    borderRadius: theme.radius.pill,
    paddingHorizontal: theme.spacing.md,
    paddingVertical: 7,
    backgroundColor: theme.colors.surfaceAlt,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: theme.colors.border,
  },
  subtitleToggleActive: {
    backgroundColor: theme.colors.brandSoft,
    borderColor: theme.colors.brand,
  },
  subtitleToggleDisabled: {
    opacity: 0.45,
  },
  subtitleToggleText: {
    color: theme.colors.textDim,
    fontSize: 11,
    fontWeight: '700',
  },
  subtitleToggleTextActive: {
    color: theme.colors.brand,
  },
  note: {
    color: theme.colors.textFaint,
    fontSize: 12,
    lineHeight: 18,
  },
  missing: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: theme.spacing.md,
    paddingHorizontal: theme.spacing.xxl,
  },
  missingTitle: {
    color: theme.colors.text,
    fontSize: 20,
    fontWeight: '800',
    textAlign: 'center',
  },
  missingText: {
    color: theme.colors.textDim,
    fontSize: 14,
    lineHeight: 20,
    textAlign: 'center',
  },
  primaryButton: {
    marginTop: theme.spacing.sm,
    backgroundColor: theme.colors.brand,
    paddingHorizontal: theme.spacing.xl,
    paddingVertical: theme.spacing.md,
    borderRadius: theme.radius.pill,
  },
  primaryButtonText: {
    color: theme.colors.onBrand,
    fontSize: 14,
    fontWeight: '700',
  },
  pressed: {
    opacity: 0.7,
  },
});
