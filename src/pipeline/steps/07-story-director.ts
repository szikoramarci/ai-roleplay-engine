import type { GameContext, StepResult, StoryDirectorResult } from '../../types';
import type { PipelineStep } from '../runner';

/**
 * 7. lépés: Story Director
 * Ellenőrzi a plot pontokat, irányítja a narratív ívet.
 * TODO: AI hívással implementálni teljes story state alapján
 */
export class StoryDirector implements PipelineStep {
  name = 'story-director';

  async run(ctx: GameContext): Promise<StepResult> {
    // STUB: nem változtat semmit
    // TODO: AI hívás a következő kontextussal:
    //   - aktív story beat és teljesítési feltétele
    //   - összes eddigi reakció (NPC, világ, idő)
    //   - session napló
    //   - narratív feszültség szint

    const result: StoryDirectorResult = {
      narrative_notes: '[Story Director útmutatás — TODO: AI implementáció]',
      beat_completed: false,
      new_active_beat: ctx.active_story_beat,
    };

    return { step: this.name, success: true, data: result };
  }
}
