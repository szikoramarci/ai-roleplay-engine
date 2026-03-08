import type { GameContext, StepResult } from '../../types';
import type { PipelineStep } from '../runner';
import {
  getCharactersAtLocation,
  getActiveStoryBeat,
  getRecentSessionLog,
  getLongTermMemories,
} from '../../db';

/**
 * 2. lépés: Context Loader
 * Betölti az adatbázisból a jelenet szempontjából releváns adatokat:
 * jelenlévő karakterek, aktív story beat, session log, hosszú távú emlékek.
 */
export class ContextLoader implements PipelineStep {
  name = 'context-loader';

  async run(ctx: GameContext): Promise<StepResult> {
    // Jelenlévő karakterek (játékos kivételével)
    const allAtLocation = getCharactersAtLocation(ctx.current_location.id);
    ctx.present_characters = allAtLocation.filter(c => !c.is_player);

    // Aktív story beat
    ctx.active_story_beat = getActiveStoryBeat() ?? null;

    // Utolsó N fordulós napló (AI kontextushoz)
    ctx.recent_session_log = getRecentSessionLog(ctx.session_id, 10);

    // TODO: hosszú távú emlékek relevancia szűrése
    // Jelenleg: minden jelenlevő karakter emlékei betöltve (finomítandó)
    const memoryLoad: Record<string, ReturnType<typeof getLongTermMemories>> = {};
    for (const char of [ctx.player, ...ctx.present_characters]) {
      memoryLoad[char.id] = getLongTermMemories(char.id);
    }

    return {
      step: this.name,
      success: true,
      data: {
        present_characters: ctx.present_characters.map(c => c.name),
        active_beat: ctx.active_story_beat?.title ?? null,
        log_entries: ctx.recent_session_log.length,
      },
    };
  }
}
