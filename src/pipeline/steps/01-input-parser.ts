import type { GameContext, StepResult, ParsedInput, ActionType } from '../../types';
import type { PipelineStep } from '../runner';

/**
 * 1. lépés: Input Parser
 * A játékos nyers szövegéből strukturált ParsedInput-ot állít elő.
 * TODO: AI hívással helyettesíteni a stub logikát
 */
export class InputParser implements PipelineStep {
  name = 'input-parser';

  async run(ctx: GameContext): Promise<StepResult> {
    const raw = ctx.parsed_input?.raw ?? '';

    // STUB: egyszerű heurisztika, AI fogja felváltani
    let action_type: ActionType = 'action';
    if (raw.startsWith('"') || raw.startsWith("'")) action_type = 'speech';
    else if (raw.toLowerCase().startsWith('gondolom') || raw.toLowerCase().startsWith('érzem')) {
      action_type = 'thought';
    }

    const parsed: ParsedInput = {
      raw,
      action_type,
      intent: raw,       // TODO: AI-val kinyerni
      targets: [],       // TODO: AI-val azonosítani
    };

    ctx.parsed_input = parsed;

    return { step: this.name, success: true, data: parsed };
  }
}
