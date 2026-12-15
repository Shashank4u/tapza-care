import { useQueryClient } from '@tanstack/react-query';
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { RefreshControl, StyleSheet, View, type ListViewToken } from 'react-native';
import Animated, { useAnimatedScrollHandler, useSharedValue } from 'react-native-reanimated';

import type { SectionConfig } from '@/api/types';
import { AppText } from '@/components/ui/AppText';
import { Icon } from '@/components/ui/Icon';
import { PressableScale } from '@/components/ui/PressableScale';
import { StateView } from '@/components/ui/StateView';
import { useLayoutConfig } from '@/config/ConfigProvider';
import type { Theme } from '@/theme/buildTheme';
import { useTheme, useThemedStyles } from '@/theme/ThemeProvider';

import { HomeHeader, useHeaderHeight } from './HomeHeader';
import { HomeScrollContext, type HomeScrollValues } from './HomeScrollContext';
import { HomeSkeleton } from './HomeSkeleton';
import { revealKey, useRevealStore } from './revealStore';
import { isKnownSectionType } from './sections/registry';
import { SectionRenderer } from './sections/SectionRenderer';

const VIEWABILITY = { itemVisiblePercentThreshold: 12, minimumViewTime: 0 };
const STAGGER_MS = 90;
const INITIAL_REVEAL = 4;

export function HomeScreen() {
  const theme = useTheme();
  const styles = useThemedStyles(makeStyles);
  const { t } = useTranslation();
  const queryClient = useQueryClient();
  const { config, source, error, isInitialLoading, isRefreshing, refetch } = useLayoutConfig();
  const headerHeight = useHeaderHeight();
  const [pulling, setPulling] = useState(false);

  const scrollY = useSharedValue(0);
  

  const onScroll = useAnimatedScrollHandler((e) => {
    scrollY.value = e.contentOffset.y;
  });

  // Reveal keys are namespaced by config version, so a festival switch
  // replays the animations without a reset (and without a reset race).
  const version = config?.version ?? 0;

  const scrollValues = useMemo<HomeScrollValues>(() => ({ scrollY, version }), [scrollY, version]);

  // Unknown types are filtered here too so they never take up a list cell.
  const sections = useMemo(() => (config?.sections ?? []).filter((s) => isKnownSectionType(s.type)), [config]);

  // FlatList forbids changing this callback on a mounted list, so it is
  // created once and reads the current version through a ref.
  const reveal = useRevealStore((st) => st.reveal);
  const versionRef = useRef(version);
  useLayoutEffect(() => {
    versionRef.current = version;
  }, [version]);
  const [onViewableItemsChanged] = useState(() => ({ viewableItems }: { viewableItems: ListViewToken[] }) => {
    const keys = viewableItems
      .map((v) => (v.item as SectionConfig | undefined)?.id)
      .filter((id): id is string => !!id)
      .map((id) => revealKey(versionRef.current, id));
    reveal(keys, STAGGER_MS);
  });

  // Viewability does not fire until the first scroll on some platforms (web),
  // so the first screenful is revealed explicitly when a config mounts.
  useEffect(() => {
    reveal(
      sections.slice(0, INITIAL_REVEAL).map((s) => revealKey(version, s.id)),
      STAGGER_MS,
    );
  }, [sections, version, reveal]);

  const onRefresh = useCallback(async () => {
    setPulling(true);
    refetch();
    await queryClient.invalidateQueries({ predicate: (q) => q.queryKey[0] !== 'config' });
    setPulling(false);
  }, [queryClient, refetch]);

  const notice =
    (source === 'cache' && error) || source === 'bundled' ? (
      <PressableScale onPress={refetch} accessibilityLabel={t('common.retry')} style={styles.notice}>
        <Icon name="cloud-offline-outline" size={20} color="warning" />
        <AppText variant="label" style={styles.flex}>
          {source === 'cache' ? t('home.savedCopy') : t('home.defaultCopy')}
        </AppText>
        <AppText variant="label" color="primary">
          {t('common.retry')}
        </AppText>
      </PressableScale>
    ) : null;

  return (
    <HomeScrollContext.Provider value={scrollValues}>
      <View style={styles.root}>
        {isInitialLoading ? (
          <View style={{ paddingTop: headerHeight }}>
            <HomeSkeleton />
          </View>
        ) : sections.length === 0 ? (
          <View style={{ paddingTop: headerHeight }}>
            <StateView kind="empty" icon="sparkles-outline" title={t('common.somethingWrong')} body={t('common.checkConnection')} actionLabel={t('common.retry')} onAction={refetch} />
          </View>
        ) : (
          <Animated.FlatList
            key={`config-v${version}`}
            data={sections}
            keyExtractor={(s) => s.id}
            renderItem={({ item }) => <SectionRenderer section={item} />}
            onScroll={onScroll}
            scrollEventThrottle={16}
            onViewableItemsChanged={onViewableItemsChanged}
            viewabilityConfig={VIEWABILITY}
            ListHeaderComponent={notice ?? undefined}
            contentContainerStyle={[styles.content, { paddingTop: headerHeight }]}
            showsVerticalScrollIndicator={false}
            initialNumToRender={4}
            windowSize={7}
            removeClippedSubviews
            refreshControl={
              <RefreshControl
                refreshing={pulling && isRefreshing}
                onRefresh={onRefresh}
                progressViewOffset={headerHeight}
                tintColor={theme.colors.primary}
                colors={[theme.colors.primary]}
                progressBackgroundColor={theme.colors.surface}
              />
            }
          />
        )}
        <HomeHeader scrollY={scrollY} />
      </View>
    </HomeScrollContext.Provider>
  );
}

const makeStyles = (t: Theme) =>
  StyleSheet.create({
    root: { flex: 1, backgroundColor: t.colors.background },
    content: { paddingBottom: t.spacing.huge },
    flex: { flex: 1 },
    notice: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: t.spacing.sm,
      marginHorizontal: t.spacing.lg,
      marginBottom: t.spacing.sm,
      padding: t.spacing.md,
      borderRadius: t.radius.md,
      backgroundColor: t.colors.accentSoft,
    },
  });
