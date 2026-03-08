// ============================================================
// Alap entitás típusok
// ============================================================

export interface Character {
  id: string;
  name: string;
  personality: string;       // szöveges személyiség leírás
  backstory: string;         // múlt, háttér
  goals: string[];           // jelenlegi célok
  current_state: string;     // aktuális állapot (hangulat, fizikai állapot)
  location_id: string;       // hol tartózkodik
  is_player: boolean;
}

export interface Location {
  id: string;
  name: string;
  description: string;
  current_state: string;     // aktuális állapot (pl. "éjszaka, esik az eső")
}

export interface StoryBeat {
  id: string;
  title: string;
  description: string;
  trigger_condition: string; // mikor aktiválódik
  is_completed: boolean;
  order_index: number;
}

export interface GameTime {
  year: number;
  month: number;
  day: number;
  hour: number;
  minute: number;
  description: string;       // szöveges leírás (pl. "késő délután, alkonyat előtt")
}

// ============================================================
// Memória típusok
// ============================================================

export type MemoryType = 'observation' | 'feeling' | 'sensation';

export interface ShortTermMemory {
  id: string;
  character_id: string;
  type: MemoryType;
  content: string;
  intensity: number;         // 1-10
  game_timestamp: string;    // in-game idő szövegesen
  scene_id: string;
  turn_number: number;
}

export interface LongTermMemory {
  id: string;
  character_id: string;
  scene_id: string;
  summary: string;           // AI által generált összefoglaló
  key_events: string[];      // kiemelkedő pillanatok
  emotional_impact: string;  // hogyan változott a karakter
  game_timestamp: string;    // mikor keletkezett
}

// ============================================================
// Pipeline típusok
// ============================================================

export type ActionType = 'action' | 'speech' | 'thought' | 'unknown';

export interface ParsedInput {
  raw: string;
  action_type: ActionType;
  intent: string;            // mit szeretne elérni a játékos
  targets: string[];         // ki/mi érintett
}

export interface GameContext {
  session_id: string;
  turn_number: number;
  player: Character;
  present_characters: Character[];
  current_location: Location;
  current_time: GameTime;
  active_story_beat: StoryBeat | null;
  recent_session_log: SessionLogEntry[];

  // pipeline alatt töltjük ki
  parsed_input?: ParsedInput;
  is_action_valid?: boolean;
  validation_reason?: string;
}

export interface NpcReaction {
  character_id: string;
  character_name: string;
  reaction: string;          // mit csinál / mond
  new_memories: ShortTermMemory[];
  state_changes: Partial<Character>;
}

export interface WorldReaction {
  description: string;       // mi változott a világban
  location_changes: Partial<Location>;
}

export interface TimeResult {
  elapsed_minutes: number;
  new_time: GameTime;
  background_events: string[]; // mi történt a háttérben
}

export interface StoryDirectorResult {
  narrative_notes: string;   // útmutatás a Narratornak
  beat_completed: boolean;
  new_active_beat: StoryBeat | null;
}

export interface StepResult {
  step: string;
  success: boolean;
  data: unknown;
  error?: string;
}

// ============================================================
// Session log
// ============================================================

export interface SessionLogEntry {
  id: string;
  session_id: string;
  turn_number: number;
  player_input: string;
  narrator_output: string;
  game_timestamp: string;
  created_at: string;
}
