import * as SQLite from 'expo-sqlite';
import * as SecureStore from 'expo-secure-store';
import CryptoJS from 'crypto-js';
import { InstagramProfile, Comment, DelayConfig, CommentHistory, PostingSession } from '../types';

const db = SQLite.openDatabaseSync('giveaway_master.db');

const ENCRYPTION_KEY_ALIAS = 'db_encryption_key';

async function getEncryptionKey(): Promise<string> {
  let key = await SecureStore.getItemAsync(ENCRYPTION_KEY_ALIAS);
  if (!key) {
    key = CryptoJS.lib.WordArray.random(32).toString();
    await SecureStore.setItemAsync(ENCRYPTION_KEY_ALIAS, key);
  }
  return key;
}

export function encryptValue(value: string, key: string): string {
  return CryptoJS.AES.encrypt(value, key).toString();
}

export function decryptValue(ciphertext: string, key: string): string {
  const bytes = CryptoJS.AES.decrypt(ciphertext, key);
  return bytes.toString(CryptoJS.enc.Utf8);
}

export async function initializeDatabase() {
  try {
    // Create profiles table
    await db.execAsync(`
      CREATE TABLE IF NOT EXISTS profiles (
        id TEXT PRIMARY KEY,
        username TEXT NOT NULL UNIQUE,
        password TEXT NOT NULL,
        sessionId TEXT,
        createdAt INTEGER NOT NULL
      );
    `);

    // Create comments table
    await db.execAsync(`
      CREATE TABLE IF NOT EXISTS comments (
        id TEXT PRIMARY KEY,
        text TEXT NOT NULL,
        createdAt INTEGER NOT NULL
      );
    `);

    // Create delay config table
    await db.execAsync(`
      CREATE TABLE IF NOT EXISTS delay_config (
        id TEXT PRIMARY KEY,
        minDelay INTEGER NOT NULL,
        maxDelay INTEGER NOT NULL,
        createdAt INTEGER NOT NULL
      );
    `);

    // Create comment history table
    await db.execAsync(`
      CREATE TABLE IF NOT EXISTS comment_history (
        id TEXT PRIMARY KEY,
        profileId TEXT NOT NULL,
        postUrl TEXT NOT NULL,
        commentText TEXT NOT NULL,
        timestamp INTEGER NOT NULL,
        status TEXT NOT NULL,
        errorMessage TEXT,
        FOREIGN KEY(profileId) REFERENCES profiles(id)
      );
    `);

    // Create posting sessions table
    await db.execAsync(`
      CREATE TABLE IF NOT EXISTS posting_sessions (
        id TEXT PRIMARY KEY,
        profileId TEXT NOT NULL,
        startTime INTEGER NOT NULL,
        endTime INTEGER,
        totalComments INTEGER NOT NULL,
        successfulComments INTEGER NOT NULL,
        failedComments INTEGER NOT NULL,
        status TEXT NOT NULL,
        FOREIGN KEY(profileId) REFERENCES profiles(id)
      );
    `);

    console.log('Database initialized successfully');
  } catch (error) {
    console.error('Error initializing database:', error);
    throw error;
  }
}

// Profile operations
export async function addProfile(profile: InstagramProfile): Promise<void> {
  try {
    const key = await getEncryptionKey();
    const encryptedPassword = encryptValue(profile.password, key);
    await db.runAsync(
      'INSERT INTO profiles (id, username, password, sessionId, createdAt) VALUES (?, ?, ?, ?, ?)',
      [profile.id, profile.username, encryptedPassword, profile.sessionId || null, profile.createdAt]
    );
  } catch (error) {
    console.error('Error adding profile:', error);
    throw error;
  }
}

export async function getDecryptedPassword(profileId: string): Promise<string | null> {
  try {
    const profile = await getProfileById(profileId);
    if (!profile) return null;
    const key = await getEncryptionKey();
    return decryptValue(profile.password, key);
  } catch (error) {
    console.error('Error decrypting password:', error);
    return null;
  }
}

export async function getProfiles(): Promise<InstagramProfile[]> {
  try {
    const result = await db.getAllAsync('SELECT * FROM profiles');
    return result as InstagramProfile[];
  } catch (error) {
    console.error('Error getting profiles:', error);
    throw error;
  }
}

export async function getProfileById(id: string): Promise<InstagramProfile | null> {
  try {
    const result = await db.getFirstAsync('SELECT * FROM profiles WHERE id = ?', [id]);
    return result as InstagramProfile | null;
  } catch (error) {
    console.error('Error getting profile:', error);
    throw error;
  }
}

export async function deleteProfile(id: string): Promise<void> {
  try {
    await db.runAsync('DELETE FROM profiles WHERE id = ?', [id]);
  } catch (error) {
    console.error('Error deleting profile:', error);
    throw error;
  }
}

// Comment operations
export async function addComment(comment: Comment): Promise<void> {
  try {
    await db.runAsync(
      'INSERT INTO comments (id, text, createdAt) VALUES (?, ?, ?)',
      [comment.id, comment.text, comment.createdAt]
    );
  } catch (error) {
    console.error('Error adding comment:', error);
    throw error;
  }
}

export async function getComments(): Promise<Comment[]> {
  try {
    const result = await db.getAllAsync('SELECT * FROM comments ORDER BY createdAt DESC');
    return result as Comment[];
  } catch (error) {
    console.error('Error getting comments:', error);
    throw error;
  }
}

export async function deleteComment(id: string): Promise<void> {
  try {
    await db.runAsync('DELETE FROM comments WHERE id = ?', [id]);
  } catch (error) {
    console.error('Error deleting comment:', error);
    throw error;
  }
}

// Delay config operations
export async function setDelayConfig(config: DelayConfig): Promise<void> {
  try {
    // Delete existing config and insert new one
    await db.runAsync('DELETE FROM delay_config');
    await db.runAsync(
      'INSERT INTO delay_config (id, minDelay, maxDelay, createdAt) VALUES (?, ?, ?, ?)',
      [config.id, config.minDelay, config.maxDelay, config.createdAt]
    );
  } catch (error) {
    console.error('Error setting delay config:', error);
    throw error;
  }
}

export async function getDelayConfig(): Promise<DelayConfig | null> {
  try {
    const result = await db.getFirstAsync('SELECT * FROM delay_config LIMIT 1');
    return result as DelayConfig | null;
  } catch (error) {
    console.error('Error getting delay config:', error);
    throw error;
  }
}

// Comment history operations
export async function addCommentHistory(history: CommentHistory): Promise<void> {
  try {
    await db.runAsync(
      'INSERT INTO comment_history (id, profileId, postUrl, commentText, timestamp, status, errorMessage) VALUES (?, ?, ?, ?, ?, ?, ?)',
      [history.id, history.profileId, history.postUrl, history.commentText, history.timestamp, history.status, history.errorMessage || null]
    );
  } catch (error) {
    console.error('Error adding comment history:', error);
    throw error;
  }
}

export async function getCommentHistory(profileId?: string): Promise<CommentHistory[]> {
  try {
    let query = 'SELECT * FROM comment_history ORDER BY timestamp DESC';
    let params: any[] = [];
    
    if (profileId) {
      query = 'SELECT * FROM comment_history WHERE profileId = ? ORDER BY timestamp DESC';
      params = [profileId];
    }
    
    const result = await db.getAllAsync(query, params);
    return result as CommentHistory[];
  } catch (error) {
    console.error('Error getting comment history:', error);
    throw error;
  }
}

// Posting session operations
export async function createPostingSession(session: PostingSession): Promise<void> {
  try {
    await db.runAsync(
      'INSERT INTO posting_sessions (id, profileId, startTime, endTime, totalComments, successfulComments, failedComments, status) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
      [session.id, session.profileId, session.startTime, session.endTime || null, session.totalComments, session.successfulComments, session.failedComments, session.status]
    );
  } catch (error) {
    console.error('Error creating posting session:', error);
    throw error;
  }
}

export async function getPostingSessions(profileId?: string): Promise<PostingSession[]> {
  try {
    let query = 'SELECT * FROM posting_sessions ORDER BY startTime DESC';
    let params: any[] = [];
    
    if (profileId) {
      query = 'SELECT * FROM posting_sessions WHERE profileId = ? ORDER BY startTime DESC';
      params = [profileId];
    }
    
    const result = await db.getAllAsync(query, params);
    return result as PostingSession[];
  } catch (error) {
    console.error('Error getting posting sessions:', error);
    throw error;
  }
}

export async function updatePostingSession(session: PostingSession): Promise<void> {
  try {
    await db.runAsync(
      'UPDATE posting_sessions SET endTime = ?, totalComments = ?, successfulComments = ?, failedComments = ?, status = ? WHERE id = ?',
      [session.endTime, session.totalComments, session.successfulComments, session.failedComments, session.status, session.id]
    );
  } catch (error) {
    console.error('Error updating posting session:', error);
    throw error;
  }
}
