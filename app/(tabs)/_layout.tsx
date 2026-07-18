/**
 * Tab Navigation Layout
 * 
 * DONE:
 * - Bottom tab bar with 5 tabs: Home, Notes, Record, Explore, Profile
 * - Active tint color from theme
 * 
 * NEXT:
 * - Add Clerk auth guard (hide tabs if not authenticated)
 * - Add tab bar badges for pending transcriptions/tasks
 * - Add FAB on Notes tab for quick create
 */

import { Tabs } from "expo-router";
import React from "react";

import { theme } from "@/styles";

export default function TabLayout() {
  return (
    <Tabs
      screenOptions={{
        headerShown: false,

        tabBarActiveTintColor: theme.colors.primary,
        tabBarInactiveTintColor: theme.colors.textMuted,

        tabBarStyle: {
          backgroundColor: theme.colors.surface,
          borderTopWidth: 0,
        },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: "Home",
        }}
      />

      <Tabs.Screen
        name="explore"
        options={{
          title: "Explore",
        }}
      />

      <Tabs.Screen
        name="notes"
        options={{
          title: "Notes",
        }}
      />
    </Tabs>
  );
}