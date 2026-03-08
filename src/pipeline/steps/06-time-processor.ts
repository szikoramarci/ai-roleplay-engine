import type { GameContext, StepResult, TimeResult } from '../../types';
import type { PipelineStep } from '../runner';

/**
 * 6. lépés: Time Processor (párhuzamos csoportban fut)
 * Meghatározza, mennyi in-game idő telt el, és mi történt a háttérben.
 * TODO: AI hívással gazdagítani (háttéresemények, NPC-k saját rutinja)
 */
export class TimeProcessor implements PipelineStep {
  name = 'time-processor';

  async run(ctx: GameContext): Promise<StepResult> {
    // STUB: rögzített 5 perc telik el minden körben
    // TODO: AI döntse el mennyi idő telik az akció típusától függően

    const elapsed = 5;
    let { hour, minute, day, month, year } = ctx.current_time;
    minute += elapsed;
    if (minute >= 60) { minute -= 60; hour += 1; }
    if (hour >= 24)   { hour -= 24; day += 1; }

    const newTime = { ...ctx.current_time, hour, minute, day, month, year };
    newTime.description = formatTimeDescription(newTime.hour);

    ctx.current_time = newTime;

    const result: TimeResult = {
      elapsed_minutes: elapsed,
      new_time: newTime,
      background_events: [], // TODO: AI generálja
    };

    return { step: this.name, success: true, data: result };
  }
}

function formatTimeDescription(hour: number): string {
  if (hour < 5)  return 'éjszaka';
  if (hour < 8)  return 'hajnal';
  if (hour < 12) return 'reggel';
  if (hour < 14) return 'dél körül';
  if (hour < 17) return 'délután';
  if (hour < 20) return 'késő délután';
  if (hour < 23) return 'este';
  return 'éjszaka';
}
