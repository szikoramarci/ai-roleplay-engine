import type { GameContext, StepResult } from '../../types';
import type { PipelineStep } from '../runner';

/**
 * 3. lépés: Action Validator
 * Megvizsgálja, hogy a játékos akciója lehetséges-e.
 * TODO: AI hívással gazdagítani (karakter korlátok, fizikai realitás)
 */
export class ActionValidator implements PipelineStep {
  name = 'action-validator';

  async run(ctx: GameContext): Promise<StepResult> {
    // STUB: mindig érvényes, amíg nem üres az input
    const raw = ctx.parsed_input?.raw ?? '';

    if (!raw.trim()) {
      ctx.is_action_valid = false;
      ctx.validation_reason = 'Üres bemenet.';
      return { step: this.name, success: false, data: null, error: 'Üres bemenet.' };
    }

    ctx.is_action_valid = true;
    ctx.validation_reason = undefined;

    // TODO: AI-val ellenőrizni:
    // - karakter fizikai állapota megengedi-e az akciót
    // - a helyszín és körülmények lehetővé teszik-e
    // - a személyiség korlátai (pl. nem képes megölni)

    return { step: this.name, success: true, data: { valid: true } };
  }
}
