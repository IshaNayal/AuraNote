/**
 * Database Schema - Notes Table
 * 
 * DONE:
 * - notes table with columns: id (PK), title, text, transcript, summary, is_starred, created_at, updated_at
 * 
 * NEXT:
 * - Add folders table and folder_id foreign key
 * - Add tags table + note_tags join table
 * - Add embeddings table for RAG (vector column + note_id FK)
 * - Add sync_queue table for cloud sync
 * - Add settings table for user preferences
 */

import { sqliteTable, text, integer } from 'drizzle-orm/sqlite-core';

export const notes = sqliteTable('notes', {
  id: text('id').primaryKey(),
  title: text('title').notNull(),
  text: text('text').notNull(),
  transcript: text('transcript'),
  summary: text('summary'),
  tasks: text('tasks'),
  classification: text('classification'),
  isStarred: integer('is_starred', { mode: 'boolean' }).default(false).notNull(),
  createdAt: integer('created_at', { mode: 'timestamp' }).notNull(),
  updatedAt: integer('updated_at', { mode: 'timestamp' }).notNull(),
});
