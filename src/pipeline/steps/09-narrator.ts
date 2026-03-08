import type { GameContext, StepResult, NpcReaction, WorldReaction, TimeResult, StoryDirectorResult } from '../../types';
import type { PipelineStep } from '../runner';

/**
 * 9. lépés: Narrator
 * Az összes reakcióból egységes narratív prózát generál a játékosnak.
 * TODO: AI hívással implementálni
 */
export class Narrator implements PipelineStep {
  name = 'narrator';

  async run(ctx: GameContext): Promise<StepResult> {
    const results = (ctx as any)._stepResults as StepResult[] ?? [];

    const npcReactions = (results.find(r => r.step === 'npc-reactor')?.data ?? []) as NpcReaction[];
    const worldReaction = results.find(r => r.step === 'world-reactor')?.data as WorldReaction | undefined;
    const timeData = results.find(r => r.step === 'time-processor')?.data as TimeResult | undefined;
    const storyNotes = results.find(r => r.step === 'story-director')?.data as StoryDirectorResult | undefined;

    // STUB: összerakja a placeholder szövegeket
    // TODO: AI hívás, amely az összes reakciót egységes prózává formálja:
    //   - NPC reakciók szövege
    //   - Világ változásai
    //   - Idő múlása (ha releváns)
    //   - Story Director útmutatása alapján a narratíva iránya

    const parts: string[] = [];

    if (worldReaction?.description) parts.push(worldReaction.description);
    for (const r of npcReactions) parts.push(r.reaction);
    if (timeData && timeData.background_events.length > 0) {
      parts.push(...timeData.background_events);
    }
    if (storyNotes?.narrative_notes) parts.push(storyNotes.narrative_notes);

    const narrative = parts.length > 0
      ? parts.join('\n\n')
      : '[Nincs narratíva — TODO: AI implementáció]';

    return { step: this.name, success: true, data: { narrative } };
  }
}
