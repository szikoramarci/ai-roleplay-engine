import readline from 'readline';
import { randomUUID } from 'crypto';
import {
  getPlayerCharacter, getLocation, getGameTime,
  appendSessionLog, getDb,
} from './db';
import { runPipeline, buildDefaultPipeline } from './pipeline/runner';
import { InputParser }     from './pipeline/steps/01-input-parser';
import { ContextLoader }   from './pipeline/steps/02-context-loader';
import { ActionValidator } from './pipeline/steps/03-action-validator';
import { NpcReactor }      from './pipeline/steps/04-npc-reactor';
import { WorldReactor }    from './pipeline/steps/05-world-reactor';
import { TimeProcessor }   from './pipeline/steps/06-time-processor';
import { StoryDirector }   from './pipeline/steps/07-story-director';
import { StateUpdater }    from './pipeline/steps/08-state-updater';
import { Narrator }        from './pipeline/steps/09-narrator';
import type { GameContext, StepResult } from './types';

const SESSION_ID = randomUUID();

const pipeline = buildDefaultPipeline({
  inputParser:    new InputParser(),
  contextLoader:  new ContextLoader(),
  actionValidator: new ActionValidator(),
  npcReactor:     new NpcReactor(),
  worldReactor:   new WorldReactor(),
  timeProcessor:  new TimeProcessor(),
  storyDirector:  new StoryDirector(),
  stateUpdater:   new StateUpdater(),
  narrator:       new Narrator(),
});

async function processInput(input: string, turnNumber: number): Promise<string> {
  const player = getPlayerCharacter();
  if (!player) return '[Hiba: nincs játékos karakter az adatbázisban]';

  const location = getLocation(player.location_id);
  if (!location) return `[Hiba: helyszín nem található: ${player.location_id}]`;

  const currentTime = getGameTime();

  const ctx: GameContext = {
    session_id: SESSION_ID,
    turn_number: turnNumber,
    player,
    present_characters: [],
    current_location: location,
    current_time: currentTime,
    active_story_beat: null,
    recent_session_log: [],
    parsed_input: { raw: input, action_type: 'unknown', intent: input, targets: [] },
  };

  const results = await runPipeline(ctx, pipeline);

  // StateUpdater és Narrator hozzáférjenek az összes eredményhez
  (ctx as any)._stepResults = results;

  const narratorResult = results.find(r => r.step === 'narrator');
  const narrative = (narratorResult?.data as any)?.narrative ?? '[Nincs válasz]';

  appendSessionLog({
    id: randomUUID(),
    session_id: SESSION_ID,
    turn_number: turnNumber,
    player_input: input,
    narrator_output: narrative,
    game_timestamp: ctx.current_time.description,
    created_at: new Date().toISOString(),
  });

  return narrative;
}

async function main(): Promise<void> {
  console.log('╔══════════════════════════════════════╗');
  console.log('║     AI Roleplay Engine  v0.1.0       ║');
  console.log('╚══════════════════════════════════════╝');
  console.log('Írd be a karaktered akcióját, vagy "exit" a kilépéshez.\n');

  const player = getPlayerCharacter();
  if (!player) {
    console.log('[FIGYELMEZTETÉS] Nincs játékos karakter. Hozz létre egyet a seed adatokkal.');
    console.log('Futtasd: npm run seed\n');
  } else {
    console.log(`Karakter: ${player.name}`);
    const loc = getLocation(player.location_id);
    if (loc) console.log(`Helyszín: ${loc.name} — ${loc.description}`);
    console.log('');
  }

  const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout,
  });

  let turnNumber = 1;

  const prompt = () => {
    rl.question('> ', async (input) => {
      const trimmed = input.trim();

      if (!trimmed) { prompt(); return; }
      if (trimmed.toLowerCase() === 'exit') {
        console.log('\nViszlát!');
        rl.close();
        getDb().close();
        return;
      }

      try {
        const response = await processInput(trimmed, turnNumber++);
        console.log(`\n${response}\n`);
      } catch (err) {
        console.error(`[Hiba] ${err instanceof Error ? err.message : String(err)}\n`);
      }

      prompt();
    });
  };

  prompt();
}

main().catch(console.error);
