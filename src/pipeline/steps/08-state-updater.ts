import type { GameContext, StepResult, NpcReaction, WorldReaction, TimeResult } from '../../types';
import type { PipelineStep } from '../runner';
import { upsertCharacter, upsertLocation, updateGameTime, saveShortTermMemory } from '../../db';

/**
 * 8. lépés: State Updater
 * Az összes előző lépés eredménye alapján frissíti az adatbázist.
 */
export class StateUpdater implements PipelineStep {
  name = 'state-updater';

  async run(ctx: GameContext): Promise<StepResult> {
    const results = (ctx as any)._stepResults as StepResult[] ?? [];

    // NPC reakciók feldolgozása
    const npcResult = results.find(r => r.step === 'npc-reactor');
    if (npcResult?.success) {
      const reactions = npcResult.data as NpcReaction[];
      for (const reaction of reactions) {
        // Emlékek mentése
        for (const mem of reaction.new_memories) {
          saveShortTermMemory(mem);
        }
        // Karakter állapot változások
        if (Object.keys(reaction.state_changes).length > 0) {
          const char = ctx.present_characters.find(c => c.id === reaction.character_id);
          if (char) {
            upsertCharacter({ ...char, ...reaction.state_changes });
          }
        }
      }
    }

    // Világ változások
    const worldResult = results.find(r => r.step === 'world-reactor');
    if (worldResult?.success) {
      const worldReaction = worldResult.data as WorldReaction;
      if (Object.keys(worldReaction.location_changes).length > 0) {
        upsertLocation({ ...ctx.current_location, ...worldReaction.location_changes });
      }
    }

    // Idő frissítése
    const timeResult = results.find(r => r.step === 'time-processor');
    if (timeResult?.success) {
      const timeData = timeResult.data as TimeResult;
      updateGameTime(timeData.new_time);
    }

    return { step: this.name, success: true, data: { updated: true } };
  }
}
