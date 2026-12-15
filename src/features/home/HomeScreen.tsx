import { useQueryClient } from '@tanstack/react-query';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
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
import { isKnownSectionType } from './sections/registry';
import { SectionRenderer } from './sections/SectionRenderer';

const VIEWABILITY = { itemVisiblePercentThreshold: 12, minimumViewTime: 0 };
const STAGGER_MS = 90;

export function HomeScreen() {
  const theme = useTheme();
  const styles = useThemedStyles(makeStyles);
  const { t } = useTranslation();
  const queryClient = useQueryClient();
  const { config, source, isInitialLoading, isRefreshing, refetch } = useLayoutConfig();
  const headerHeight = useHeaderHeight();
  const [pulling, setPulling] = useState(false);

  const scrollY = useSharedValue(0);
  const revealed = useSharedValue<Record<string, number>>({});
  const scrollValues = useMemo<HomeScrollValues>(() => ({ scrollY, revealed }), [scrollY, revealed]);

  const onScroll = useAnimatedScrollHandler((e) => {
    scrollY.value = e.contentOffset.y;
  });

  // A new config (e.g. festival switch) replays the reveal animations.
  const version = config?.version;
  useEffect(() => {
    revealed.set({});
  }, [version, revealed]);

  // Unknown types are filtered here too so they never take up a list cell.
  const sections = useMemo(() => (config?.sections ?? []).filter((s) => isKnownSectionType(s.type)), [config]);

  // Stable callback identity is required by FlatList.
  const onViewableItemsChanged = useRef(({ viewableItems }: { viewableItems: ListViewToken[] }) => {
    const current = revealed.get();
    let order = 0;
    let next: Record<string, number> | null = null;
    for (const v of viewableItems) {
      const id = (v.item as SectionConfig | undefined)?.id;
      if (!id || current[id] !== undefined) continue;
      next = next ?? { ...current };
      next[id] = order++ * STAGGER_MS;
    }
    if (next) revealed.set(next);
  }).current;

  const onRefresh = useCallback(async () => {
    setPulling(true);
    refetch();
    await queryClient.invalidateQueries({ predicate: (q) => q.queryKey[0] !== 'config' });
    setPulling(false);
  }, [queryClient, refetch]);

  const notice =
    source === 'cache' || source === 'bundled' ? (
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
