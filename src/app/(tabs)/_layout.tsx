import { Tabs } from 'expo-router/js-tabs';

import { ConfigTabBar } from '@/features/navigation/ConfigTabBar';

/**
 * All four screens are registered; which ones appear (and their order,
 * labels and icons) comes from config.tabs via ConfigTabBar.
 */
export default function TabLayout() {
  return (
    <Tabs tabBar={(props) => <ConfigTabBar {...props} />} screenOptions={{ headerShown: false, animation: 'fade' }}>
      <Tabs.Screen name="index" />
      <Tabs.Screen name="bookings" />
      <Tabs.Screen name="prescriptions" />
      <Tabs.Screen name="profile" />
    </Tabs>
  );
}
