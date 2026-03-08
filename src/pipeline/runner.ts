import type { GameContext, StepResult } from '../types';

export interface PipelineStep {
  name: string;
  run(ctx: GameContext): Promise<StepResult>;
}

export interface PipelineGroup {
  parallel: boolean;
  steps: PipelineStep[];
}

/**
 * Futtat egy pipeline-t a megadott GameContext-en.
 * A groups tömb elemei szekvenciálisan hajtódnak végre,
 * de párhuzamos csoporton belül minden lépés egyszerre fut.
 */
export async function runPipeline(
  ctx: GameContext,
  groups: PipelineGroup[]
): Promise<StepResult[]> {
  const allResults: StepResult[] = [];

  for (const group of groups) {
    if (group.parallel) {
      const results = await Promise.all(group.steps.map(step => runStep(step, ctx)));
      allResults.push(...results);
    } else {
      for (const step of group.steps) {
        const result = await runStep(step, ctx);
        allResults.push(result);
        if (!result.success) {
          console.error(`[pipeline] Step "${step.name}" failed: ${result.error}`);
        }
      }
    }
  }

  return allResults;
}

async function runStep(step: PipelineStep, ctx: GameContext): Promise<StepResult> {
  try {
    const result = await step.run(ctx);
    return result;
  } catch (err) {
    return {
      step: step.name,
      success: false,
      data: null,
      error: err instanceof Error ? err.message : String(err),
    };
  }
}

/**
 * A default pipeline felépítése:
 * 1-3. lépés szekvenciális, 4-5-6. párhuzamos, 7-9. szekvenciális
 */
export function buildDefaultPipeline(steps: {
  inputParser: PipelineStep;
  contextLoader: PipelineStep;
  actionValidator: PipelineStep;
  npcReactor: PipelineStep;
  worldReactor: PipelineStep;
  timeProcessor: PipelineStep;
  storyDirector: PipelineStep;
  stateUpdater: PipelineStep;
  narrator: PipelineStep;
}): PipelineGroup[] {
  return [
    { parallel: false, steps: [steps.inputParser] },
    { parallel: false, steps: [steps.contextLoader] },
    { parallel: false, steps: [steps.actionValidator] },
    { parallel: true,  steps: [steps.npcReactor, steps.worldReactor, steps.timeProcessor] },
    { parallel: false, steps: [steps.storyDirector] },
    { parallel: false, steps: [steps.stateUpdater] },
    { parallel: false, steps: [steps.narrator] },
  ];
}
