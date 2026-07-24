/**
 * Database Queries - Notes
 * 
 * DONE:
 * - Note interface with id, title, text, transcript, summary, isStarred, date, lastModified
 * - getNotes(): fetch all notes ordered by updatedAt DESC
 * - getNoteById(id): fetch single note
 * - saveNote(note): upsert into SQLite (update if exists, insert if new)
 * - deleteNote(id): remove note from DB
 * 
 * NEXT:
 * - Search notes by full-text or semantic similarity
 * - Filter by folder, tag, date range
 * - Batch operations (archive, delete multiple)
 * - Soft delete with trash/restore
 * - Add embedding vector column for RAG (semantic search)
 */

import { db } from '../../lib/drizzle';
import { notes } from '../schema';
import { eq, desc } from 'drizzle-orm';

export interface Note {
  id: string;
  title: string;
  text: string;
  transcript?: string;
  summary?: string;
  tasks?: string[];
  classification?: string;
  isStarred?: boolean;
  date: string;
  lastModified: number;
}

export const getNotes = async (): Promise<Note[]> => {
  const result = await db.select().from(notes).orderBy(desc(notes.updatedAt));
  return result.map(n => ({
    id: n.id,
    title: n.title,
    text: n.text,
    transcript: n.transcript || undefined,
    summary: n.summary || undefined,
    tasks: n.tasks ? JSON.parse(n.tasks) : undefined,
    classification: n.classification || undefined,
    isStarred: n.isStarred,
    date: new Date(n.createdAt).toLocaleDateString(),
    lastModified: new Date(n.updatedAt).getTime(),
  }));
};

export const getNoteById = async (id: string): Promise<Note | undefined> => {
  const result = await db.select().from(notes).where(eq(notes.id, id));
  if (result.length === 0) return undefined;
  const n = result[0];
  return {
    id: n.id,
    title: n.title,
    text: n.text,
    transcript: n.transcript || undefined,
    summary: n.summary || undefined,
    tasks: n.tasks ? JSON.parse(n.tasks) : undefined,
    classification: n.classification || undefined,
    isStarred: n.isStarred,
    date: new Date(n.createdAt).toLocaleDateString(),
    lastModified: new Date(n.updatedAt).getTime(),
  };
};

export const saveNote = async (note: Note): Promise<void> => {
  const existing = await db.select().from(notes).where(eq(notes.id, note.id));
  
  const modifiedDate = new Date(note.lastModified);
  
  if (existing.length > 0) {
    await db.update(notes).set({
      title: note.title,
      text: note.text,
      transcript: note.transcript || null,
      summary: note.summary || null,
      tasks: note.tasks ? JSON.stringify(note.tasks) : null,
      classification: note.classification || null,
      isStarred: note.isStarred || false,
      updatedAt: modifiedDate,
    }).where(eq(notes.id, note.id));
  } else {
    await db.insert(notes).values({
      id: note.id,
      title: note.title,
      text: note.text,
      transcript: note.transcript || null,
      summary: note.summary || null,
      tasks: note.tasks ? JSON.stringify(note.tasks) : null,
      classification: note.classification || null,
      isStarred: note.isStarred || false,
      createdAt: modifiedDate,
      updatedAt: modifiedDate,
    });
  }
};

export const deleteNote = async (id: string): Promise<void> => {
  await db.delete(notes).where(eq(notes.id, id));
};
