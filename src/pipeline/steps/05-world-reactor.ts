import type { GameContext, StepResult, WorldReaction } from '../../types';
import type { PipelineStep } from '../runner';

/**
 * 5. lépés: World Reactor (párhuzamos csoportban fut)
 * A helyszín és környezet reagál a játékos akciójára.
 * TODO: AI hívással implementálni helyszín leírás + fizikai szabályok alapján
 */
export class WorldReactor implements PipelineStep {
  name = 'world-reactor';

  async run(ctx: GameContext): Promise<StepResult> {
    // STUB: placeholder
    // TODO: AI hívás a következő kontextussal:
    //   - helyszín leírása és aktuális állapota
    //   - fizikai szabályok, körülmények
    //   - játékos akciója

    const reaction: WorldReaction = {
      description: `[Világ reakció — TODO: AI implementáció]`,
      location_changes: {},
    };

    return { step: this.name, success: true, data: reaction };
  }
}
