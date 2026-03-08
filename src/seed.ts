/**
 * Seed script: alap adat feltöltése az adatbázisba teszteléshez.
 * Futtatás: npx ts-node src/seed.ts
 */
import { upsertCharacter, upsertLocation, upsertStoryBeat, updateGameTime, getDb } from './db';

upsertLocation({
  id: 'loc-taverna',
  name: 'A Vén Tölgy Fogadó',
  description: 'Egy füstös, zajos fogadó a városkapunál. Faborítású falak, alacsony mennyezet, tűz a kandallóban.',
  current_state: 'zsúfolt, esti hangulat',
});

upsertLocation({
  id: 'loc-utca',
  name: 'Kereskedők utcája',
  description: 'Kövezett utca, kétoldalt zárva tartott boltok, lógó cégérek.',
  current_state: 'csendes, alkonyodik',
});

upsertCharacter({
  id: 'player-01',
  name: 'Kael',
  personality: 'Nyugodt, megfontolt. Nem szeret felesleges kockázatot vállalni, de igazságos és becsületes. Halvány humorérzék, jó megfigyelő.',
  backstory: 'Hajdan városi őr, most szerény életű utazó. Valami a múltjából üldözi, de sosem meséli el.',
  goals: ['Megtalálni Mira nyomát', 'Megszerezni az éjszakai szállást'],
  current_state: 'fáradt, de éber',
  location_id: 'loc-taverna',
  is_player: true,
});

upsertCharacter({
  id: 'npc-barman',
  name: 'Torvald',
  personality: 'Mogorva, de megbízható. Keveset beszél, sokat figyel. Nem szeret bajt a fogadójában.',
  backstory: 'Harminc éve vezeti a fogadót. Mindent látott már.',
  goals: ['Rendet tartani a fogadóban', 'Jó üzletet csinálni'],
  current_state: 'dolgozik, poharakat törölget',
  location_id: 'loc-taverna',
  is_player: false,
});

upsertCharacter({
  id: 'npc-rejtely',
  name: 'Ismeretlen nő',
  personality: 'Titokzatos, zárkózott. Sokat figyel, keveset mutat magából. Veszélyes lehet.',
  backstory: 'Ismeretlen.',
  goals: ['Ismeretlen'],
  current_state: 'egyedül ül egy sarokasztalnál, kapucnija lehúzva',
  location_id: 'loc-taverna',
  is_player: false,
});

upsertStoryBeat({
  id: 'beat-01',
  title: 'Érkezés a fogadóba',
  description: 'Kael megérkezik a Vén Tölgy Fogadóba. Szállást keres és informácókat Mira nevű személyről.',
  trigger_condition: 'játék kezdete',
  is_completed: false,
  order_index: 1,
});

upsertStoryBeat({
  id: 'beat-02',
  title: 'Az ismeretlen nő',
  description: 'A sarokasztalnál ülő nő kapcsolatba lép Kaellel — vagy Kael szólítja meg.',
  trigger_condition: 'Kael közeledik a sarokasztalhoz, vagy Torvaldtól érdeklődik az ismeretlenről',
  is_completed: false,
  order_index: 2,
});

updateGameTime({
  year: 842,
  month: 9,
  day: 14,
  hour: 20,
  minute: 30,
  description: 'este, az esti harangszó után fél órával',
});

console.log('✓ Seed adatok feltöltve.');
getDb().close();
