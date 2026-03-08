import type { GameContext, StepResult, NpcReaction, ShortTermMemory } from '../../types';
import type { PipelineStep } from '../runner';
import { randomUUID } from 'crypto';

/**
 * 4. lépés: NPC Reactor (párhuzamos csoportban fut)
 * Minden jelenlévő NPC reagál a játékos akciójára a személyiségük alapján.
 * TODO: AI hívással implementálni karakterkártya + emlékek alapján
 */
export class NpcReactor implements PipelineStep {
  name = 'npc-reactor';

  async run(ctx: GameContext): Promise<StepResult> {
    const reactions: NpcReaction[] = [];

    for (const npc of ctx.present_characters) {
      // STUB: placeholder reakció
      // TODO: AI hívás a következő kontextussal:
      //   - npc karakterkártya (személyiség, célok, backstory)
      //   - npc rövid távú emlékei (aktuális jelenet)
      //   - npc hosszú távú emlékei (relevancia szűrve)
      //   - játékos akciója
      //   - helyszín állapota

      const reaction: NpcReaction = {
        character_id: npc.id,
        character_name: npc.name,
        reaction: `[${npc.name} reagál — TODO: AI implementáció]`,
        new_memories: [
          {
            id: randomUUID(),
            character_id: npc.id,
            type: 'observation',
            content: `Látta: ${ctx.parsed_input?.raw ?? ''}`,
            intensity: 5,
            game_timestamp: ctx.current_time.description,
            scene_id: ctx.active_story_beat?.id ?? 'scene-default',
            turn_number: ctx.turn_number,
          } satisfies ShortTermMemory,
        ],
        state_changes: {},
      };

      reactions.push(reaction);
    }

    return { step: this.name, success: true, data: reactions };
  }
}
