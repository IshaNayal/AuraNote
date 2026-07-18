/**
 * Drizzle ORM Database Client
 * 
 * DONE:
 * - Opens SQLite database 'auranote.db' using expo-sqlite
 * - Initializes Drizzle ORM with schema for type-safe queries
 * 
 * NEXT:
 * - Run migrations on app startup: await db.migrate()
 * - Add database reset/seed utility for development
 * - Add query logging in dev mode
 */

import { openDatabaseSync } from 'expo-sqlite';
import { drizzle } from 'drizzle-orm/expo-sqlite';
import * as schema from '../../database/schema';

// Open SQLite database synchronusly
export const expoDb = openDatabaseSync('auranote.db');

// Pass it to drizzle
export const db = drizzle(expoDb, { schema });
