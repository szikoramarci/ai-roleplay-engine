export const SCHEMA_SQL = `
PRAGMA journal_mode=WAL;
PRAGMA foreign_keys=ON;

-- Karakterek
CREATE TABLE IF NOT EXISTS characters (
  id          TEXT PRIMARY KEY,
  name        TEXT NOT NULL,
  personality TEXT NOT NULL,
  backstory   TEXT NOT NULL DEFAULT '',
  goals       TEXT NOT NULL DEFAULT '[]',   -- JSON array
  current_state TEXT NOT NULL DEFAULT '',
  location_id TEXT NOT NULL DEFAULT '',
  is_player   INTEGER NOT NULL DEFAULT 0,
  created_at  TEXT NOT NULL DEFAULT (datetime('now'))
);

-- Helyszínek
CREATE TABLE IF NOT EXISTS locations (
  id            TEXT PRIMARY KEY,
  name          TEXT NOT NULL,
  description   TEXT NOT NULL,
  current_state TEXT NOT NULL DEFAULT ''
);

-- Story beat-ek
CREATE TABLE IF NOT EXISTS story_beats (
  id                TEXT PRIMARY KEY,
  title             TEXT NOT NULL,
  description       TEXT NOT NULL,
  trigger_condition TEXT NOT NULL DEFAULT '',
  is_completed      INTEGER NOT NULL DEFAULT 0,
  order_index       INTEGER NOT NULL DEFAULT 0
);

-- In-game idő
CREATE TABLE IF NOT EXISTS game_time (
  id          INTEGER PRIMARY KEY CHECK (id = 1),  -- singleton
  year        INTEGER NOT NULL DEFAULT 1,
  month       INTEGER NOT NULL DEFAULT 1,
  day         INTEGER NOT NULL DEFAULT 1,
  hour        INTEGER NOT NULL DEFAULT 8,
  minute      INTEGER NOT NULL DEFAULT 0,
  description TEXT NOT NULL DEFAULT ''
);

-- Rövid távú emlékek (per-forduló)
CREATE TABLE IF NOT EXISTS short_term_memories (
  id             TEXT PRIMARY KEY,
  character_id   TEXT NOT NULL REFERENCES characters(id),
  type           TEXT NOT NULL CHECK (type IN ('observation', 'feeling', 'sensation')),
  content        TEXT NOT NULL,
  intensity      INTEGER NOT NULL DEFAULT 5 CHECK (intensity BETWEEN 1 AND 10),
  game_timestamp TEXT NOT NULL DEFAULT '',
  scene_id       TEXT NOT NULL DEFAULT '',
  turn_number    INTEGER NOT NULL DEFAULT 0,
  created_at     TEXT NOT NULL DEFAULT (datetime('now'))
);

-- Hosszú távú emlékek (per-jelenet összefoglalók)
CREATE TABLE IF NOT EXISTS long_term_memories (
  id               TEXT PRIMARY KEY,
  character_id     TEXT NOT NULL REFERENCES characters(id),
  scene_id         TEXT NOT NULL,
  summary          TEXT NOT NULL,
  key_events       TEXT NOT NULL DEFAULT '[]',  -- JSON array
  emotional_impact TEXT NOT NULL DEFAULT '',
  game_timestamp   TEXT NOT NULL DEFAULT '',
  created_at       TEXT NOT NULL DEFAULT (datetime('now'))
);

-- Session napló
CREATE TABLE IF NOT EXISTS session_log (
  id               TEXT PRIMARY KEY,
  session_id       TEXT NOT NULL,
  turn_number      INTEGER NOT NULL,
  player_input     TEXT NOT NULL,
  narrator_output  TEXT NOT NULL DEFAULT '',
  game_timestamp   TEXT NOT NULL DEFAULT '',
  created_at       TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE INDEX IF NOT EXISTS idx_short_memories_char   ON short_term_memories(character_id, scene_id);
CREATE INDEX IF NOT EXISTS idx_long_memories_char    ON long_term_memories(character_id);
CREATE INDEX IF NOT EXISTS idx_session_log_session   ON session_log(session_id, turn_number);
`;
