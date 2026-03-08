import Database from 'better-sqlite3';
import path from 'path';
import fs from 'fs';
import { SCHEMA_SQL } from './schema';
import type {
  Character, Location, StoryBeat, GameTime,
  ShortTermMemory, LongTermMemory, SessionLogEntry,
} from '../types';

const DB_PATH = path.resolve(process.cwd(), 'data', 'game.db');

let db: Database.Database;

export function getDb(): Database.Database {
  if (!db) {
    fs.mkdirSync(path.dirname(DB_PATH), { recursive: true });
    db = new Database(DB_PATH);
    db.exec(SCHEMA_SQL);
  }
  return db;
}

// ============================================================
// Characters
// ============================================================

export function getCharacter(id: string): Character | undefined {
  const row = getDb().prepare('SELECT * FROM characters WHERE id = ?').get(id) as any;
  if (!row) return undefined;
  return { ...row, goals: JSON.parse(row.goals), is_player: !!row.is_player };
}

export function getPlayerCharacter(): Character | undefined {
  const row = getDb().prepare('SELECT * FROM characters WHERE is_player = 1 LIMIT 1').get() as any;
  if (!row) return undefined;
  return { ...row, goals: JSON.parse(row.goals), is_player: true };
}

export function getCharactersAtLocation(locationId: string): Character[] {
  const rows = getDb().prepare('SELECT * FROM characters WHERE location_id = ?').all(locationId) as any[];
  return rows.map(r => ({ ...r, goals: JSON.parse(r.goals), is_player: !!r.is_player }));
}

export function upsertCharacter(char: Character): void {
  getDb().prepare(`
    INSERT INTO characters (id, name, personality, backstory, goals, current_state, location_id, is_player)
    VALUES (@id, @name, @personality, @backstory, @goals, @current_state, @location_id, @is_player)
    ON CONFLICT(id) DO UPDATE SET
      name = excluded.name,
      personality = excluded.personality,
      backstory = excluded.backstory,
      goals = excluded.goals,
      current_state = excluded.current_state,
      location_id = excluded.location_id,
      is_player = excluded.is_player
  `).run({ ...char, goals: JSON.stringify(char.goals), is_player: char.is_player ? 1 : 0 });
}

// ============================================================
// Locations
// ============================================================

export function getLocation(id: string): Location | undefined {
  return getDb().prepare('SELECT * FROM locations WHERE id = ?').get(id) as Location | undefined;
}

export function upsertLocation(loc: Location): void {
  getDb().prepare(`
    INSERT INTO locations (id, name, description, current_state)
    VALUES (@id, @name, @description, @current_state)
    ON CONFLICT(id) DO UPDATE SET
      name = excluded.name,
      description = excluded.description,
      current_state = excluded.current_state
  `).run(loc);
}

// ============================================================
// Story beats
// ============================================================

export function getActiveStoryBeat(): StoryBeat | undefined {
  const row = getDb().prepare(
    'SELECT * FROM story_beats WHERE is_completed = 0 ORDER BY order_index ASC LIMIT 1'
  ).get() as any;
  if (!row) return undefined;
  return { ...row, is_completed: !!row.is_completed };
}

export function completeStoryBeat(id: string): void {
  getDb().prepare('UPDATE story_beats SET is_completed = 1 WHERE id = ?').run(id);
}

export function upsertStoryBeat(beat: StoryBeat): void {
  getDb().prepare(`
    INSERT INTO story_beats (id, title, description, trigger_condition, is_completed, order_index)
    VALUES (@id, @title, @description, @trigger_condition, @is_completed, @order_index)
    ON CONFLICT(id) DO UPDATE SET
      title = excluded.title,
      description = excluded.description,
      trigger_condition = excluded.trigger_condition,
      is_completed = excluded.is_completed,
      order_index = excluded.order_index
  `).run({ ...beat, is_completed: beat.is_completed ? 1 : 0 });
}

// ============================================================
// Game time
// ============================================================

export function getGameTime(): GameTime {
  const row = getDb().prepare('SELECT * FROM game_time WHERE id = 1').get() as GameTime | undefined;
  return row ?? { year: 1, month: 1, day: 1, hour: 8, minute: 0, description: 'kora reggel' };
}

export function updateGameTime(time: GameTime): void {
  getDb().prepare(`
    INSERT INTO game_time (id, year, month, day, hour, minute, description)
    VALUES (1, @year, @month, @day, @hour, @minute, @description)
    ON CONFLICT(id) DO UPDATE SET
      year = excluded.year, month = excluded.month, day = excluded.day,
      hour = excluded.hour, minute = excluded.minute, description = excluded.description
  `).run(time);
}

// ============================================================
// Short-term memories
// ============================================================

export function saveShortTermMemory(mem: ShortTermMemory): void {
  getDb().prepare(`
    INSERT INTO short_term_memories
      (id, character_id, type, content, intensity, game_timestamp, scene_id, turn_number)
    VALUES (@id, @character_id, @type, @content, @intensity, @game_timestamp, @scene_id, @turn_number)
  `).run(mem);
}

export function getShortTermMemories(characterId: string, sceneId: string): ShortTermMemory[] {
  return getDb().prepare(
    'SELECT * FROM short_term_memories WHERE character_id = ? AND scene_id = ? ORDER BY turn_number ASC'
  ).all(characterId, sceneId) as ShortTermMemory[];
}

// ============================================================
// Long-term memories
// ============================================================

export function saveLongTermMemory(mem: LongTermMemory): void {
  getDb().prepare(`
    INSERT INTO long_term_memories
      (id, character_id, scene_id, summary, key_events, emotional_impact, game_timestamp)
    VALUES (@id, @character_id, @scene_id, @summary, @key_events, @emotional_impact, @game_timestamp)
  `).run({ ...mem, key_events: JSON.stringify(mem.key_events) });
}

export function getLongTermMemories(characterId: string): LongTermMemory[] {
  const rows = getDb().prepare(
    'SELECT * FROM long_term_memories WHERE character_id = ? ORDER BY created_at DESC'
  ).all(characterId) as any[];
  return rows.map(r => ({ ...r, key_events: JSON.parse(r.key_events) }));
}

// ============================================================
// Session log
// ============================================================

export function appendSessionLog(entry: SessionLogEntry): void {
  getDb().prepare(`
    INSERT INTO session_log
      (id, session_id, turn_number, player_input, narrator_output, game_timestamp)
    VALUES (@id, @session_id, @turn_number, @player_input, @narrator_output, @game_timestamp)
  `).run(entry);
}

export function getRecentSessionLog(sessionId: string, limit = 10): SessionLogEntry[] {
  return getDb().prepare(
    'SELECT * FROM session_log WHERE session_id = ? ORDER BY turn_number DESC LIMIT ?'
  ).all(sessionId, limit).reverse() as SessionLogEntry[];
}
