/**
 * Root Layout
 * 
 * DONE:
 * - Drizzle migrations run on app startup via useMigrations hook
 * - Loading / error states displayed during migration
 * 
 * NEXT:
 * - Wrap with auth provider (Clerk)
 * - Add splash screen logic
 * - Handle deep links
 */

import { Stack } from "expo-router";
import { useMigrations } from 'drizzle-orm/expo-sqlite/migrator';
import { db } from '../lib/drizzle';
import migrations from '../database/migrations/migrations';
import { View, Text } from 'react-native';
import { ThemeProvider } from '../context/ThemeContext';

export default function RootLayout() {
  const { success, error } = useMigrations(db, migrations);

  if (error) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
        <Text>Migration Error: {error.message}</Text>
      </View>
    );
  }

  if (!success) {
    return null;
  }

  return (
    <ThemeProvider>
      <Stack
        screenOptions={{
          headerShown: false,
        }}
      />
    </ThemeProvider>
  );
}