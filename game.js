'use strict';
// Schnapp-Pflanze – Die frechen Gemüse-Diebe
// Ein kleines Garten-Spiel für Kinder. Läuft im Browser (iPad/iPhone/PC), keine Abhängigkeiten.
(function () {
  const SPR = window.SPR;
  const cv = document.getElementById('game');
  const ctx = cv.getContext('2d');
  const qs = new URLSearchParams(location.search);
  const TEST = qs.has('test');
  const SHOT = qs.get('shot');
  const FONT = '"Trebuchet MS", "Avenir Next", "Arial Rounded MT Bold", Arial, sans-serif';

  // ---------- Spielfeld-Maße (logische Pixel) ----------
  const CELL = 40, TOP = 34, TRAY = 52, FX = 46, MAXW = 720;
  const LANES = qs.has('lanes') ? Math.max(3, Math.min(5, +qs.get('lanes'))) :
    (Math.min(window.screen.width, window.screen.height) < 500 ? 3 : 5);
  const H = TOP + LANES * CELL + TRAY;
  let W = 480, COLS = 8, scale = 1, offX = 0, dpr = 1, portrait = false;

  // ---------- Spieldaten ----------
  const PLANTS = {
    sonne:   { name: 'Sonnenblume',   cost: 50,  cd: 5,  hp: 5,  info: 'Macht Sonnen-Taler. Tippe die Sonnen an!' },
    schnapp: { name: 'Schnapp',       cost: 100, cd: 5,  hp: 6,  rate: 1.4, info: 'Spuckt Beeren auf freche Tiere.' },
    kaktus:  { name: 'Kaktus Klaus',  cost: 50,  cd: 14, hp: 26, info: 'Eine starke Mauer. Die Tiere kommen nicht vorbei.' },
    blubber: { name: 'Blubber-Blume', cost: 125, cd: 8,  hp: 6,  rate: 2.6, info: 'Pustet Seifenblasen. Tiere werden ganz langsam.' },
    mampfi:  { name: 'Mampfi',        cost: 150, cd: 14, hp: 8,  info: 'Schnappt ein Tier und spuckt es über den Zaun!' },
    kirsche: { name: 'Kirschbombe',   cost: 150, cd: 25, hp: 99, fuse: 1.1, info: 'BUMM! Alle Tiere in der Nähe erschrecken sich und rennen weg.' },
    doppel:  { name: 'Doppel-Schnapp', cost: 150, cd: 6, hp: 6,  rate: 1.4, info: 'Zwei Köpfe! Spuckt nach vorne und nach hinten.' },
    atompilz: { name: 'Atompilz',     cost: 250, cd: 40, hp: 99, fuse: 1.6, info: 'Riesen-BUMM! Alle Tiere werden zu Schmetterlingen.' },
    mondblume: { name: 'Mondblume',   cost: 25,  cd: 5,  hp: 5,  info: 'Die Sonnenblume schläft nachts. Die Mondblume macht Taler im Dunkeln!' },
    frostblume: { name: 'Frost-Blume', cost: 125, cd: 8, hp: 6,  rate: 2.2, info: 'Spuckt Schneeflocken. Getroffene Tiere frieren kurz ein!' },
    kokoskanone: { name: 'Kokos-Kanone', cost: 175, cd: 8, hp: 7, rate: 3.2, info: 'BUMM! Schießt dicke Kokosnüsse – die zählen dreifach!' },
    perlmuschel: { name: 'Perlmuschel', cost: 50, cd: 5, hp: 5, info: 'Macht glänzende Perlen-Taler. Tippe sie an!' },
    seestern: { name: 'Seestern-Werfer', cost: 150, cd: 7, hp: 6, rate: 2, info: 'Wirft Seesterne, die durch alle Tiere der Bahn sausen!' },
    glutblume: { name: 'Glutblume', cost: 50, cd: 5, hp: 5, info: 'Macht warme Glut-Taler. Tippe sie an!' },
    spritzlilie: { name: 'Spritz-Lilie', cost: 150, cd: 7, hp: 6, rate: 1.5, info: 'Spritzt Wasser! Feuer-Tiere werden davon doppelt schnell satt.' },
    superblume: { name: 'Super-Sonnenblume', cost: 125, cd: 8, hp: 6, rate: 2.4, info: 'Macht Sonnen UND schießt Sonnenstrahlen auf freche Tiere!' },
    ananaswerfer: { name: 'Ananas-Werfer', cost: 175, cd: 8, hp: 7, rate: 3, info: 'Wirft Ananas! Die spritzt auch auf Tiere daneben.' },
    wasserbombe: { name: 'Wasserbombe', cost: 150, cd: 25, hp: 99, fuse: 1.1, info: 'PLATSCH! Alle Tiere in der Nähe werden nass und rennen weg.' },
    wasserpilz: { name: 'Wasserpilz', cost: 250, cd: 40, hp: 99, fuse: 1.6, info: 'Riesen-Fontäne! Alle Tiere werden klatschnass und schweben davon.' },
    ranke: { name: 'Ranken-Rose', cost: 125, cd: 8, hp: 6, rate: 2.2, info: 'Schießt Ranken-Samen. Getroffene Tiere werden kurz festgewickelt!' },
    blitzblume: { name: 'Blitz-Blume', cost: 175, cd: 8, hp: 6, rate: 2, info: 'Zack! Ihr Blitz springt noch zu einem zweiten Tier.' },
    lolliblume: { name: 'Lolli-Blume', cost: 50, cd: 5, hp: 5, info: 'Macht süße Bonbon-Taler. Tippe sie an!' },
    zuckerwerfer: { name: 'Zuckerstangen-Werfer', cost: 175, cd: 8, hp: 7, rate: 2.6, info: 'Wirft Zuckerstangen wie einen Bumerang – hin und zurück!' },
    laterne: { name: 'Laternen-Blume', cost: 50, cd: 5, hp: 5, info: 'Leuchtet im Geheimgang und macht Kristall-Taler.' },
    zaubertulpe: { name: 'Zauber-Tulpe', cost: 175, cd: 8, hp: 6, rate: 2.2, info: 'Hokus Pokus! Ihr Zauber macht Tiere ganz klein.' }
  };
  PLANTS.sonne.role = PLANTS.mondblume.role = PLANTS.perlmuschel.role = PLANTS.glutblume.role = PLANTS.lolliblume.role = PLANTS.laterne.role = 'sun';
  const ANIMALS = {
    schnecke:  { name: 'Schnecke Schnecki', hp: 3,  speed: 5.5, bite: 1,   info: 'Ganz langsam unterwegs.' },
    hase:      { name: 'Hase Hoppel',       hp: 4,  speed: 9,   bite: 1,   hop: true, info: 'Hüpft flink zu den Karotten.' },
    raupe:     { name: 'Raupe Rosi',        hp: 5,  speed: 6,   bite: 1,   info: 'Wird zum Schmetterling!' },
    maulwurf:  { name: 'Maulwurf Buddel',   hp: 5,  speed: 8,   bite: 1,   dig: true, info: 'Buddelt unter der Erde – plötzlich ist er da!' },
    waschbaer: { name: 'Waschbär Wuschel',  hp: 9,  speed: 8,   bite: 1.5, info: 'Frech und cool. Braucht viele Beeren.' },
    dachs:     { name: 'Der Dicke Dachs',   hp: 50, speed: 3.2, bite: 3,   boss: true, info: 'Der Chef der Gemüse-Diebe!' },
    igel:      { name: 'Igel Ingo',         hp: 7,  speed: 6,   bite: 1,   roll: true, info: 'Rollt sich ein und kugelt schnell weiter!' },
    eichhoernchen: { name: 'Eichhörnchen Flitz', hp: 5, speed: 10, bite: 1, jump: true, info: 'Springt einmal über eine Pflanze!' },
    ziege:     { name: 'Ziegenbock Zacharias', hp: 10, speed: 6, bite: 1.2, ram: true, info: 'Rammt die erste Pflanze mit seinen Hörnern. RUMMS!' },
    baer:      { name: 'Brummbär Bruno',    hp: 70, speed: 3,   bite: 3.5, boss: true, info: 'Der Chef im Nacht-Garten. Er will Honig und Karotten!' },
    pinguin:   { name: 'Pinguin Pino',      hp: 5,  speed: 7,   bite: 1,   slide: true, info: 'Rutscht auf dem Bauch ganz schnell heran!' },
    robbe:     { name: 'Robbe Rosa',        hp: 6,  speed: 6,   bite: 1,   shield: 2, info: 'Ihr Ball lässt die ersten zwei Beeren abprallen.' },
    eisbaerkind: { name: 'Eisbär-Kind Knut', hp: 12, speed: 4.5, bite: 1.5, info: 'Klein, aber ganz schön stark!' },
    eisbaer:   { name: 'Eisbär Eisbert',    hp: 80, speed: 3,   bite: 3.5, boss: true, power: 'freeze', info: 'Der Eis-König! Er pustet Pflanzen zu Eisblöcken.' }
  };
  Object.assign(ANIMALS, {
    krabbe:    { name: 'Krabbe Kalle',      hp: 5,  speed: 7,   bite: 1,   lane: true, info: 'Läuft seitwärts und wechselt plötzlich die Bahn!' },
    moewe:     { name: 'Möwe Mia',          hp: 4,  speed: 11,  bite: 1,   fly: true, info: 'Fliegt über die Pflanzen und landet ganz vorne.' },
    schildkroete: { name: 'Schildkröte Tilda', hp: 8, speed: 4, bite: 1,   armor: true, info: 'Ihr Panzer ist hart – jeder Treffer zählt nur halb.' },
    pirat:     { name: 'Pirat Paule',       hp: 90, speed: 3,   bite: 3.5, boss: true, power: 'cannon', every: 7, info: 'Arr! Er will die Karotten als Schatz – und hat eine Kanone!' }
  });
  const W3 = ['sonne', 'schnapp', 'frostblume', 'doppel', 'kaktus', 'mampfi', 'kirsche', 'atompilz'];
  const W4 = ['sonne', 'schnapp', 'kokoskanone', 'doppel', 'kaktus', 'blubber', 'kirsche', 'atompilz'];
  Object.assign(ANIMALS, {
    leuchtfisch: { name: 'Leuchtfisch Lumi', hp: 4, speed: 9, bite: 1, lane: true, swim: true, glow: true, info: 'Leuchtet in der Tiefsee und schwimmt im Zickzack!' },
    tintenfisch: { name: 'Tintenfisch Tino', hp: 6, speed: 6, bite: 1, ink: true, swim: true, info: 'Spritzt Tinte – dann sieht eine Pflanze kurz nichts!' },
    kugelfisch: { name: 'Kugelfisch Puffi', hp: 5, speed: 5, bite: 1, puff: true, swim: true, info: 'Beim ersten Treffer bläst er sich ganz dick auf!' },
    krake: { name: 'Krake Klara', hp: 95, speed: 3, bite: 3.5, boss: true, power: 'grab', every: 8, swim: true, info: 'Die Königin der Tiefsee! Sie schnappt sich Pflanzen mit ihren Armen.' }
  });
  const W5 = ['perlmuschel', 'schnapp', 'seestern', 'doppel', 'kaktus', 'blubber', 'kirsche', 'atompilz'];
  Object.assign(ANIMALS, {
    salamander: { name: 'Feuersalamander Sami', hp: 4, speed: 11, bite: 1, fire: true, info: 'Flink wie ein Funke! Wasser macht ihn schnell satt.' },
    lavaschnecke: { name: 'Lava-Schnecke Glut', hp: 10, speed: 3.5, bite: 1, fire: true, info: 'Langsam, aber zäh – ihr Haus glüht wie Lava.' },
    kaefer: { name: 'Glühkäfer Gloria', hp: 4, speed: 10, bite: 1, fly: true, info: 'Fliegt über die ersten Pflanzen und leuchtet am Po!' },
    drache: { name: 'Lava-Drache Funki', hp: 105, speed: 3, bite: 3.5, boss: true, fire: true, power: 'stomp', every: 8, info: 'Der Herr des Vulkans! Wenn er stampft, sind die Pflanzen in seiner Bahn kurz benommen.' }
  });
  const W6 = ['glutblume', 'schnapp', 'spritzlilie', 'doppel', 'kaktus', 'frostblume', 'kirsche', 'atompilz'];
  Object.assign(ANIMALS, {
    vulkan: { name: 'Der Riesen-Vulkan', hp: 1, speed: 0, bite: 0, boss: true, info: 'Er spuckt Lava! Nur Wasserbombe UND Wasserpilz zusammen können ihn löschen.' },
    affe: { name: 'Affe Anton', hp: 6, speed: 9, bite: 1, jump: true, info: 'Schwingt sich einmal über eine Pflanze!' },
    tukan: { name: 'Tukan Tiki', hp: 4, speed: 10, bite: 1, fly: true, info: 'Fliegt mit seinem Riesen-Schnabel über die ersten Pflanzen.' },
    faultier: { name: 'Faultier Fritz', hp: 14, speed: 2.6, bite: 1, info: 'Gaaanz langsam – aber er hält viel aus.' },
    chamaeleon: { name: 'Chamäleon Chilli', hp: 5, speed: 7, bite: 1, camo: true, info: 'Wird manchmal unsichtbar – dann fliegt alles an ihm vorbei!' },
    gorilla: { name: 'Gorilla Gustav', hp: 110, speed: 3, bite: 3.5, boss: true, power: 'throw', every: 7, info: 'Der König des Dschungels mit Ananas-Krone! Er wirft Ananas auf Pflanzen.' }
  });
  Object.assign(ANIMALS, {
    heuschrecke: { name: 'Heuschrecke Hops', hp: 5, speed: 9, bite: 1, jump: true, hop: true, info: 'Springt mit einem Riesen-Satz über eine Pflanze!' },
    wuehlmaus: { name: 'Wühlmaus Wilma', hp: 6, speed: 8, bite: 1, dig: true, info: 'Wühlt sich unter der Erde heran.' },
    hirschkaefer: { name: 'Hirschkäfer Hugo', hp: 9, speed: 4.5, bite: 1, armor: true, info: 'Sein Panzer ist hart – jeder Treffer zählt nur halb.' },
    wildschwein: { name: 'Wildschwein Willi', hp: 115, speed: 3, bite: 3.5, boss: true, power: 'weed', every: 8, info: 'Der Chef der Pflanzenwelt! Er wühlt und lässt Unkraut wachsen.' },
    frosch: { name: 'Frosch Fridolin', hp: 5, speed: 8, bite: 1, jump: true, hop: true, info: 'Quak! Hüpft mit seinem Regenhut über eine Pflanze.' },
    wolkenschaf: { name: 'Wolkenschaf Wolle', hp: 5, speed: 9, bite: 1, fly: true, info: 'Schwebt wie eine Wolke über die ersten Pflanzen.' },
    hund: { name: 'Nasser Hund Bello', hp: 7, speed: 6, bite: 1, ink: true, wet: true, info: 'Schüttelt sich – dann ist eine Pflanze nass und macht kurz Pause.' },
    donnerwolke: { name: 'Donnerwolke Wummi', hp: 120, speed: 3, bite: 3.5, boss: true, swim: true, power: 'bolt', every: 7, info: 'Die grummelige Gewitterwolke! Ihr Blitz macht Pflanzen kurz benommen.' },
    ameise: { name: 'Ameise Anni', hp: 3, speed: 11, bite: 1, info: 'Klein und flink – sie liebt Zucker!' },
    gummibaer: { name: 'Gummibär Gummi', hp: 6, speed: 6, bite: 1, shield: 2, hop: true, boing: true, info: 'Boing! Die ersten zwei Treffer prallen an ihm ab.' },
    naschkatze: { name: 'Naschkatze Nala', hp: 6, speed: 9, bite: 1, jump: true, info: 'Springt über eine Pflanze – Hauptsache Süßes!' },
    koenigin: { name: 'Ameisen-Königin Karamella', hp: 125, speed: 3, bite: 3.5, boss: true, power: 'call', every: 8, info: 'Die Königin der Naschkatzen! Sie ruft immer neue Ameisen.' },
    fledermaus: { name: 'Fledermaus Fledi', hp: 5, speed: 10, bite: 1, fly: true, info: 'Flattert über die ersten Pflanzen.' },
    schattenkatze: { name: 'Schattenkatze Schnurri', hp: 6, speed: 8, bite: 1, camo: true, info: 'Verschwindet manchmal im Schatten – dann fliegt alles an ihr vorbei!' },
    truhe: { name: 'Wackel-Truhe Theo', hp: 11, speed: 4, bite: 1.2, armor: true, info: 'Eine Schatztruhe auf Beinen! Treffer zählen nur halb.' },
    eule: { name: 'Zauber-Eule Ulli', hp: 135, speed: 3, bite: 3.5, boss: true, power: 'hex', every: 8, info: 'Die Hüterin der Geheim-Welt! Ihr Zauber lässt Pflanzen kurz einschlafen.' }
  });
  const W8 = ['sonne', 'schnapp', 'ranke', 'doppel', 'kaktus', 'blubber', 'kirsche', 'atompilz'];
  const W9 = ['sonne', 'schnapp', 'blitzblume', 'doppel', 'kaktus', 'frostblume', 'kirsche', 'atompilz'];
  const W10 = ['lolliblume', 'schnapp', 'zuckerwerfer', 'doppel', 'kaktus', 'blubber', 'kirsche', 'atompilz'];
  const W11 = ['laterne', 'schnapp', 'zaubertulpe', 'blitzblume', 'doppel', 'kaktus', 'kirsche', 'atompilz'];
  const W7 = ['sonne', 'superblume', 'schnapp', 'ananaswerfer', 'doppel', 'kaktus', 'wasserbombe', 'wasserpilz'];
  const WV = ['glutblume', 'schnapp', 'spritzlilie', 'doppel', 'kaktus', 'frostblume', 'wasserbombe', 'wasserpilz'];
  const W2 = ['mondblume', 'schnapp', 'doppel', 'kaktus', 'blubber', 'mampfi', 'kirsche', 'atompilz'];
  const LEVELS = [
    { plants: ['sonne', 'schnapp'], intro: [{ plant: 'schnapp' }, { plant: 'sonne' }, { animal: 'schnecke' }], waves: { schnecke: 5 }, first: 18, gap: 12 },
    { plants: ['sonne', 'schnapp', 'kaktus', 'kirsche'], intro: [{ animal: 'hase' }, { plant: 'kaktus' }, { plant: 'kirsche' }], waves: { schnecke: 3, hase: 3 }, first: 16, gap: 10.5 },
    { plants: ['sonne', 'schnapp', 'doppel', 'kaktus', 'kirsche'], intro: [{ animal: 'raupe' }, { plant: 'doppel' }], waves: { schnecke: 3, hase: 3, raupe: 3 }, first: 16, gap: 9.5 },
    { plants: ['sonne', 'schnapp', 'doppel', 'kaktus', 'blubber', 'kirsche'], intro: [{ plant: 'blubber' }], waves: { schnecke: 3, hase: 4, raupe: 3 }, first: 15, gap: 8.5 },
    { plants: ['sonne', 'schnapp', 'doppel', 'kaktus', 'blubber', 'kirsche', 'atompilz'], intro: [{ animal: 'maulwurf' }, { plant: 'atompilz' }], waves: { schnecke: 2, hase: 4, raupe: 3, maulwurf: 3 }, first: 15, gap: 8 },
    { plants: ['sonne', 'schnapp', 'doppel', 'kaktus', 'blubber', 'mampfi', 'kirsche', 'atompilz'], intro: [{ plant: 'mampfi' }], waves: { hase: 5, raupe: 3, maulwurf: 3 }, first: 15, gap: 8.5 },
    { plants: ['sonne', 'schnapp', 'doppel', 'kaktus', 'blubber', 'mampfi', 'kirsche', 'atompilz'], intro: [{ animal: 'waschbaer' }], waves: { schnecke: 2, hase: 4, raupe: 3, waschbaer: 3 }, first: 15, gap: 7 },
    { plants: ['sonne', 'schnapp', 'doppel', 'kaktus', 'blubber', 'mampfi', 'kirsche', 'atompilz'], intro: [], waves: { hase: 5, raupe: 3, maulwurf: 4, waschbaer: 4 }, first: 16, gap: 7.5 },
    { plants: ['sonne', 'schnapp', 'doppel', 'kaktus', 'blubber', 'mampfi', 'kirsche', 'atompilz'], intro: [], waves: { schnecke: 3, hase: 5, raupe: 4, maulwurf: 4, waschbaer: 4 }, first: 16, gap: 7 },
    { plants: ['sonne', 'schnapp', 'doppel', 'kaktus', 'blubber', 'mampfi', 'kirsche', 'atompilz'], intro: [{ animal: 'dachs' }], waves: { hase: 5, raupe: 3, maulwurf: 3, waschbaer: 4 }, first: 15, gap: 6.5, boss: 'dachs' },
    // Welt 2: Nacht-Garten
    { plants: W2, intro: [{ plant: 'mondblume' }, { animal: 'igel' }], waves: { schnecke: 3, hase: 3, igel: 3 }, first: 16, gap: 9.5 },
    { plants: W2, intro: [{ animal: 'eichhoernchen' }], waves: { hase: 3, igel: 3, eichhoernchen: 3 }, first: 16, gap: 9 },
    { plants: W2, intro: [], waves: { raupe: 3, igel: 3, eichhoernchen: 4, maulwurf: 2 }, first: 15, gap: 8.5 },
    { plants: W2, intro: [{ animal: 'ziege' }], waves: { hase: 3, eichhoernchen: 3, ziege: 3 }, first: 15, gap: 8.5 },
    { plants: W2, intro: [], waves: { igel: 4, maulwurf: 3, ziege: 3, raupe: 2 }, first: 16, gap: 8.6 },
    { plants: W2, intro: [], waves: { waschbaer: 3, eichhoernchen: 4, igel: 4 }, first: 15, gap: 8 },
    { plants: W2, intro: [], waves: { ziege: 4, maulwurf: 4, hase: 4 }, first: 15, gap: 7.5 },
    { plants: W2, intro: [], waves: { igel: 4, eichhoernchen: 4, ziege: 3, waschbaer: 3 }, first: 16, gap: 7 },
    { plants: W2, intro: [], waves: { hase: 4, igel: 4, eichhoernchen: 4, ziege: 4, waschbaer: 3 }, first: 16, gap: 6.8 },
    { plants: W2, intro: [{ animal: 'baer' }], waves: { igel: 4, eichhoernchen: 4, ziege: 3, waschbaer: 3 }, first: 15, gap: 6.5, boss: 'baer' },
    // Welt 3: Eiswelt
    { plants: W3, intro: [{ plant: 'frostblume' }, { animal: 'pinguin' }], waves: { schnecke: 2, hase: 3, pinguin: 4 }, first: 16, gap: 9.5 },
    { plants: W3, intro: [], waves: { pinguin: 4, igel: 3, hase: 3 }, first: 16, gap: 9 },
    { plants: W3, intro: [{ animal: 'robbe' }], waves: { pinguin: 3, robbe: 3, eichhoernchen: 3 }, first: 16, gap: 9 },
    { plants: W3, intro: [], waves: { robbe: 4, pinguin: 4, ziege: 2 }, first: 15, gap: 8.5 },
    { plants: W3, intro: [{ animal: 'eisbaerkind' }], waves: { pinguin: 3, robbe: 3, eisbaerkind: 2 }, first: 16, gap: 8.6 },
    { plants: W3, intro: [], waves: { eisbaerkind: 3, pinguin: 4, maulwurf: 3 }, first: 15, gap: 8 },
    { plants: W3, intro: [], waves: { robbe: 4, eisbaerkind: 3, waschbaer: 3 }, first: 15, gap: 7.8 },
    { plants: W3, intro: [], waves: { pinguin: 5, robbe: 4, eisbaerkind: 3 }, first: 16, gap: 7.5 },
    { plants: W3, intro: [], waves: { pinguin: 4, robbe: 4, eisbaerkind: 3, igel: 3, ziege: 2 }, first: 16, gap: 7 },
    { plants: W3, intro: [{ animal: 'eisbaer' }], waves: { pinguin: 4, robbe: 3, eisbaerkind: 3, eichhoernchen: 3 }, first: 15, gap: 6.8, boss: 'eisbaer' },
    // Welt 4: Strandwelt
    { plants: W4, intro: [{ plant: 'kokoskanone' }, { animal: 'krabbe' }], waves: { schnecke: 2, hase: 3, krabbe: 4 }, first: 16, gap: 9.5 },
    { plants: W4, intro: [{ animal: 'moewe' }], waves: { krabbe: 3, moewe: 3, hase: 3 }, first: 16, gap: 9 },
    { plants: W4, intro: [], waves: { moewe: 4, krabbe: 3, pinguin: 3 }, first: 16, gap: 8.8 },
    { plants: W4, intro: [{ animal: 'schildkroete' }], waves: { krabbe: 3, schildkroete: 3, moewe: 2 }, first: 16, gap: 8.8 },
    { plants: W4, intro: [], waves: { schildkroete: 3, moewe: 4, igel: 3 }, first: 15, gap: 8.4 },
    { plants: W4, intro: [], waves: { krabbe: 4, schildkroete: 3, robbe: 3 }, first: 15, gap: 8 },
    { plants: W4, intro: [], waves: { moewe: 5, krabbe: 4, ziege: 2 }, first: 15, gap: 7.8 },
    { plants: W4, intro: [], waves: { schildkroete: 4, krabbe: 4, moewe: 3 }, first: 16, gap: 7.5 },
    { plants: W4, intro: [], waves: { krabbe: 4, moewe: 4, schildkroete: 3, waschbaer: 3 }, first: 16, gap: 7 },
    { plants: W4, intro: [{ animal: 'pirat' }], waves: { krabbe: 4, moewe: 3, schildkroete: 3, robbe: 2 }, first: 15, gap: 6.8, boss: 'pirat' },
    // Welt 5: Unterwasser
    { plants: W5, intro: [{ plant: 'perlmuschel' }, { animal: 'leuchtfisch' }], waves: { krabbe: 3, leuchtfisch: 4 }, first: 16, gap: 9.5 },
    { plants: W5, intro: [{ animal: 'tintenfisch' }], waves: { leuchtfisch: 3, tintenfisch: 3, krabbe: 3 }, first: 16, gap: 9 },
    { plants: W5, intro: [{ plant: 'seestern' }], waves: { tintenfisch: 3, leuchtfisch: 3, schildkroete: 3 }, first: 16, gap: 8.8 },
    { plants: W5, intro: [{ animal: 'kugelfisch' }], waves: { kugelfisch: 3, leuchtfisch: 3, krabbe: 2 }, first: 16, gap: 8.8 },
    { plants: W5, intro: [], waves: { kugelfisch: 3, tintenfisch: 3, robbe: 3 }, first: 15, gap: 8.4 },
    { plants: W5, intro: [], waves: { leuchtfisch: 5, kugelfisch: 3, schildkroete: 2 }, first: 15, gap: 8 },
    { plants: W5, intro: [], waves: { tintenfisch: 4, kugelfisch: 3, krabbe: 3 }, first: 15, gap: 7.8 },
    { plants: W5, intro: [], waves: { leuchtfisch: 4, tintenfisch: 4, kugelfisch: 3 }, first: 16, gap: 7.5 },
    { plants: W5, intro: [], waves: { leuchtfisch: 4, tintenfisch: 3, kugelfisch: 3, schildkroete: 3, pinguin: 2 }, first: 16, gap: 7 },
    { plants: W5, intro: [{ animal: 'krake' }], waves: { leuchtfisch: 4, tintenfisch: 3, kugelfisch: 3, krabbe: 3 }, first: 15, gap: 6.8, boss: 'krake' },
    // Welt 6: Lava
    { plants: W6, intro: [{ plant: 'glutblume' }, { animal: 'salamander' }], waves: { salamander: 4, schnecke: 3 }, first: 16, gap: 9.1 },
    { plants: W6, intro: [{ plant: 'spritzlilie' }], waves: { salamander: 3, krabbe: 3, hase: 3 }, first: 16, gap: 8.6 },
    { plants: W6, intro: [{ animal: 'lavaschnecke' }], waves: { lavaschnecke: 3, salamander: 3, igel: 2 }, first: 16, gap: 8.4 },
    { plants: W6, intro: [{ animal: 'kaefer' }], waves: { kaefer: 3, salamander: 3, lavaschnecke: 2 }, first: 16, gap: 8.4 },
    { plants: W6, intro: [], waves: { kaefer: 3, lavaschnecke: 3, ziege: 3 }, first: 15, gap: 8 },
    { plants: W6, intro: [], waves: { salamander: 5, kaefer: 3, schildkroete: 2 }, first: 15, gap: 7.6 },
    { plants: W6, intro: [], waves: { lavaschnecke: 4, kaefer: 3, salamander: 3, eisbaerkind: 1 }, first: 15, gap: 7.4 },
    { plants: W6, intro: [], waves: { salamander: 4, kaefer: 4, lavaschnecke: 3 }, first: 16, gap: 7.1 },
    { plants: W6, intro: [], waves: { salamander: 4, kaefer: 3, lavaschnecke: 3, waschbaer: 3, robbe: 2 }, first: 16, gap: 6.6 },
    { plants: W6, intro: [{ animal: 'drache' }], waves: { salamander: 4, kaefer: 3, lavaschnecke: 3, krabbe: 3 }, first: 15, gap: 6.4, boss: 'drache' },
    // Extra-Level: Der Riesen-Vulkan (Lava-Thema), danach Welt 7: Ananas-Dschungel
    { plants: WV, intro: [{ animal: 'vulkan' }, { plant: 'wasserbombe' }, { plant: 'wasserpilz' }], waves: { salamander: 5, lavaschnecke: 3, kaefer: 3 }, first: 15, gap: 8, volcano: true, themeKey: 'lava' },
    { plants: W7, intro: [{ plant: 'superblume' }, { animal: 'affe' }], waves: { affe: 4, hase: 3 }, first: 16, gap: 9.5 },
    { plants: W7, intro: [{ plant: 'ananaswerfer' }], waves: { affe: 3, krabbe: 3, schnecke: 3 }, first: 16, gap: 9 },
    { plants: W7, intro: [{ animal: 'tukan' }], waves: { tukan: 3, affe: 3, igel: 3 }, first: 16, gap: 8.8 },
    { plants: W7, intro: [{ animal: 'faultier' }], waves: { faultier: 2, affe: 3, tukan: 3 }, first: 16, gap: 8.6 },
    { plants: W7, intro: [{ animal: 'chamaeleon' }], waves: { chamaeleon: 3, affe: 3, tukan: 2 }, first: 15, gap: 8.4 },
    { plants: W7, intro: [], waves: { chamaeleon: 3, faultier: 2, affe: 3, ziege: 2 }, first: 15, gap: 8 },
    { plants: W7, intro: [], waves: { tukan: 4, chamaeleon: 3, affe: 3, faultier: 1 }, first: 16, gap: 7.6 },
    { plants: W7, intro: [], waves: { affe: 4, tukan: 3, chamaeleon: 3, faultier: 2, waschbaer: 2 }, first: 16, gap: 7.2 },
    { plants: W7, intro: [{ animal: 'gorilla' }], waves: { affe: 4, tukan: 3, chamaeleon: 3, faultier: 2 }, first: 15, gap: 7, boss: 'gorilla' },
    // Welt 8: Pflanzenwelt
    { plants: W8, intro: [{ plant: 'ranke' }, { animal: 'heuschrecke' }], waves: { heuschrecke: 4, hase: 3 }, first: 16, gap: 9.5 },
    { plants: W8, intro: [{ animal: 'wuehlmaus' }], waves: { wuehlmaus: 3, heuschrecke: 3, schnecke: 3 }, first: 16, gap: 9 },
    { plants: W8, intro: [], waves: { heuschrecke: 3, wuehlmaus: 3, raupe: 3 }, first: 16, gap: 8.8 },
    { plants: W8, intro: [{ animal: 'hirschkaefer' }], waves: { hirschkaefer: 3, heuschrecke: 3, hase: 2 }, first: 16, gap: 8.6 },
    { plants: W8, intro: [], waves: { hirschkaefer: 3, wuehlmaus: 3, eichhoernchen: 3 }, first: 15, gap: 8.4 },
    { plants: W8, intro: [], waves: { heuschrecke: 5, hirschkaefer: 3, maulwurf: 2 }, first: 15, gap: 8 },
    { plants: W8, intro: [], waves: { wuehlmaus: 4, hirschkaefer: 3, heuschrecke: 3, ziege: 1 }, first: 15, gap: 7.6 },
    { plants: W8, intro: [], waves: { heuschrecke: 4, wuehlmaus: 3, hirschkaefer: 3, waschbaer: 2 }, first: 16, gap: 7.2 },
    { plants: W8, intro: [], waves: { heuschrecke: 4, hirschkaefer: 3, wuehlmaus: 3, affe: 2, raupe: 2 }, first: 16, gap: 7 },
    { plants: W8, intro: [{ animal: 'wildschwein' }], waves: { heuschrecke: 4, wuehlmaus: 3, hirschkaefer: 3, hase: 2 }, first: 15, gap: 6.8, boss: 'wildschwein' },
    // Welt 9: Gewitter-Welt
    { plants: W9, intro: [{ plant: 'blitzblume' }, { animal: 'frosch' }], waves: { frosch: 4, schnecke: 3 }, first: 16, gap: 9.5 },
    { plants: W9, intro: [{ animal: 'wolkenschaf' }], waves: { wolkenschaf: 3, frosch: 3, hase: 3 }, first: 16, gap: 9 },
    { plants: W9, intro: [], waves: { frosch: 3, wolkenschaf: 3, igel: 3 }, first: 16, gap: 8.8 },
    { plants: W9, intro: [{ animal: 'hund' }], waves: { hund: 3, frosch: 3, wolkenschaf: 2 }, first: 16, gap: 8.6 },
    { plants: W9, intro: [], waves: { hund: 3, wolkenschaf: 3, ziege: 3 }, first: 15, gap: 8.4 },
    { plants: W9, intro: [], waves: { frosch: 5, hund: 3, schildkroete: 2 }, first: 15, gap: 8 },
    { plants: W9, intro: [], waves: { wolkenschaf: 4, hund: 3, frosch: 3, eisbaerkind: 1 }, first: 15, gap: 7.6 },
    { plants: W9, intro: [], waves: { frosch: 4, wolkenschaf: 3, hund: 3, waschbaer: 2 }, first: 16, gap: 7.2 },
    { plants: W9, intro: [], waves: { frosch: 4, wolkenschaf: 3, hund: 3, robbe: 2, eichhoernchen: 2 }, first: 16, gap: 7 },
    { plants: W9, intro: [{ animal: 'donnerwolke' }], waves: { frosch: 4, wolkenschaf: 3, hund: 3, krabbe: 2 }, first: 15, gap: 6.8, boss: 'donnerwolke' },
    // Welt 10: Süßigkeiten-Welt
    { plants: W10, intro: [{ plant: 'lolliblume' }, { animal: 'ameise' }], waves: { ameise: 4, schnecke: 3 }, first: 16, gap: 9.5 },
    { plants: W10, intro: [{ plant: 'zuckerwerfer' }], waves: { ameise: 4, hase: 3, raupe: 2 }, first: 16, gap: 9 },
    { plants: W10, intro: [{ animal: 'gummibaer' }], waves: { gummibaer: 3, ameise: 3, igel: 2 }, first: 16, gap: 8.8 },
    { plants: W10, intro: [{ animal: 'naschkatze' }], waves: { naschkatze: 3, ameise: 3, gummibaer: 2 }, first: 16, gap: 8.6 },
    { plants: W10, intro: [], waves: { gummibaer: 3, naschkatze: 3, waschbaer: 2 }, first: 15, gap: 8.4 },
    { plants: W10, intro: [], waves: { ameise: 6, naschkatze: 3, schildkroete: 2 }, first: 15, gap: 8 },
    { plants: W10, intro: [], waves: { gummibaer: 4, naschkatze: 3, ameise: 3, faultier: 1 }, first: 15, gap: 7.6 },
    { plants: W10, intro: [], waves: { ameise: 5, gummibaer: 3, naschkatze: 3, affe: 2 }, first: 16, gap: 7.2 },
    { plants: W10, intro: [], waves: { ameise: 5, gummibaer: 3, naschkatze: 3, robbe: 2, waschbaer: 2 }, first: 16, gap: 7 },
    { plants: W10, intro: [{ animal: 'koenigin' }], waves: { ameise: 4, gummibaer: 3, naschkatze: 3, hase: 2 }, first: 15, gap: 6.8, boss: 'koenigin' },
    // Welt 11: Geheim-Welt (wird über das Schlüsselloch auf der Karte der Süßigkeiten-Welt gefunden)
    { plants: W11, intro: [{ plant: 'laterne' }, { animal: 'fledermaus' }], waves: { fledermaus: 3, schnecke: 3, hase: 2 }, first: 16, gap: 9.5 },
    { plants: W11, intro: [{ plant: 'zaubertulpe' }], waves: { fledermaus: 3, raupe: 3, igel: 3 }, first: 16, gap: 9 },
    { plants: W11, intro: [{ animal: 'schattenkatze' }], waves: { schattenkatze: 3, fledermaus: 3, maulwurf: 2 }, first: 16, gap: 8.8 },
    { plants: W11, intro: [{ animal: 'truhe' }], waves: { truhe: 2, fledermaus: 3, schattenkatze: 3 }, first: 16, gap: 8.6 },
    { plants: W11, intro: [], waves: { truhe: 3, schattenkatze: 3, ziege: 2 }, first: 15, gap: 8.4 },
    { plants: W11, intro: [], waves: { fledermaus: 5, truhe: 3, hirschkaefer: 2 }, first: 15, gap: 8 },
    { plants: W11, intro: [], waves: { schattenkatze: 4, truhe: 3, fledermaus: 3, chamaeleon: 1 }, first: 15, gap: 7.6 },
    { plants: W11, intro: [], waves: { fledermaus: 4, schattenkatze: 3, truhe: 3, gummibaer: 2 }, first: 16, gap: 7.2 },
    { plants: W11, intro: [], waves: { fledermaus: 4, schattenkatze: 3, truhe: 3, frosch: 2, heuschrecke: 2 }, first: 16, gap: 7 },
    { plants: W11, intro: [{ animal: 'eule' }], waves: { fledermaus: 4, schattenkatze: 3, truhe: 3, hund: 2 }, first: 15, gap: 6.8, boss: 'eule' }
  ];
  const NL = LEVELS.length;

  // ---------- Welten und ihr Aussehen ----------
  const THEMES = {
    garden: { sky: ['#7fd0ff', '#bfe9ff'], back: ['#7fd0ff', '#d3f1ff'], grass: ['#7fd65a', '#72c94f', '#5fb045', '#57a63f', '#5fb045'],
      hills: ['#8ad660', '#6fc24c', '#5fb045', '#57a63f'], map: 'rgba(95,176,69,0.55)', path: '#f5ead7', node: '#ffd93b', orb: 'sun', sunRate: 1, hud: 'hase' },
    night: { sky: ['#141a40', '#2c3a78'], back: ['#141a40', '#3b4c8f'], grass: ['#4a9a5c', '#418d53', '#2f6f45', '#2a6640', '#2f6f45'],
      hills: ['#3f8350', '#346f44', '#2c603b', '#275635'], map: 'rgba(44,96,59,0.55)', path: '#c9d4ff', node: '#b8c6ff', orb: 'mond', stars: true, sunRate: 1.6, ambient: 'fireflies', hud: 'igel' },
    eis: { sky: ['#8fcff7', '#dff3ff'], back: ['#8fcff7', '#eaf8ff'], grass: ['#f2faff', '#e0eff9', '#c8dcea', '#bdd3e3', '#c9e2f2'],
      hills: ['#ffffff', '#eaf5fc', '#dcecf6', '#cfe3f0'], map: 'rgba(214,234,247,0.6)', path: '#6aaedc', node: '#bfe6ff', orb: 'sun', sunRate: 1.15, ambient: 'snow', hud: 'pinguin' },
    strand: { sky: ['#5cc8ff', '#c8f0ff'], back: ['#5cc8ff', '#d8f6ff'], grass: ['#f6dea0', '#efd28e', '#3fb6e0', '#36a8d6', '#e2c27a'],
      hills: ['#f3d998', '#ebcc84', '#e8cf8c', '#d9b86e'], map: 'rgba(246,222,160,0.55)', path: '#3fb6e0', node: '#ffd08a', orb: 'sun', sunRate: 1, sea: true, wave: true, hud: 'krabbe' },
    meer: { sky: ['#1f6aa8', '#0f4a82'], back: ['#2a86c4', '#0b3a6e'], grass: ['#4f8fb8', '#4785ae', '#21547f', '#1d4d76', '#3d7aa3'],
      hills: ['#1f5f86', '#1a5378', '#174a6b', '#2e9a8a'], map: 'rgba(16,60,105,0.55)', path: '#9fe8ff', node: '#9fe8ff', water: true, coin: 'perle', sunRate: 1.3, ambient: 'bubbles', hud: 'leuchtfisch' },
    lava: { sky: ['#3a1824', '#a8402a'], back: ['#2e1420', '#b8442a'], grass: ['#5e4c50', '#544347', '#ff6a1f', '#e8521a', '#7e666a'],
      hills: ['#3a2a30', '#30222a', '#2a1e24', '#ff8a2a'], map: 'rgba(50,25,30,0.55)', path: '#ff9a3a', node: '#ffb36b', volcano: true, coin: 'glut', sunRate: 1.2, ambient: 'embers', cloud: 'rgba(120,100,110,0.7)', erupt: true, hud: 'salamander' },
    dschungel: { sky: ['#2f9a5a', '#a8e8a0'], back: ['#2f9a5a', '#c8f0b0'], grass: ['#5cb84a', '#52ad42', '#2f7a3a', '#2a7034', '#3f9a36'],
      hills: ['#2f8a44', '#287a3c', '#3c9a40', '#1f6a30'], map: 'rgba(40,110,50,0.5)', path: '#ffd93b', node: '#ffe36b', sunRate: 1, jungle: true, ananasRain: true, ambient: 'leaves', hud: 'affe' },
    pflanzen: { sky: ['#6fd0a8', '#d8f7c8'], back: ['#6fd0a8', '#e0f8d0'], grass: ['#6fd05a', '#62c24e', '#3f9a44', '#38903e', '#ff8fbd'],
      hills: ['#5fc85a', '#4fb24c', '#45a046', '#ff8fbd'], map: 'rgba(70,160,70,0.5)', path: '#ffe0f0', node: '#ff8fbd', sunRate: 1, giant: true, bloom: true, ambient: 'petals', hud: 'heuschrecke' },
    gewitter: { sky: ['#3a3f5e', '#6a7090'], back: ['#2e3350', '#6a7090'], grass: ['#5a9a5c', '#4f8d53', '#34603f', '#2f583a', '#3f7a48'],
      hills: ['#4a7a50', '#3f6a46', '#365c3e', '#2e5034'], map: 'rgba(40,50,70,0.55)', path: '#ffe36b', node: '#ffe36b', sunRate: 1.35, storm: true, ambient: 'rain', cloud: 'rgba(90,96,128,0.95)', hud: 'frosch' },
    suess: { sky: ['#ffb3d9', '#ffe6f2'], back: ['#ffb3d9', '#fff0f8'], grass: ['#ffd6ea', '#ffc8e2', '#8a5530', '#7a4a28', '#ff9ac8'],
      hills: ['#ffc0e0', '#ffb0d6', '#9a6040', '#ffffff'], map: 'rgba(255,190,220,0.5)', path: '#ee3b52', node: '#ff8fbd', coin: 'bonbon', sunRate: 1, candy: true, candyRain: true, ambient: 'sprinkles', cloud: 'rgba(255,255,255,0.9)', hud: 'ameise' },
    geheim: { sky: ['#1a1030', '#3a2460'], back: ['#140c26', '#3a2460'], grass: ['#4a3a6a', '#42345f', '#2a2040', '#251c3a', '#6a5aa0'],
      hills: ['#2e2248', '#281e40', '#221a38', '#8fe8ff'], map: 'rgba(30,20,60,0.55)', path: '#8fe8ff', node: '#c8a8ff', coin: 'kristall', sunRate: 1.3, cave: true, crystals: true, ambient: 'sparkles', hud: 'fledermaus' }
  };
  const WORLDS = [
    { name: 'Sonnen-Garten', done: 'Garten gerettet!', theme: THEMES.garden },
    { name: 'Nacht-Garten', done: 'Nacht-Garten gerettet!', theme: THEMES.night },
    { name: 'Eiswelt', done: 'Eiswelt gerettet!', theme: THEMES.eis },
    { name: 'Strandwelt', done: 'Strand gerettet!', theme: THEMES.strand },
    { name: 'Unterwasserwelt', done: 'Tiefsee gerettet!', theme: THEMES.meer },
    { name: 'Lava-Welt', done: 'Vulkan gerettet!', theme: THEMES.lava },
    { name: 'Ananas-Dschungel', done: 'Dschungel gerettet!', theme: THEMES.dschungel },
    { name: 'Pflanzenwelt', done: 'Pflanzenwelt gerettet!', theme: THEMES.pflanzen },
    { name: 'Gewitter-Welt', done: 'Gewitter vorbei!', theme: THEMES.gewitter },
    { name: 'Süßigkeiten-Welt', done: 'Süßigkeiten gerettet!', theme: THEMES.suess },
    { name: 'Geheim-Welt', done: 'Geheim-Welt gerettet!', theme: THEMES.geheim }
  ];
  const SOON = null;      // nächste geplante Welt (null = alle fertig)
  const SECRET_W = WORLDS.length - 1;   // die letzte Welt ist geheim: Schlüsselloch auf der Karte davor
  const worldOf = (n) => Math.floor(n / 10);
  LEVELS.forEach((L, i) => { L.world = worldOf(i); L.theme = L.themeKey ? THEMES[L.themeKey] : WORLDS[L.world].theme; });

  // ---------- Speicherstand (nur lokal auf dem Gerät) ----------
  const SAVE_KEY = 'schnapp-pflanze-v1';
  let save = { max: 1, stars: Array(10).fill(0), fails: Array(10).fill(0), sound: true, music: true };
  if (!TEST && !SHOT) {
    try { const s = JSON.parse(localStorage.getItem(SAVE_KEY)); if (s && Array.isArray(s.stars)) { save = Object.assign(save, s); if (!Array.isArray(s.seen)) save.seen = ['sonne', 'schnapp', 'kaktus', 'blubber', 'mampfi']; } } catch (e) { /* privat-Modus */ }
  }
  if (!Array.isArray(save.seen)) save.seen = [];
  function padSave() { save.stars = Array.from({ length: NL }, (_, i) => save.stars[i] || 0); save.fails = Array.from({ length: NL }, (_, i) => save.fails[i] || 0); }
  padSave();
  save.max = NL;          // v15: alle Level sind frei wählbar (nur die Geheim-Welt muss man finden)
  // Schwierigkeit – die Kinder wählen selbst (Welten-Bildschirm)
  const DIFF = [
    { name: 'Leicht', icon: 'schnecke', speed: 1, gap: 1, spread: [0.8, 1.2], boss: 1.3, sun: 50, hop: 0, pair: 0, rage: false, thief: 'easy' },
    { name: 'Normal', icon: 'hase', speed: 1.15, gap: 0.9, spread: [0.6, 1.4], boss: 1.6, sun: 0, hop: 0.2, pair: 0.12, rage: true, thief: 'fast' },
    { name: 'Schwer', icon: 'salamander', speed: 1.3, gap: 0.8, spread: [0.6, 1.4], boss: 1.9, sun: -25, hop: 0.35, pair: 0.22, rage: true, thief: 'once' }
  ];
  if (!(save.diff >= 0 && save.diff <= 2)) save.diff = 1;
  if (TEST && qs.has('diff')) save.diff = Math.max(0, Math.min(2, +qs.get('diff')));
  const DF = () => DIFF[save.diff] || DIFF[1];
  const maxWorld = () => (save.secret ? SECRET_W : SECRET_W - 1);
  let mapWorld = Math.min(maxWorld(), worldOf(save.max - 1));
  function store() { if (TEST || SHOT) return; try { localStorage.setItem(SAVE_KEY, JSON.stringify(save)); } catch (e) { /* egal */ } }

  // ---------- Sound (alles im Code erzeugt) ----------
  const Snd = {
    ac: null, master: null, mus: null, musicWanted: false, timer: null, next: 0, step: 0,
    init() {
      if (TEST) return;
      if (!this.ac) {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) return;
        this.ac = new AC();
        this.master = this.ac.createGain(); this.master.gain.value = save.sound ? 0.55 : 0; this.master.connect(this.ac.destination);
        this.mus = this.ac.createGain(); this.mus.gain.value = save.music ? 0.3 : 0; this.mus.connect(this.master);
        const b = this.ac.createBuffer(1, 1, 22050), s = this.ac.createBufferSource(); s.buffer = b; s.connect(this.ac.destination); s.start(0);
        this.timer = setInterval(() => this.schedule(), 60);
      }
      if (this.ac.state === 'suspended') this.ac.resume();
    },
    setSound(on) { save.sound = on; store(); if (this.master) this.master.gain.value = on ? 0.55 : 0; },
    setMusic(on) { save.music = on; store(); if (this.mus) this.mus.gain.value = on ? 0.3 : 0; },
    tone(f, d, type, v, f2, delay, dest) {
      if (!this.ac || !save.sound) return;
      const t = this.ac.currentTime + (delay || 0);
      const o = this.ac.createOscillator(), g = this.ac.createGain();
      o.type = type || 'square';
      o.frequency.setValueAtTime(f, t);
      if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + d);
      g.gain.setValueAtTime(v || 0.12, t);
      g.gain.exponentialRampToValueAtTime(0.0008, t + d);
      o.connect(g); g.connect(dest || this.master);
      o.start(t); o.stop(t + d + 0.03);
    },
    noise(d, v, delay, freq) {
      if (!this.ac || !save.sound) return;
      const t = this.ac.currentTime + (delay || 0);
      const len = Math.floor(this.ac.sampleRate * d), buf = this.ac.createBuffer(1, len, this.ac.sampleRate), ch = buf.getChannelData(0);
      for (let i = 0; i < len; i++) ch[i] = (Math.random() * 2 - 1) * (1 - i / len);
      const s = this.ac.createBufferSource(), f = this.ac.createBiquadFilter(), g = this.ac.createGain();
      s.buffer = buf; f.type = 'lowpass'; f.frequency.value = freq || 1400; g.gain.value = v || 0.15;
      s.connect(f); f.connect(g); g.connect(this.master); s.start(t);
    },
    play(n) {
      if (!this.ac) return;
      switch (n) {
        case 'shoot': this.tone(500, 0.09, 'square', 0.07, 900); break;
        case 'bubble': this.tone(300, 0.18, 'sine', 0.14, 750); this.tone(600, 0.1, 'sine', 0.08, 1100, 0.08); break;
        case 'hit': this.tone(320, 0.08, 'triangle', 0.16, 140); break;
        case 'giggle': [900, 1250, 950, 1350, 1000].forEach((f, i) => this.tone(f, 0.06, 'square', 0.04, f * 1.1, i * 0.06)); break;
        case 'sunTap': this.tone(880, 0.08, 'sine', 0.12); break;
        case 'sun': this.tone(1046, 0.09, 'sine', 0.12); this.tone(1568, 0.14, 'sine', 0.1, null, 0.07); break;
        case 'plant': this.tone(220, 0.12, 'triangle', 0.2, 440); this.noise(0.12, 0.12); break;
        case 'munch': this.noise(0.06, 0.12); this.noise(0.06, 0.1, 0.1); break;
        case 'chomp': this.tone(240, 0.16, 'square', 0.12, 70); this.noise(0.1, 0.18); break;
        case 'spit': this.tone(900, 0.3, 'sine', 0.14, 200); break;
        case 'pop': this.tone(180, 0.15, 'sine', 0.2, 620); this.noise(0.1, 0.1); break;
        case 'poof': this.noise(0.2, 0.12); this.tone(400, 0.2, 'triangle', 0.08, 120); break;
        case 'steal': this.tone(500, 0.18, 'square', 0.08, 300); this.tone(380, 0.3, 'square', 0.08, 180, 0.18); break;
        case 'click': this.tone(660, 0.05, 'sine', 0.12); break;
        case 'nope': this.tone(200, 0.12, 'square', 0.06); this.tone(160, 0.14, 'square', 0.06, null, 0.12); break;
        case 'alarm': [440, 660, 440, 660].forEach((f, i) => this.tone(f, 0.14, 'triangle', 0.16, null, i * 0.16)); break;
        case 'win': [523, 659, 784, 1046, 784, 1046].forEach((f, i) => this.tone(f, i === 5 ? 0.5 : 0.14, 'square', 0.08, null, i * 0.13)); break;
        case 'lose': [392, 330, 262, 196].forEach((f, i) => this.tone(f, 0.3, 'triangle', 0.16, null, i * 0.22)); break;
        case 'star': this.tone(1318, 0.18, 'square', 0.06, 1760); break;
        case 'fuse': this.noise(1, 0.05, 0, 5000); this.tone(1200, 1, 'sawtooth', 0.015, 1800); break;
        case 'boom': this.noise(0.6, 0.45, 0, 700); this.tone(160, 0.5, 'sine', 0.35, 40); break;
        case 'bigboom':
          this.noise(1.4, 0.5, 0, 500); this.tone(120, 1.2, 'sine', 0.4, 30);
          [784, 988, 1175, 1568, 1976].forEach((f, i) => this.tone(f, 0.25, 'triangle', 0.08, null, 0.5 + i * 0.09));
          break;
        case 'hop': this.tone(380, 0.22, 'sine', 0.12, 980); break;
        case 'freeze': [1568, 2093, 2637].forEach((f, i) => this.tone(f, 0.14, 'triangle', 0.05, f * 1.1, i * 0.05)); break;
        case 'plopp': this.tone(480, 0.1, 'square', 0.07, 900); break;
        case 'zisch': this.noise(1, 0.22, 0, 3000); break;
        case 'bonk': this.tone(300, 0.12, 'square', 0.12, 150); break;
        case 'beam': this.tone(1200, 0.12, 'sine', 0.06, 1800); break;
        case 'throw': this.tone(400, 0.2, 'triangle', 0.1, 200); break;
        case 'rumble': this.noise(1.2, 0.28, 0, 220); this.tone(70, 1, 'sawtooth', 0.06, 40); break;
        case 'stomp': this.noise(0.35, 0.3, 0, 260); this.tone(90, 0.3, 'sine', 0.2, 45); break;
        case 'thud': this.noise(0.15, 0.15, 0, 400); break;
        case 'spritz': this.noise(0.18, 0.12, 0, 2500); break;
        case 'ink': this.noise(0.25, 0.2, 0, 500); this.tone(220, 0.15, 'sine', 0.1, 120); break;
        case 'puff': this.tone(260, 0.3, 'sine', 0.16, 720); break;
        case 'grab': this.tone(180, 0.5, 'sawtooth', 0.05, 90); this.tone(500, 0.12, 'square', 0.05, 900, 0.45); break;
        case 'wave': this.noise(1.4, 0.22, 0, 700); this.noise(0.8, 0.12, 0.6, 2000); break;
        case 'cannon': this.noise(0.3, 0.3, 0, 600); this.tone(130, 0.22, 'sine', 0.25, 50); break;
        case 'splash': this.noise(0.4, 0.22, 0, 2600); this.tone(700, 0.25, 'sine', 0.08, 200); break;
        case 'ram': this.noise(0.25, 0.3, 0, 900); this.tone(150, 0.2, 'square', 0.12, 70); break;
        case 'roll': this.tone(600, 0.25, 'triangle', 0.09, 250); break;
        case 'flee': [700, 1100].forEach((f, i) => this.tone(f, 0.12, 'square', 0.05, f * 1.4, 0.15 + i * 0.1)); break;
        case 'thunder': this.noise(0.15, 0.35, 0, 4000); this.noise(1.6, 0.32, 0.08, 300); this.tone(60, 1.2, 'sawtooth', 0.05, 35, 0.08); break;
        case 'zap': this.tone(1400, 0.1, 'sawtooth', 0.05, 300); this.noise(0.08, 0.08, 0, 5000); break;
        case 'magic': [1046, 1318, 1568, 2093].forEach((f, i) => this.tone(f, 0.12, 'sine', 0.07, null, i * 0.06)); break;
        case 'rescue': [784, 988, 1175, 1568].forEach((f, i) => this.tone(f, 0.12, 'square', 0.06, null, i * 0.08)); break;
        case 'boing': this.tone(200, 0.25, 'sine', 0.15, 600); break;
        case 'grow': this.tone(300, 0.3, 'triangle', 0.08, 700); break;
        case 'roar': this.noise(0.5, 0.25, 0, 500); this.tone(110, 0.5, 'sawtooth', 0.09, 70); break;
        case 'tick': this.tone(1100, 0.03, 'sine', 0.05); break;
      }
    },
    music(on) { this.musicWanted = on; if (on && this.ac) { this.next = this.ac.currentTime + 0.1; } },
    schedule() {
      if (!this.ac || !this.musicWanted || !save.music || !save.sound) return;
      const mel = [72, 0, 76, 0, 79, 0, 76, 0, 74, 0, 77, 0, 81, 0, 77, 0, 72, 76, 79, 84, 83, 79, 76, 74, 72, 0, 67, 0, 72, 0, 0, 0,
        76, 0, 79, 0, 84, 0, 79, 0, 77, 0, 81, 0, 79, 77, 76, 74, 72, 74, 76, 77, 79, 0, 74, 0, 72, 0, 0, 0, 67, 0, 0, 0];
      const bass = [48, 55, 52, 55, 50, 57, 53, 57, 48, 55, 52, 55, 43, 50, 48, 0];
      const step8 = 0.19;
      if (this.next < this.ac.currentTime) this.next = this.ac.currentTime + 0.05;
      while (this.next < this.ac.currentTime + 0.25) {
        const i = this.step % mel.length, m = mel[i];
        const hz = (n) => 440 * Math.pow(2, (n - 69) / 12);
        const delay = this.next - this.ac.currentTime;
        if (m) this.tone(hz(m), step8 * 0.9, 'square', 0.05, null, delay, this.mus);
        if (i % 2 === 0) { const b = bass[(i / 2) % bass.length]; if (b) this.tone(hz(b), step8 * 1.6, 'triangle', 0.12, null, delay, this.mus); }
        this.step++; this.next += step8;
      }
    }
  };

  // ---------- Zustand ----------
  let screen = 'title';   // title | map | intro | play | win | lose
  let G = null;           // aktuelles Level
  let T = 0;              // laufende Zeit für Animationen
  let buttons = [];
  let introList = [], introIdx = 0, introLevel = 0;
  let menuFx = [];
  let endTime = 0;
  let press = null;       // gedrückter Finger (für den versteckten Eltern-Knopf)
  let gate = null;        // Eltern-Rechenaufgabe
  let sunTaps = [];       // Zeitpunkte der letzten Tipper auf die Sonne
  let wipe = null, wipeDown = false;   // Wisch-Bild (schwarz-weiß bunt wischen)
  let winsSession = 0, usedSaveT = 10;
  const PAUSE_MIN = 60;   // so lange schlafen die Pflanzen, wenn die Spielzeit um ist
  const SUN_X = () => W - 40, SUN_Y = 23, HOLD = 2;

  const rnd = (a, b) => a + Math.random() * (b - a);
  const cols = () => (G ? G.cols : COLS);
  const fieldR = () => FX + cols() * CELL;
  const cellX = (c) => FX + c * CELL + CELL / 2;
  const rowY = (r) => TOP + r * CELL + CELL / 2;
  const rowBottom = (r) => TOP + (r + 1) * CELL;
  const active = (a) => a.state === 'walk' || a.state === 'eat' || a.state === 'under';
  const targetable = (a) => (a.state === 'walk' || a.state === 'eat') && !a.hidden;

  // ---------- Level ----------
  function buildSpawns(L) {
    let list = [];
    for (const [t, n] of Object.entries(L.waves)) for (let i = 0; i < n; i++) list.push(t);
    list = list.map((t) => ({ t, k: ANIMALS[t].hp + Math.random() * 4 })).sort((a, b) => a.k - b.k).map((o) => o.t);
    const n = list.length, bigFrom = Math.floor(n * 0.65), out = [], df = DF();
    let time = L.first, lastRow = -1, pairNext = false;
    for (let i = 0; i < n; i++) {
      let row = Math.floor(Math.random() * LANES);
      if (row === lastRow && (pairNext || Math.random() < 0.6)) row = (row + 1 + Math.floor(Math.random() * (LANES - 1))) % LANES;
      lastRow = row;
      out.push({ type: list[i], t: time, row, big: i === bigFrom && n > 4 });
      // Doppelpack: das nächste Tier kommt fast gleichzeitig in einer anderen Bahn
      pairNext = !pairNext && i > 0 && i < bigFrom - 2 && Math.random() < df.pair;
      time += i >= bigFrom - 1 ? L.gap * 0.4 * df.gap : pairNext ? 0.3 : L.gap * df.gap * rnd(df.spread[0], df.spread[1]);
    }
    if (L.boss) out.push({ type: L.boss, t: time + 6, row: Math.floor(LANES / 2), boss: true });
    return out;
  }

  function startLevel(n) {
    const L = LEVELS[n], fails = save.fails[n] || 0;
    G = {
      level: n, L, df: DF(), rescued: 0, sun: 150 + (LANES > 3 ? 50 : 0) + 50 * Math.min(fails, 3) + DF().sun, lives: 3,
      grid: Array.from({ length: LANES }, () => Array(10).fill(null)),
      animals: [], shots: [], suns: [], fx: [], time: 0, skyT: 4,
      spawn: buildSpawns(L), si: 0, sel: null, cd: {}, endT: 0, result: null, paused: false,
      speedF: Math.max(0.75, 1 - 0.08 * fails), banner: 0, bannerText: '', cols: COLS,
      tut: (n === 0 && !save.stars[0]) ? 0 : -1, stars: 0, shake: {}, booms: [], quake: 0,
      balls: [], grabs: [], rocks: [], eruptT: L.theme.erupt || L.theme.crystals ? 22 : 0, wave: null, waveT: L.theme.wave ? 28 : 0,
      volc: L.volcano ? { bomb: false, pilz: false, sentBomb: false, sentPilz: false, out: false, bt: 10, jets: [] } : null,
      drops: [], rainT: L.theme.ananasRain || L.theme.candyRain ? 24 : 0,
      zaps: [], flash: 0, boltT: L.theme.storm ? 20 : 0, bloomT: L.theme.bloom ? 22 : 0, bloom: 0, thiefTip: false
    };
    if (L.volcano) { G.banner = 3.2; G.bannerText = 'Wasserbombe + Wasserpilz!'; }
    let changed = false;
    for (const t of L.plants) if (!save.seen.includes(t)) { save.seen.push(t); changed = true; }
    if (changed) store();
    screen = 'play';
    Snd.music(true);
  }

  function endLevel(win) {
    G.result = win ? 'win' : 'lose';
    if (win) G.stars = G.lives >= 3 ? 3 : G.lives === 2 ? 2 : 1;
    if (TEST) return;
    endTime = T;
    if (win) {
      save.stars[G.level] = Math.max(save.stars[G.level] || 0, G.stars);
      save.fails[G.level] = 0;
      save.max = Math.max(save.max, Math.min(NL, G.level + 2));
      Snd.play('win');
      confetti(G.fx, 60);
    } else {
      save.fails[G.level] = (save.fails[G.level] || 0) + 1;
      Snd.play('lose');
    }
    store();
    Snd.music(false);
    screen = win ? 'win' : 'lose';
  }

  let playFrom = 'map';   // woher das Level gestartet wurde: map | bosses | wheel
  function openLevel(n, from) {
    playFrom = from || 'map';
    introLevel = n; mapWorld = worldOf(n);
    introList = save.stars[n] ? [] : LEVELS[n].intro.slice();
    for (const t of LEVELS[n].plants) if (!save.seen.includes(t) && !introList.some((i) => i.plant === t)) introList.push({ plant: t });
    introIdx = 0;
    if (introList.length) screen = 'intro'; else startLevel(n);
  }

  // ---------- Spiel-Logik ----------
  function spawnAnimal(s) {
    const d = ANIMALS[s.type];
    G.animals.push({
      type: s.type, row: s.row, x: Math.max(W, fieldR() + 20) + 14, hp: d.hp, max: d.hp,
      state: d.dig ? 'under' : 'walk', t: rnd(0, 3), slowT: 0, y: 0, rot: 0, flash: 0, flip: false,
      eatS: 0, popX: FX + cols() * CELL * rnd(0.38, 0.5), shield: d.shield || 0, pt: 6, frozenT: 0,
      // ab Level 4 jeder Welt wechseln manche Tiere die Bahn
      hops: !d.boss && !d.dig && !d.lane && !d.fly && LANES > 1 && G.level % 10 >= 3 && Math.random() < G.df.hop ? (Math.random() < 0.6 ? 1 : 2) : 0
    });
  }

  function skySun() {
    const r = Math.floor(Math.random() * LANES);
    G.suns.push({ x: FX + 20 + Math.random() * (cols() * CELL - 40), y: TOP - 8, ty: rowY(r) + 6, vy: 32, state: 'fall', life: 13, val: 25 });
  }
  function dropSun(x, y) {
    G.suns.push({ x: x + rnd(-10, 10), y: y - 12, ty: y + 8, vy: -70, state: 'pop', life: 13, val: 25 });
  }
  function collectSun(s) {
    if (s.state === 'fly') return;
    s.state = 'fly';
    Snd.play('sunTap');
    if (G.tut === 2) G.tut = -1;
  }

  // Vulkan: Glut-Steine blockieren ein Feld, antippen gibt +25
  function collectDrop(k) {
    if (k.dead) return;
    k.dead = true;
    G.suns.push({ x: k.x, y: rowY(k.row), ty: 0, vy: 0, state: 'fly', life: 1, val: 25 });
    Snd.play('sunTap');
  }
  function rockAt(r, c) { return G.rocks.some((k) => k.r === r && k.c === c); }
  function collectRock(k) {
    if (k.dead) return;
    k.dead = true;
    G.suns.push({ x: cellX(k.c), y: rowY(k.r), ty: 0, vy: 0, state: 'fly', life: 1, val: 25 });
    Snd.play('sunTap');
  }
  // Lava-Welt: Glut-Steine fliegen aus dem Vulkan; Geheim-Welt: Kristalle wachsen aus dem Boden
  function erupt() {
    const cr = !!G.L.theme.crystals;
    G.banner = 1.8; G.bannerText = cr ? 'Kristalle wachsen!' : 'Der Vulkan bricht aus!';
    Snd.play(cr ? 'magic' : 'rumble');
    if (!cr) G.quake = Math.max(G.quake, 0.7);
    const free = [];
    for (let r = 0; r < LANES; r++) for (let c = 1; c < G.cols; c++) if (!G.grid[r][c] && !rockAt(r, c)) free.push([r, c]);
    for (let n = LANES > 3 ? 3 : 2; n > 0 && free.length; n--) {
      const [r, c] = free.splice(Math.floor(Math.random() * free.length), 1)[0];
      G.rocks.push(cr ? { r, c, t: -n * 0.25, dur: 0.6, life: 8, landed: false, kind: 'kristall' } : { r, c, t: -n * 0.25, dur: 1.1, life: 8, landed: false });
    }
  }
  // Gewitter-Welt: Blitz und Donner verscheuchen ein paar Tiere
  function thunder() {
    G.flash = 0.35; G.quake = Math.max(G.quake, 0.4);
    G.banner = 1.6; G.bannerText = 'Blitz und Donner!';
    Snd.play('thunder');
    const list = G.animals.filter((a) => targetable(a) && a.x < fieldR()).sort(() => Math.random() - 0.5).slice(0, LANES > 3 ? 3 : 2);
    for (const a of list) {
      G.zaps.push({ x0: a.x + rnd(-30, 30), y0: 0, x1: a.x, y1: rowY(a.row) - 8, life: 0.45, big: true });
      if (ANIMALS[a.type].boss) { a.hp -= 10; a.flash = 1; if (a.hp <= 0) defeat(a, 'berry'); continue; }
      a.state = 'flee'; a.t = 0; a.slowT = 0; a.y = 0; a.target = null; a.zapped = true;
    }
    if (list.length) Snd.play('flee');
  }
  // Möhren-Dieb antippen: die Möhre fliegt zurück ins Beet
  // darf dieser Dieb (noch) zurückgeholt werden?
  function canRescue(a) {
    if (!a.carrot) return false;
    if (G.df.thief === 'easy') return true;
    if (G.df.thief === 'once' && G.rescued >= 1) return false;
    return a.x < fieldR();   // nur solange er noch vor dem Zaun ist
  }
  function rescue(a) {
    if (!canRescue(a)) return;
    // Endgegner muss man ab „Normal“ dreimal antippen
    if (G.df.thief !== 'easy' && ANIMALS[a.type].boss && (a.tapsLeft = (a.tapsLeft || 3) - 1) > 0) {
      a.flash = 1; Snd.play('hit');
      G.fx.push({ kind: 'txt', text: a.tapsLeft === 2 ? 'Fest!' : 'Noch mal!', x: a.x, y: rowY(a.row) - 40, vx: 0, vy: -20, g: 0, life: 0.8, max: 0.8, color: '#ffd93b', size: 14 });
      return;
    }
    a.carrot = false; a.state = 'flee'; a.t = 0; G.rescued++;
    G.lives = Math.min(3, G.lives + (a.took || 1)); G.endT = 0;
    if (!TEST) { save.rescues = (save.rescues || 0) + 1; store(); }
    Snd.play('rescue');
    const x0 = a.x, y0 = rowY(a.row) - 16, tx = FX / 2, ty = rowY(a.row), d = 0.7, g = 260;
    G.fx.push({ kind: 'spr', spr: 'carrot', x: x0, y: y0, vx: (tx - x0) / d, vy: (ty - y0 - 0.5 * g * d * d) / d, g, life: d, max: d * 0.5, sc: 2 });
    G.fx.push({ kind: 'txt', text: 'Hab dich!', x: a.x, y: rowY(a.row) - 34, vx: 0, vy: -22, g: 0, life: 1.1, max: 1.1, color: '#a3e86a', size: 15 });
    for (let i = 0; i < 10; i++) G.fx.push({ kind: 'px', x: a.x, y: rowY(a.row) - 12, vx: rnd(-60, 60), vy: rnd(-80, -10), g: 120, life: 0.6, max: 0.6, color: i % 2 ? '#ffd93b' : '#ff9a1f', size: 3 });
  }
  function canPlace(type) { return G.sun >= PLANTS[type].cost && !(G.cd[type] > 0); }
  function placePlant(type, r, c) {
    if (G.grid[r][c] || !canPlace(type) || rockAt(r, c)) return false;
    const d = PLANTS[type];
    G.sun -= d.cost;
    G.cd[type] = d.cd;
    G.grid[r][c] = { type, row: r, col: c, hp: d.hp, t: d.role === 'sun' ? 5 : (d.fuse || 0.4), t2: 0.6, anim: 0, flash: 0, state: 'idle', chew: 0, born: G.time };
    G.sel = null;
    Snd.play('plant');
    if (d.fuse) Snd.play('fuse');
    for (let i = 0; i < 8; i++) G.fx.push({ kind: 'px', x: cellX(c) + rnd(-12, 12), y: rowBottom(r) - 4, vx: rnd(-30, 30), vy: rnd(-60, -20), g: 160, life: 0.6, max: 0.6, color: '#8a5530', size: 2 });
    if (G.tut === 1) G.tut = 2;
    return true;
  }
  function killPlant(p) {
    if (p.dead) return;
    p.dead = true;
    G.grid[p.row][p.col] = null;
    Snd.play('poof');
    for (let i = 0; i < 8; i++) G.fx.push({ kind: 'spr', spr: 'leaf', x: cellX(p.col), y: rowY(p.row), vx: rnd(-50, 50), vy: rnd(-80, -20), g: 120, life: 0.9, max: 0.9, sc: 1.5 });
  }

  function enemyAhead(row, x) {
    return G.animals.some((a) => a.row === row && targetable(a) && a.x > x - 4 && a.x < W - 6);
  }
  function enemyBehind(row, x) {
    return G.animals.some((a) => a.row === row && targetable(a) && a.x < x + 4 && a.x > FX - 10);
  }

  function removeBomb(p) { p.dead = true; G.grid[p.row][p.col] = null; }
  function explodeCherry(p) {
    const cx = cellX(p.col), cy = rowY(p.row);
    removeBomb(p);
    Snd.play('boom');
    G.booms.push({ kind: 'cherry', x: cx, y: cy, t: 0, dur: 0.75 });
    G.quake = Math.max(G.quake, 0.4);
    G.fx.push({ kind: 'txt', text: 'BUMM!', x: cx, y: cy - 26, vx: 0, vy: -25, g: 0, life: 1, max: 1, color: '#ffd93b', size: 20 });
    for (let i = 0; i < 14; i++) { const a = Math.random() * Math.PI * 2, v = rnd(30, 90); G.fx.push({ kind: 'px', x: cx, y: cy, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 20, g: 60, life: 0.9, max: 0.9, color: i % 2 ? '#ff9a1f' : '#ffd93b', size: 4 }); }
    let scared = false;
    for (const a of G.animals) {
      if (!active(a) || Math.abs(a.row - p.row) > 1 || Math.abs(a.x - cx) > CELL * 1.6) continue;
      if (ANIMALS[a.type].boss) { a.hp -= 20; a.flash = 1; if (a.hp <= 0) defeat(a, 'berry'); continue; }
      a.state = 'flee'; a.t = 0; a.slowT = 0; a.y = 0; a.target = null; scared = true;
    }
    if (scared) Snd.play('flee');
  }
  function explodeAtom(p) {
    const cx = cellX(p.col), cy = rowY(p.row);
    removeBomb(p);
    Snd.play('bigboom');
    G.booms.push({ kind: 'atom', x: cx, y: rowBottom(p.row), t: 0, dur: 2.8 });
    G.quake = Math.max(G.quake, 0.9);
    const cs = ['#ff8fbd', '#ffd93b', '#a3e86a', '#66dcf2', '#dcb3f7', '#ffffff'];
    for (let i = 0; i < 40; i++) { const a = Math.random() * Math.PI * 2, v = rnd(40, 160); G.fx.push({ kind: 'px', x: cx, y: cy, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 30, g: 40, life: rnd(1, 2), max: 2, color: cs[i % cs.length], size: 3 }); }
    for (const a of G.animals) {
      if (!active(a)) continue;
      if (ANIMALS[a.type].boss) { a.hp -= 25; a.flash = 1; if (a.hp <= 0) defeat(a, 'berry'); continue; }
      if (a.state === 'under') a.state = 'walk';
      a.state = 'butterfly'; a.t = rnd(0, 0.5); a.slowT = 0; a.y = 0; a.target = null;
    }
  }

  // Wasserbombe / Wasserpilz: nass machen statt BUMM; im Vulkan-Level fliegt Wasser in den Krater
  function explodeWater(p, big) {
    const cx = cellX(p.col), cy = rowY(p.row);
    removeBomb(p);
    Snd.play('splash'); Snd.play(big ? 'bigboom' : 'boom');
    G.booms.push({ kind: big ? 'fountain' : 'splash', x: cx, y: big ? rowBottom(p.row) : cy, t: 0, dur: big ? 2.2 : 0.8 });
    G.quake = Math.max(G.quake, big ? 0.6 : 0.3);
    G.fx.push({ kind: 'txt', text: big ? 'SPRITZ!' : 'PLATSCH!', x: cx, y: cy - 30, vx: 0, vy: -25, g: 0, life: 1, max: 1, color: '#9fe8ff', size: big ? 22 : 18 });
    for (let i = 0; i < (big ? 36 : 16); i++) { const a = Math.random() * Math.PI * 2, v = rnd(40, big ? 150 : 90); G.fx.push({ kind: 'px', x: cx, y: cy, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 40, g: 160, life: 0.9, max: 0.9, color: i % 2 ? '#9fe8ff' : '#ffffff', size: 3 }); }
    let scared = false;
    for (const a of G.animals) {
      if (!active(a)) continue;
      if (!big && (Math.abs(a.row - p.row) > 1 || Math.abs(a.x - cx) > CELL * 1.6)) continue;
      if (ANIMALS[a.type].boss) { a.hp -= big ? 25 : 20; a.flash = 1; if (a.hp <= 0) defeat(a, 'berry'); continue; }
      if (a.state === 'under') a.state = 'walk';
      if (big) defeat(a, 'bubble');
      else { a.state = 'flee'; a.t = 0; a.slowT = 0; a.y = 0; a.target = null; scared = true; }
    }
    if (scared) Snd.play('flee');
    const v = G.volc;
    if (v && !v.out && !(big ? v.sentPilz : v.sentBomb)) {
      if (big) v.sentPilz = true; else v.sentBomb = true;
      v.jets.push({ x0: cx, y0: cy - 10, t: 0, dur: 1.1, big });
    }
  }
  function volcPos() { const s = (LANES * CELL + 20) / 32 * 0.85; return { x: W - 14, y: TOP + LANES * CELL + 2, s, top: TOP + LANES * CELL + 2 - s * 24 }; }
  function extinguish() {
    const v = G.volc; v.out = true;
    G.banner = 2.6; G.bannerText = 'Vulkan gelöscht!';
    Snd.play('zisch'); Snd.play('win');
    G.si = G.spawn.length;
    G.rocks = []; G.eruptT = 0;
    for (const a of G.animals) if (active(a) && !ANIMALS[a.type].boss) { if (a.state === 'under') a.state = 'walk'; a.state = 'flee'; a.t = 0; a.slowT = 0; a.y = 0; }
    confetti(G.fx, 50);
  }
  function updatePlant(p, dt) {
    p.anim = Math.max(0, p.anim - dt);
    p.flash = Math.max(0, p.flash - dt * 3);
    if (p.inkT > 0) p.inkT -= dt;
    if (p.stunT > 0) p.stunT -= dt;
    if (p.frozenT > 0 || p.inkT > 0 || p.stunT > 0) { if (p.frozenT > 0) p.frozenT -= dt; return; }
    p.t -= dt;
    const x = cellX(p.col);
    switch (p.type) {
      case 'sonne':
      case 'mondblume':
      case 'perlmuschel':
      case 'glutblume':
      case 'lolliblume':
      case 'laterne':
        if (p.t <= 0) { p.t = p.type === 'mondblume' ? 13 : 11; dropSun(x, rowY(p.row)); p.anim = 0.4; }
        break;
      case 'ranke':
        if (p.t <= 0 && enemyAhead(p.row, x)) {
          p.t = PLANTS.ranke.rate; p.anim = 0.3;
          G.shots.push({ kind: 'vine', row: p.row, x: x + 12, vx: 150 });
          Snd.play('shoot');
        }
        break;
      case 'blitzblume':
        if (p.t <= 0 && enemyAhead(p.row, x)) {
          p.t = PLANTS.blitzblume.rate; p.anim = 0.3;
          G.shots.push({ kind: 'zap', row: p.row, x: x + 12, vx: 240 });
          Snd.play('zap');
        }
        break;
      case 'zuckerwerfer':
        // Bumerang: nur werfen, wenn ein Tier in Reichweite ist
        if (p.t <= 0 && G.animals.some((a) => a.row === p.row && targetable(a) && a.x > x - 4 && a.x < x + 230)) {
          p.t = PLANTS.zuckerwerfer.rate; p.anim = 0.3;
          G.shots.push({ kind: 'cane', row: p.row, x: x + 12, vx: 260, ax: -150, x0: x, pierce: true, hits: [] });
          Snd.play('throw');
        }
        break;
      case 'zaubertulpe':
        if (p.t <= 0 && enemyAhead(p.row, x)) {
          p.t = PLANTS.zaubertulpe.rate; p.anim = 0.3;
          G.shots.push({ kind: 'magic', row: p.row, x: x + 12, vx: 170 });
          Snd.play('beam');
        }
        break;
      case 'schnapp':
        if (p.t <= 0 && enemyAhead(p.row, x)) {
          p.t = PLANTS.schnapp.rate; p.anim = 0.22;
          G.shots.push({ kind: 'berry', row: p.row, x: x + 12, vx: 170 });
          Snd.play('shoot');
        }
        break;
      case 'blubber':
        if (p.t <= 0 && enemyAhead(p.row, x)) {
          p.t = PLANTS.blubber.rate; p.anim = 0.3;
          G.shots.push({ kind: 'bubble', row: p.row, x: x + 12, vx: 105 });
          Snd.play('bubble');
        }
        break;
      case 'seestern':
        if (p.t <= 0 && enemyAhead(p.row, x)) {
          p.t = PLANTS.seestern.rate; p.anim = 0.3;
          G.shots.push({ kind: 'star', row: p.row, x: x + 12, vx: 160, pierce: true, hits: [] });
          Snd.play('shoot');
        }
        break;
      case 'spritzlilie':
        if (p.t <= 0 && enemyAhead(p.row, x)) {
          p.t = PLANTS.spritzlilie.rate; p.anim = 0.25;
          G.shots.push({ kind: 'water', row: p.row, x: x + 14, vx: 190 });
          Snd.play('spritz');
        }
        break;
      case 'kokoskanone':
        if (p.t <= 0 && enemyAhead(p.row, x)) {
          p.t = PLANTS.kokoskanone.rate; p.anim = 0.3;
          G.shots.push({ kind: 'coconut', row: p.row, x: x + 16, vx: 140 });
          Snd.play('cannon');
        }
        break;
      case 'frostblume':
        if (p.t <= 0 && enemyAhead(p.row, x)) {
          p.t = PLANTS.frostblume.rate; p.anim = 0.3;
          G.shots.push({ kind: 'snow', row: p.row, x: x + 12, vx: 150 });
          Snd.play('bubble');
        }
        break;
      case 'doppel':
        p.t2 -= dt;
        if (p.t <= 0 && enemyAhead(p.row, x)) {
          p.t = PLANTS.doppel.rate; p.anim = 0.22;
          G.shots.push({ kind: 'berry', row: p.row, x: x + 14, vx: 170 });
          Snd.play('shoot');
        }
        if (p.t2 <= 0 && enemyBehind(p.row, x)) {
          p.t2 = PLANTS.doppel.rate; p.anim = 0.22;
          G.shots.push({ kind: 'berry', row: p.row, x: x - 14, vx: -170 });
          Snd.play('shoot');
        }
        break;
      case 'superblume':
        p.st = (p.st === undefined ? 6 : p.st) - dt;
        if (p.st <= 0) { p.st = 14; dropSun(x, rowY(p.row)); p.anim = 0.4; }
        if (p.t <= 0 && enemyAhead(p.row, x)) {
          p.t = PLANTS.superblume.rate; p.anim = 0.25;
          G.shots.push({ kind: 'beam', row: p.row, x: x + 10, vx: 230 });
          Snd.play('beam');
        }
        break;
      case 'ananaswerfer':
        if (p.t <= 0 && enemyAhead(p.row, x)) {
          p.t = PLANTS.ananaswerfer.rate; p.anim = 0.3;
          G.shots.push({ kind: 'ananas', row: p.row, x: x + 14, vx: 135 });
          Snd.play('shoot');
        }
        break;
      case 'wasserbombe':
        if (p.t <= 0) explodeWater(p, false);
        break;
      case 'wasserpilz':
        if (p.t <= 0) explodeWater(p, true);
        break;
      case 'kirsche':
        if (p.t <= 0) explodeCherry(p);
        break;
      case 'atompilz':
        if (p.t <= 0) explodeAtom(p);
        break;
      case 'mampfi':
        if (p.state === 'chew') {
          p.chew -= dt;
          if (p.chew <= 0) p.state = 'idle';
        } else {
          const a = G.animals.find((a) => a.row === p.row && targetable(a) && a.x >= x - 14 && a.x <= x + 46);
          if (a) {
            p.anim = 0.3; p.state = 'chew'; p.chew = 7;
            Snd.play('chomp');
            if (ANIMALS[a.type].boss) { a.hp -= 8; a.flash = 1; if (a.hp <= 0) defeat(a, 'berry'); }
            else { a.state = 'gulp'; a.t = 0; a.x = x + 10; a.y = 0; a.vx = rnd(110, 140); a.vy = -170; a.rot = 0; }
          }
        }
        break;
    }
  }

  function hitAnimal(a, s) {
    const d = ANIMALS[a.type];
    if (a.shield > 0) {
      a.shield--; a.flash = 0.5; Snd.play(d.boing ? 'boing' : 'plopp');
      G.fx.push({ kind: 'txt', text: d.boing ? 'Boing!' : 'Plopp!', x: a.x - 6, y: rowY(a.row) - 26, vx: 0, vy: -24, g: 0, life: 0.7, max: 0.7, color: '#fff', size: 11 });
      if (!a.shield && a.type === 'robbe') G.fx.push({ kind: 'spr', spr: 'berry', x: a.x - 8, y: rowY(a.row) - 22, vx: 40, vy: -90, g: 200, life: 1, max: 1, sc: 1.6 });
      return;
    }
    a.hp -= (s.kind === 'coconut' ? 3 : s.kind === 'ananas' ? 2 : s.kind === 'water' && d.fire ? 2 : s.kind === 'magic' && d.boss ? 2 : 1) * (d.armor ? 0.5 : 1); a.flash = 1;
    if (s.kind === 'snow') { a.frozenT = d.boss ? 0.5 : 1.5; Snd.play('freeze'); }
    if (s.kind === 'vine') a.vineT = d.boss ? 0.5 : 2;
    if (s.kind === 'magic' && !d.boss && !a.tiny && a.hp > 0) {
      a.tiny = true; a.hp = Math.max(1, Math.ceil(a.hp / 2)); Snd.play('magic');
      G.fx.push({ kind: 'txt', text: 'Schrumpf!', x: a.x, y: rowY(a.row) - 28, vx: 0, vy: -22, g: 0, life: 0.8, max: 0.8, color: '#dcb3f7', size: 12 });
    }
    if (s.kind === 'zap') {
      // Blitz springt zum nächsten Tier
      let best = null, bd = 85;
      for (const b of G.animals) { if (b === a || !targetable(b)) continue; const dd = Math.hypot(b.x - a.x, rowY(b.row) - rowY(a.row)); if (dd < bd) { bd = dd; best = b; } }
      if (best) {
        G.zaps.push({ x0: a.x, y0: rowY(a.row) - 10, x1: best.x, y1: rowY(best.row) - 10, life: 0.3 });
        best.hp -= ANIMALS[best.type].armor ? 0.5 : 1; best.flash = 1;
        if (best.hp <= 0) defeat(best, 'berry');
      }
    }
    if (ANIMALS[a.type].roll && !a.rolled && a.hp > 0) { a.rolled = true; Snd.play('roll'); }
    if (ANIMALS[a.type].puff && !a.puffed && a.hp > 0) {
      a.puffed = true; a.hp += 4; Snd.play('puff');
      G.fx.push({ kind: 'txt', text: 'Puff!', x: a.x, y: rowY(a.row) - 30, vx: 0, vy: -22, g: 0, life: 0.8, max: 0.8, color: '#ffd93b', size: 13 });
    }
    if (s.kind === 'bubble') a.slowT = 4;
    if (s.kind === 'ananas') {
      for (const b of G.animals) {
        if (b === a || !targetable(b) || Math.abs(b.row - a.row) > 1 || Math.abs(b.x - a.x) > 34) continue;
        b.hp -= 1; b.flash = 1; if (b.hp <= 0) defeat(b, 'berry');
      }
      G.fx.push({ kind: 'txt', text: 'Platsch!', x: a.x, y: rowY(a.row) - 26, vx: 0, vy: -20, g: 0, life: 0.6, max: 0.6, color: '#ffd93b', size: 11 });
    }
    Snd.play('hit');
    const col = s.kind === 'ananas' || s.kind === 'beam' || s.kind === 'zap' ? '#ffd93b' : s.kind === 'bubble' || s.kind === 'water' ? '#9fe8ff' : s.kind === 'snow' || s.kind === 'cane' ? '#e8f8ff' : s.kind === 'vine' ? '#7ed957' : s.kind === 'magic' ? '#dcb3f7' : '#ee3b52';
    for (let i = 0; i < 5; i++) G.fx.push({ kind: 'px', x: s.x, y: rowY(a.row) - 4, vx: rnd(-40, 40), vy: rnd(-60, 0), g: 150, life: 0.4, max: 0.4, color: col, size: 2 });
    if (a.hp <= 0) defeat(a, s.kind);
  }

  function defeat(a, kind) {
    const d = ANIMALS[a.type];
    a.t = 0; a.slowT = 0; a.y = 0;
    if (a.type === 'raupe') a.state = 'butterfly';
    else if (kind === 'bubble' && !d.boss) a.state = 'float';
    else a.state = 'leave';
    Snd.play('giggle');
    G.fx.push({ kind: 'spr', spr: 'heart', x: a.x, y: rowY(a.row) - 16, vx: 0, vy: -30, g: 0, life: 1.2, max: 1.2, sc: 2 });
    if (d.boss) confetti(G.fx, 50);
  }

  function steal(a) {
    a.state = 'thief'; a.t = 0; a.y = 0; a.jt = 0;
    const take = Math.min(G.lives, ANIMALS[a.type].boss ? 2 : 1);
    a.carrot = take > 0; a.took = take;
    a.zig = G.df.thief === 'easy' ? 0 : (Math.random() < 0.5 ? 1 : 2); a.zt = rnd(0.5, 1);
    G.lives = Math.max(0, G.lives - take);
    Snd.play('steal');
    G.fx.push({ kind: 'txt', text: 'Mopps!', x: FX + 20, y: rowY(a.row) - 18, vx: 0, vy: -20, g: 0, life: 1.2, max: 1.2, color: '#ff9a1f', size: 14 });
    if (!G.thiefTip) { G.thiefTip = true; G.banner = 2.2; G.bannerText = 'Schnell! Tipp den Dieb an!'; }
  }

  // vorderste Pflanze links vom Tier in seiner Bahn
  function frontPlant(a) {
    for (let c = G.cols - 1; c >= 0; c--) { const p = G.grid[a.row][c]; if (p && cellX(c) < a.x) return p; }
    return null;
  }
  function bossPower(a, kind) {
    const say = (text, color) => G.fx.push({ kind: 'txt', text, x: a.x, y: rowY(a.row) - 56, vx: 0, vy: -16, g: 0, life: 1, max: 1, color: color || '#fff', size: 14 });
    if (kind === 'weed') {
      // Wildschwein: Unkraut wächst auf freien Feldern vor ihm
      const free = [];
      for (let r = Math.max(0, a.row - 1); r <= Math.min(LANES - 1, a.row + 1); r++) for (let c = 1; c < G.cols; c++) if (!G.grid[r][c] && !rockAt(r, c) && cellX(c) < a.x - CELL) free.push([r, c]);
      if (!free.length) return;
      Snd.play('grow'); say('Grunz!');
      for (let n = 2; n > 0 && free.length; n--) { const [r, c] = free.splice(Math.floor(Math.random() * free.length), 1)[0]; G.rocks.push({ r, c, t: -n * 0.2, dur: 0.5, life: 8, landed: false, kind: 'unkraut' }); }
      return;
    }
    if (kind === 'bolt') {
      const p = frontPlant(a);
      if (!p) return;
      Snd.play('thunder'); G.flash = 0.25; say('WUMMS!', '#ffe36b');
      G.zaps.push({ x0: a.x - 10, y0: rowY(a.row) - 40, x1: cellX(p.col), y1: rowY(p.row), life: 0.4, big: true });
      p.stunT = 2; p.hp -= 3; p.flash = 1;
      if (p.hp <= 0) killPlant(p);
      return;
    }
    if (kind === 'call') {
      Snd.play('alarm'); say('Ameisen, kommt!', '#ffd93b');
      for (const dr of [-1, 1]) {
        const r = a.row + dr;
        if (r < 0 || r >= LANES) continue;
        spawnAnimal({ type: 'ameise', row: r });
        G.animals[G.animals.length - 1].x = a.x + 6;
      }
      return;
    }
    if (kind === 'hex') {
      let n = 0;
      for (let c = G.cols - 1; c >= 0 && n < 2; c--) {
        const p = G.grid[a.row][c];
        if (!p || cellX(c) >= a.x) continue;
        p.stunT = 3; n++;
        for (let i = 0; i < 6; i++) G.fx.push({ kind: 'spr', spr: 'star', x: cellX(c) + rnd(-12, 12), y: rowY(p.row) - 10 + rnd(-10, 6), vx: rnd(-10, 10), vy: rnd(-30, -10), g: 0, life: 0.8, max: 0.8, sc: 0.6 });
      }
      if (n) { Snd.play('magic'); say('Hokus Pokus!', '#dcb3f7'); }
      return;
    }
    if (kind === 'throw') {
      const p = frontPlant(a);
      if (!p) return;
      Snd.play('throw');
      G.fx.push({ kind: 'txt', text: 'Uga!', x: a.x + 4, y: rowY(a.row) - 56, vx: 0, vy: -16, g: 0, life: 1, max: 1, color: '#fff', size: 14 });
      G.balls.push({ x0: a.x - 24, y0: rowY(a.row) - 20, x1: cellX(p.col), y1: rowY(p.row) + 4, t: 0, dur: 0.9, p, ananas: true });
      return;
    }
    if (kind === 'stomp') {
      Snd.play('stomp');
      G.quake = Math.max(G.quake, 0.5);
      G.fx.push({ kind: 'txt', text: 'STAMPF!', x: a.x, y: rowY(a.row) - 56, vx: 0, vy: -18, g: 0, life: 1, max: 1, color: '#ffb36b', size: 16 });
      for (let i = 0; i < 10; i++) G.fx.push({ kind: 'px', x: a.x + rnd(-20, 20), y: rowBottom(a.row) - 2, vx: rnd(-60, 60), vy: rnd(-70, -20), g: 200, life: 0.6, max: 0.6, color: i % 2 ? '#7e666a' : '#ff9a1f', size: 3 });
      for (let c = 0; c < G.cols; c++) { const p = G.grid[a.row][c]; if (p && cellX(c) < a.x) p.stunT = 2; }
      return;
    }
    if (kind === 'grab') {
      const p = frontPlant(a);
      if (!p) return;
      Snd.play('grab');
      G.grabs.push({ a, p, t: 0, dur: 1 });
      return;
    }
    if (kind === 'cannon') {
      const p = frontPlant(a);
      if (!p) return;
      Snd.play('cannon');
      G.quake = Math.max(G.quake, 0.15);
      G.fx.push({ kind: 'txt', text: 'Arr!', x: a.x + 6, y: rowY(a.row) - 52, vx: 0, vy: -16, g: 0, life: 1, max: 1, color: '#fff', size: 14 });
      for (let i = 0; i < 6; i++) G.fx.push({ kind: 'px', x: a.x - 34, y: rowY(a.row) - 4, vx: rnd(-40, -10), vy: rnd(-30, 10), g: -20, life: 0.6, max: 0.6, color: '#d8dce8', size: 5 });
      G.balls.push({ x0: a.x - 34, y0: rowY(a.row) - 4, x1: cellX(p.col), y1: rowY(p.row) + 4, t: 0, dur: 0.9, p });
      return;
    }
    if (kind === 'freeze') {
      const p = frontPlant(a);
      if (!p) return;
      p.frozenT = 3; Snd.play('freeze');
      G.fx.push({ kind: 'txt', text: 'BRRR!', x: a.x - 20, y: rowY(a.row) - 40, vx: 0, vy: -20, g: 0, life: 1, max: 1, color: '#bfe6ff', size: 15 });
      for (let i = 0; i < 12; i++) { const t = i / 12; G.fx.push({ kind: 'spr', spr: 'schneeflocke', x: a.x - 20 + (cellX(p.col) - a.x + 20) * t, y: rowY(a.row) - 10 + rnd(-6, 6), vx: rnd(-10, 10), vy: rnd(-15, 15), g: 0, life: 0.6 + t * 0.4, max: 1, sc: 1 }); }
    }
  }

  function plantAt(a) {
    const front = a.x - (ANIMALS[a.type].boss ? 20 : 10);
    const col = Math.floor((front - FX) / CELL);
    if (col >= 0 && col < G.cols) return G.grid[a.row][col];
    return null;
  }

  // Tier hüpft seitwärts in eine Nachbarbahn (Krabben-Animation über a.ly)
  function laneHop(a, dust) {
    const nr = a.row + (a.row === 0 ? 1 : a.row === LANES - 1 ? -1 : (Math.random() < 0.5 ? -1 : 1));
    a.ly = (a.row - nr) * CELL; a.row = nr;
    if (a.state === 'eat') { a.state = 'walk'; a.target = null; }
    if (dust) {
      Snd.play('hop');
      for (let i = 0; i < 6; i++) G.fx.push({ kind: 'px', x: a.x + rnd(-8, 8), y: rowBottom(nr) - 4, vx: rnd(-30, 30), vy: rnd(-40, -10), g: 80, life: 0.5, max: 0.5, color: '#e8e0c8', size: 4 });
    }
  }

  function updateAnimal(a, dt) {
    const d = ANIMALS[a.type];
    a.flash = Math.max(0, a.flash - dt * 4);
    if (a.frozenT > 0) { a.frozenT -= dt; if (a.state === 'walk' || a.state === 'eat') return; }
    if (a.vineT > 0) { a.vineT -= dt; if (a.state === 'walk' || a.state === 'eat') return; }
    a.t += dt;
    // Endgegner-Wutphase ab halber Kraft (ab „Normal“)
    if (d.boss && G.df.rage && !a.rage && a.hp <= a.max / 2 && (a.state === 'walk' || a.state === 'eat')) {
      a.rage = true; a.flash = 1; a.rt = 3; a.pt = Math.min(a.pt, 2);
      Snd.play('roar');
      G.fx.push({ kind: 'txt', text: 'GRRR!', x: a.x, y: rowY(a.row) - 50, vx: 0, vy: -18, g: 0, life: 1.2, max: 1.2, color: '#ffd93b', size: 20 });
    }
    if (a.rage && LANES > 1 && (a.state === 'walk' || a.state === 'eat')) {
      a.rt -= dt;
      if (a.rt <= 0) { a.rt = rnd(8, 11); laneHop(a, true); }
    }
    // zufällige Bahnwechsler (ab „Normal“), 1–2 Mal pro Tier
    if (a.hops > 0 && a.state === 'walk' && !a.jt && !a.bt && a.x < fieldR() - CELL * 0.6) {
      a.ht = (a.ht === undefined ? rnd(0.5, 2.5) : a.ht) - dt;
      if (a.ht <= 0) { a.hops--; a.ht = rnd(2.5, 4); laneHop(a, true); }
    }
    const spd = G.speedF * (d.boss ? G.df.boss * (a.rage ? 1.3 : 1) : G.df.speed);
    // Boss-Fähigkeit
    if (d.power && (a.state === 'walk' || a.state === 'eat')) {
      a.pt -= dt;
      if (a.pt <= 0) { a.pt = (d.every || 8) * (a.rage ? 0.7 : 1); bossPower(a, d.power); }
    }
    if (a.ly) a.ly += (0 - a.ly) * Math.min(1, dt * 6);
    if (d.camo) { a.ct = (a.ct || 0) + dt; a.hidden = a.state === 'walk' && (a.ct % 4.5) > 3; } else a.hidden = false;
    // Tintenfisch spritzt Tinte auf die vorderste Pflanze in Reichweite
    if (d.ink && (a.state === 'walk' || a.state === 'eat')) {
      a.it = (a.it === undefined ? rnd(1.5, 3) : a.it) - dt;
      const p = a.it <= 0 ? frontPlant(a) : null;
      if (p && a.x - cellX(p.col) < CELL * 3.2) {
        a.it = 6; p.inkT = 3; p.inkC = d.wet ? '#5ab4e8' : '#2a2440'; Snd.play(d.wet ? 'spritz' : 'ink');
        if (d.wet) G.fx.push({ kind: 'txt', text: 'Schüttel!', x: a.x, y: rowY(a.row) - 30, vx: 0, vy: -20, g: 0, life: 0.8, max: 0.8, color: '#9fe8ff', size: 12 });
        for (let i = 0; i < 8; i++) { const t = i / 8; G.fx.push({ kind: 'px', x: a.x - 10 + (cellX(p.col) - a.x + 10) * t, y: rowY(a.row) - 4 + rnd(-4, 4), vx: rnd(-10, 10), vy: rnd(-10, 10), g: 0, life: 0.5 + t * 0.4, max: 0.9, color: p.inkC, size: 4 }); }
      } else if (a.it <= 0) a.it = 0.5;
    }
    if (a.pushT > 0 && a.state === 'walk') { a.pushT -= dt; a.x = Math.min(a.x + CELL / 0.6 * dt, fieldR() + 10); a.y = 0; return; }
    if (a.slowT > 0) a.slowT -= dt;
    const slow = a.slowT > 0 ? 0.5 : 1;
    switch (a.state) {
      case 'under':
        a.x -= d.speed * 1.7 * spd * dt;
        if (a.x <= a.popX) {
          a.state = 'walk';
          Snd.play('pop');
          for (let i = 0; i < 10; i++) G.fx.push({ kind: 'px', x: a.x, y: rowBottom(a.row) - 6, vx: rnd(-50, 50), vy: rnd(-90, -30), g: 200, life: 0.7, max: 0.7, color: '#6e4220', size: 3 });
        }
        break;
      case 'walk': {
        // Ziegenbock prallt nach dem Rammen zurück
        if (a.bt > 0) { a.bt -= dt; a.x += 45 * dt; a.y = -Math.sin(Math.max(0, a.bt) / 0.4 * Math.PI) * 7; break; }
        // Eichhörnchen springt über eine Pflanze
        if (a.jt > 0) { a.jt -= dt; a.x -= CELL * 1.5 / 0.7 * dt; a.y = -Math.sin(Math.max(0, a.jt) / 0.7 * Math.PI) * 30; if (a.x <= FX + 4) steal(a); break; }
        if (d.hop) a.y = -Math.abs(Math.sin(a.t * 7)) * 5;
        if (d.swim) a.y = -3 + Math.sin(a.t * 4) * 2.5;
        // Möwe fliegt über die ersten Pflanzen
        if (d.fly && !a.landed) {
          a.y = -24 + Math.sin(a.t * 6) * 3;
          a.x -= d.speed * spd * slow * dt;
          if (a.x < FX + CELL * 2.5) { a.landed = true; a.y = 0; }
          break;
        }
        // Krabbe wechselt seitwärts die Bahn
        if (d.lane) {
          a.lt = (a.lt === undefined ? rnd(2, 4) : a.lt) - dt;
          if (a.lt <= 0) {
            a.lt = rnd(3, 4.5);
            const nr = a.row + (a.row === 0 ? 1 : a.row === LANES - 1 ? -1 : (Math.random() < 0.5 ? -1 : 1));
            a.ly = (a.row - nr) * CELL; a.row = nr;
          }
        }
        const p = plantAt(a);
        if (p) {
          a.slid = true;
          if (d.jump && !a.jumped) { a.jumped = true; a.jt = 0.7; Snd.play('hop'); break; }
          if (d.ram && !a.rammed) {
            a.rammed = true; a.bt = 0.4; p.hp -= 5; p.flash = 1;
            G.quake = Math.max(G.quake, 0.2); Snd.play('ram');
            G.fx.push({ kind: 'txt', text: 'RUMMS!', x: a.x - 12, y: rowY(a.row) - 20, vx: 0, vy: -20, g: 0, life: 0.9, max: 0.9, color: '#ffd93b', size: 13 });
            if (p.hp <= 0) killPlant(p);
            break;
          }
          a.state = 'eat'; a.target = p; a.y = 0; break;
        }
        a.x -= d.speed * spd * slow * (a.rolled ? 2.2 : 1) * (d.slide && !a.slid ? 2 : 1) * (a.tiny ? 0.6 : 1) * dt;
        if (a.x <= FX + 4) steal(a);
        break;
      }
      case 'eat': {
        const p = a.target;
        if (!p || p.dead) { a.state = 'walk'; break; }
        p.hp -= d.bite * slow * dt;
        p.flash = 0.6;
        a.eatS -= dt;
        if (a.eatS <= 0) { a.eatS = 0.7; Snd.play('munch'); }
        if (p.hp <= 0) killPlant(p);
        break;
      }
      case 'leave': a.flip = true; a.x += 50 * dt; a.y = -Math.abs(Math.sin(a.t * 9)) * 6; if (a.x > W + 40) a.dead = true; break;
      case 'flee': a.flip = true; a.x += 120 * dt; a.y = -Math.abs(Math.sin(a.t * 12)) * 9; if (a.x > W + 40) a.dead = true; break;
      case 'thief': {
        const fast = G.df.thief !== 'easy';
        a.flip = true; a.x += (fast ? 70 : 42) * dt; a.y = -Math.abs(Math.sin(a.t * (fast ? 13 : 10))) * 4;
        // ab „Normal“ läuft der Dieb im Zickzack über die Bahnen
        if (fast && a.carrot && a.zig > 0 && LANES > 1) { a.zt -= dt; if (a.zt <= 0) { a.zig--; a.zt = rnd(0.9, 1.4); laneHop(a, false); } }
        if (a.x > W + 40) a.dead = true;
        break;
      }
      case 'float': a.y -= 28 * dt; a.x += Math.sin(a.t * 3) * 10 * dt; if (rowBottom(a.row) + a.y < -40) a.dead = true; break;
      case 'gulp': if (a.t > 0.45) { a.state = 'fly'; a.t = 0; Snd.play('spit'); Snd.play('giggle'); } break;
      case 'fly':
        a.x += a.vx * dt; a.y += a.vy * dt; a.vy += 230 * dt; a.rot += 9 * dt;
        if (a.x > W + 40 || rowBottom(a.row) + a.y > H + 40) a.dead = true;
        break;
      case 'butterfly': a.x += 26 * dt; a.y -= 24 * dt; if (rowBottom(a.row) + a.y < -40) a.dead = true; break;
    }
  }

  function updateSuns(dt) {
    for (const s of G.suns) {
      if (s.state === 'fall') { s.y += s.vy * dt; if (s.y >= s.ty) { s.y = s.ty; s.state = 'rest'; } }
      else if (s.state === 'pop') { s.vy += 220 * dt; s.y += s.vy * dt; if (s.vy > 0 && s.y >= s.ty) { s.y = s.ty; s.state = 'rest'; } }
      else if (s.state === 'rest') { s.life -= dt; if (s.life <= 0) s.dead = true; }
      else if (s.state === 'fly') {
        const k = Math.min(1, dt * 7);
        s.x += (20 - s.x) * k; s.y += (TOP / 2 - s.y) * k;
        if (Math.hypot(20 - s.x, TOP / 2 - s.y) < 5) { s.dead = true; G.sun += s.val; Snd.play('sun'); }
      }
    }
    G.suns = G.suns.filter((s) => !s.dead);
  }

  function updateFx(list, dt) {
    for (const f of list) { f.life -= dt; f.vy += (f.g || 0) * dt; f.x += f.vx * dt; f.y += f.vy * dt; }
    return list.filter((f) => f.life > 0);
  }
  function confetti(list, n) {
    const cs = ['#ffd93b', '#ff8fbd', '#66dcf2', '#a3e86a', '#ff9a1f', '#a056dc'];
    for (let i = 0; i < n; i++) list.push({ kind: 'px', x: rnd(0, W), y: rnd(-30, 0), vx: rnd(-20, 20), vy: rnd(30, 90), g: 30, life: rnd(2, 4), max: 4, color: cs[i % cs.length], size: 3 });
  }

  function update(dt) {
    G.time += dt;
    while (G.si < G.spawn.length && G.spawn[G.si].t <= G.time) {
      const s = G.spawn[G.si++];
      spawnAnimal(s);
      if (s.big) { G.banner = 2.6; G.bannerText = 'Achtung, viele Tiere!'; Snd.play('alarm'); }
      if (s.boss) { G.banner = 3; G.bannerText = ANIMALS[s.type].name + ' kommt!'; Snd.play('alarm'); }
    }
    G.skyT -= dt;
    if (G.skyT <= 0) { G.skyT = rnd(8, 11) * (LANES > 3 ? 0.65 : 1) * G.L.theme.sunRate; skySun(); }
    for (const k in G.cd) if (G.cd[k] > 0) G.cd[k] -= dt;
    // Blütenzauber (Pflanzenwelt): alle Pflanzen arbeiten kurz fast doppelt so schnell
    if (G.bloomT > 0) { G.bloomT -= dt; if (G.bloomT <= 0) { G.bloomT = rnd(28, 32); G.bloom = 5; G.banner = 1.6; G.bannerText = 'Blütenzauber!'; Snd.play('magic'); } }
    if (G.bloom > 0) G.bloom -= dt;
    const pdt = G.bloom > 0 ? dt * 1.8 : dt;
    for (let r = 0; r < LANES; r++) for (let c = 0; c < 10; c++) { const p = G.grid[r][c]; if (p) updatePlant(p, pdt); }
    for (const s of G.shots) {
      s.x += s.vx * dt;
      if (s.ax) {
        // Zuckerstange fliegt zurück
        const was = s.vx; s.vx += s.ax * dt;
        if (was > 0 && s.vx <= 0) s.hits = [];
        if (s.vx < 0 && s.x < s.x0) { s.dead = true; continue; }
      }
      for (const a of G.animals) {
        if (a.row !== s.row || !targetable(a)) continue;
        const hw = ANIMALS[a.type].boss ? 22 : 12;
        if (s.x >= a.x - hw && s.x <= a.x + hw) {
          if (s.pierce) { if (s.hits.includes(a)) continue; s.hits.push(a); hitAnimal(a, s); continue; }
          hitAnimal(a, s); s.dead = true; break;
        }
      }
      if (s.x > W + 20 || s.x < -20) s.dead = true;
    }
    G.shots = G.shots.filter((s) => !s.dead);
    for (const a of G.animals) updateAnimal(a, dt);
    G.animals = G.animals.filter((a) => !a.dead);
    updateSuns(dt);
    G.fx = updateFx(G.fx, dt);
    if (G.banner > 0) G.banner -= dt;
    // Welle am Strand: läuft übers Feld und zieht beim Zurücklaufen alle Tiere ein Stück ins Meer
    if (G.waveT > 0) {
      G.waveT -= dt;
      if (G.waveT <= 0) { G.wave = { t: 0 }; G.waveT = rnd(28, 34); G.banner = 1.6; G.bannerText = 'Achtung, Welle!'; Snd.play('wave'); }
    }
    if (G.wave) {
      const was = G.wave.t; G.wave.t += dt;
      if (was < 0.7 && G.wave.t >= 0.7) for (const a of G.animals) if (a.state === 'walk' || a.state === 'eat') { a.pushT = 0.6; if (a.state === 'eat') a.state = 'walk'; }
      if (G.wave.t > 1.4) G.wave = null;
    }
    for (const b of G.balls) {
      b.t += dt;
      if (b.t >= b.dur) {
        b.dead = true;
        Snd.play('splash');
        const bc = b.lava ? ['HEISS!', '#ff9a1f', '#ffe36b'] : b.ananas ? ['BONK!', '#ffd93b', '#a3e86a'] : ['PLATSCH!', '#9fe8ff', '#ffffff'];
        G.fx.push({ kind: 'txt', text: bc[0], x: b.x1, y: b.y1 - 24, vx: 0, vy: -24, g: 0, life: 0.9, max: 0.9, color: bc[1], size: 13 });
        for (let i = 0; i < 10; i++) G.fx.push({ kind: 'px', x: b.x1, y: b.y1, vx: rnd(-60, 60), vy: rnd(-110, -40), g: 260, life: 0.6, max: 0.6, color: i % 2 ? bc[1] : bc[2], size: 3 });
        if (!b.p.dead) { b.p.hp -= 4; b.p.flash = 1; if (b.p.hp <= 0) killPlant(b.p); }
      }
    }
    G.balls = G.balls.filter((b) => !b.dead);
    for (const g of G.grabs) {
      g.t += dt;
      if (g.t >= 0.5 && !g.done) {
        g.done = true;
        if (!g.p.dead) { G.fx.push({ kind: 'txt', text: 'Schwupp!', x: cellX(g.p.col), y: rowY(g.p.row) - 24, vx: 0, vy: -22, g: 0, life: 0.9, max: 0.9, color: '#ffb3c6', size: 13 }); killPlant(g.p); }
      }
    }
    G.grabs = G.grabs.filter((g) => g.t < g.dur);
    if (G.eruptT > 0) { G.eruptT -= dt; if (G.eruptT <= 0) { erupt(); G.eruptT = rnd(24, 28); } }
    // Gewitter
    if (G.boltT > 0) { G.boltT -= dt; if (G.boltT <= 0) { G.boltT = rnd(22, 26); thunder(); } }
    if (G.flash > 0) G.flash -= dt;
    for (const z of G.zaps) z.life -= dt;
    G.zaps = G.zaps.filter((z) => z.life > 0);
    for (const k of G.rocks) {
      k.t += dt;
      if (!k.landed && k.t >= k.dur) {
        k.landed = true; Snd.play(k.kind === 'kristall' ? 'freeze' : k.kind === 'unkraut' ? 'pop' : 'thud');
        const pc = k.kind === 'kristall' ? ['#8fe8ff', '#ffffff'] : k.kind === 'unkraut' ? ['#6e4220', '#8fc23c'] : ['#ff9a1f', '#ffe36b'];
        for (let i = 0; i < 8; i++) G.fx.push({ kind: 'px', x: cellX(k.c), y: rowY(k.r) + 6, vx: rnd(-50, 50), vy: rnd(-80, -20), g: 200, life: 0.5, max: 0.5, color: pc[i % 2], size: 3 });
      }
      if (k.landed) { k.life -= dt; if (k.life <= 0) k.dead = true; }
    }
    G.rocks = G.rocks.filter((k) => !k.dead);
    // Riesen-Vulkan
    const v = G.volc;
    if (v) {
      if (!v.out) {
        if (G.si >= G.spawn.length) { const ty = ['salamander', 'lavaschnecke', 'kaefer'][Math.floor(Math.random() * 3)]; G.spawn.push({ type: ty, t: G.time + 7, row: Math.floor(Math.random() * LANES) }); }
        v.bt -= dt;
        if (v.bt <= 0) {
          v.bt = rnd(8, 10);
          const ps = G.grid.flat().filter(Boolean);
          if (ps.length) {
            const p = ps[Math.floor(Math.random() * ps.length)], vp = volcPos();
            Snd.play('rumble'); G.quake = Math.max(G.quake, 0.3);
            G.balls.push({ x0: vp.x - 10, y0: vp.top, x1: cellX(p.col), y1: rowY(p.row) + 4, t: 0, dur: 1.2, p, lava: true });
          }
        }
      }
      for (const j of v.jets) {
        j.t += dt;
        if (j.t >= j.dur && !j.done) {
          j.done = true;
          const vp = volcPos();
          if (j.big) v.pilz = true; else v.bomb = true;
          Snd.play('zisch');
          G.fx.push({ kind: 'txt', text: 'ZISCH!', x: vp.x - 20, y: vp.top - 10, vx: 0, vy: -20, g: 0, life: 1, max: 1, color: '#ffffff', size: 18 });
          for (let i = 0; i < 14; i++) G.fx.push({ kind: 'px', x: vp.x - 10 + rnd(-14, 14), y: vp.top, vx: rnd(-20, 20), vy: rnd(-70, -30), g: -10, life: 1.2, max: 1.2, color: '#ffffff', size: 5 });
          if (v.bomb && v.pilz && !v.out) extinguish();
        }
      }
      v.jets = v.jets.filter((j) => !j.done);
    }
    // Ananas-Regen im Dschungel
    if (G.rainT > 0) {
      G.rainT -= dt;
      if (G.rainT <= 0) {
        G.rainT = rnd(26, 32); G.banner = 1.6; G.bannerText = G.L.theme.candyRain ? 'Zuckerstangen-Regen!' : 'Ananas-Regen!'; Snd.play('alarm');
        for (let n = LANES > 3 ? 4 : 3; n > 0; n--) G.drops.push({ x: FX + CELL * rnd(1, G.cols - 0.5), row: Math.floor(Math.random() * LANES), t: -n * 0.3, dur: 0.9, landed: false, life: 7 });
      }
    }
    for (const k of G.drops) {
      k.t += dt;
      if (!k.landed && k.t >= k.dur) {
        k.landed = true; Snd.play('thud');
        const hit = G.animals.find((a) => a.row === k.row && targetable(a) && Math.abs(a.x - k.x) < 22);
        if (hit) {
          k.dead = true; hit.hp -= 2; hit.flash = 1; Snd.play('bonk');
          G.fx.push({ kind: 'txt', text: 'BONK!', x: hit.x, y: rowY(k.row) - 30, vx: 0, vy: -20, g: 0, life: 0.8, max: 0.8, color: '#ffd93b', size: 14 });
          if (hit.hp <= 0) defeat(hit, 'berry');
        }
      }
      if (k.landed) { k.life -= dt; if (k.life <= 0) k.dead = true; }
    }
    G.drops = G.drops.filter((k) => !k.dead);
    for (const b of G.booms) b.t += dt;
    G.booms = G.booms.filter((b) => b.t < b.dur);
    if (G.quake > 0) G.quake = Math.max(0, G.quake - dt);
    for (const k in G.shake) G.shake[k] = Math.max(0, G.shake[k] - dt);
    if (!G.result) {
      // solange ein Dieb mit Möhre unterwegs ist, kann man sie noch zurückholen
      const chase = G.animals.some(canRescue);
      if (G.lives <= 0 && !chase) { G.endT += dt; if (G.endT > 1.2) endLevel(false); }
      else if (G.lives > 0 && G.si >= G.spawn.length && !G.animals.some(active) && !chase) { G.endT += dt; if (G.endT > 1.6) endLevel(true); }
    }
  }

  // ---------- Eingabe ----------
  function selectCard(t) {
    if (G.sel === t) { G.sel = null; Snd.play('click'); return; }
    if (t === 'shovel' || canPlace(t)) {
      G.sel = t; Snd.play('click');
      if (G.tut === 0 && t === 'schnapp') G.tut = 1;
    } else { Snd.play('nope'); G.shake[t] = 0.35; }
  }

  function tapPlay(x, y) {
    let best = null, bd = 26;
    for (const s of G.suns) { if (s.state === 'fly') continue; const d = Math.hypot(s.x - x, s.y - y); if (d < bd) { bd = d; best = s; } }
    if (best) { collectSun(best); return; }
    for (const a of G.animals) if (canRescue(a) && Math.hypot(a.x - x, rowBottom(a.row) - 16 + a.y + (a.ly || 0) - y) < 34) { rescue(a); return; }
    for (const k of G.rocks) if (k.landed && Math.hypot(cellX(k.c) - x, rowY(k.r) + 4 - y) < 24) { collectRock(k); return; }
    for (const k of G.drops) if (k.landed && !k.dead && Math.hypot(k.x - x, rowY(k.row) + 4 - y) < 24) { collectDrop(k); return; }
    if (y >= TOP && y < TOP + LANES * CELL && x >= FX && x < fieldR()) {
      const r = Math.floor((y - TOP) / CELL), c = Math.floor((x - FX) / CELL), p = G.grid[r][c];
      if (G.sel === 'shovel') {
        if (p) { G.sun += Math.floor(PLANTS[p.type].cost / 2 / 25) * 25; killPlant(p); G.sel = null; }
        return;
      }
      if (G.sel && !p) {
        if (!placePlant(G.sel, r, c)) { Snd.play('nope'); G.shake[G.sel] = 0.35; }
      }
    }
  }

  function tap(x, y) {
    for (let i = buttons.length - 1; i >= 0; i--) {
      const b = buttons[i];
      if (x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h) { b.fn(); return; }
    }
    if (screen === 'play' && G && !G.paused && !G.result) tapPlay(x, y);
    else if (screen === 'intro') nextIntro();
  }

  function nextIntro() {
    Snd.play('click');
    introIdx++;
    if (introIdx >= introList.length) startLevel(introLevel);
  }

  function toLogical(e) {
    const r = cv.getBoundingClientRect();
    return [((e.clientX - r.left) * dpr - offX) / scale, (e.clientY - r.top) * dpr / scale];
  }
  function pointer(e) {
    e.preventDefault();
    Snd.init();
    const [px, py] = toLogical(e);
    if (!portrait) tap(px, py);
    if (screen === 'wipe' && wipe && !wipe.done && !portrait) { wipeDown = true; wipe.last = null; wipeAt(px, py); }
    const onSun = screen === 'title' && Math.hypot(px - SUN_X(), py - SUN_Y) < 44;
    press = onSun ? { t: T } : null;
    // Alternative für iPhone (dort unterbricht iOS langes Drücken in der Ecke): 5-mal schnell antippen
    if (onSun) {
      sunTaps = sunTaps.filter((t) => T - t < 3); sunTaps.push(T);
      if (sunTaps.length >= 5) { sunTaps = []; press = null; openGate(); }
    } else sunTaps = [];
  }
  cv.addEventListener('pointerdown', pointer);
  ['pointerup', 'pointercancel', 'pointerleave'].forEach((ev) => cv.addEventListener(ev, () => { press = null; wipeDown = false; }));
  cv.addEventListener('pointermove', (e) => {
    if (!wipeDown || screen !== 'wipe' || !wipe || wipe.done) return;
    e.preventDefault();
    const [px, py] = toLogical(e);
    wipeAt(px, py);
  });

  // ---------- Spielzeit-Wecker ----------
  const timeIsUp = () => save.limit > 0 && save.used >= save.limit * 60;
  const sleeping = () => save.sleepUntil > 0 && Date.now() < save.sleepUntil;
  function enterSleep() {
    save.sleepUntil = Date.now() + PAUSE_MIN * 60000; save.used = 0; store();
    Snd.music(false);
    screen = 'sleep';
  }
  function tickTimer(dt) {
    if (TEST || SHOT) return;
    const menu = screen === 'map' || screen === 'worlds' || screen === 'bosses' || screen === 'wheel';
    const counting = save.limit > 0 && (menu || screen === 'intro' || screen === 'win' || screen === 'lose' || screen === 'wipe' || (screen === 'play' && G && !G.paused));
    if (counting) {
      const now = Date.now();
      if (save.lastT && now - save.lastT > PAUSE_MIN * 60000) save.used = 0;   // lange nicht gespielt = neue Runde
      save.lastT = now; save.used = (save.used || 0) + dt;
      usedSaveT -= dt; if (usedSaveT <= 0) { usedSaveT = 10; store(); }
    }
    if (screen === 'play' && G && !G.result && timeIsUp() && !G.lastWarned) { G.lastWarned = true; G.banner = 2.6; G.bannerText = 'Letztes Level, dann Pause!'; }
    if ((menu || screen === 'intro' || screen === 'title') && timeIsUp()) enterSleep();
    const busy = screen === 'play' && G && !G.result;
    if (!busy && screen !== 'sleep' && screen !== 'parent' && screen !== 'parentMenu' && sleeping()) screen = 'sleep';
    if (screen === 'sleep' && !sleeping()) { save.sleepUntil = 0; store(); screen = 'title'; Snd.play('star'); }
  }
  // nach einem gewonnenen Level: erst Schlafenszeit prüfen, ab und zu ein Wisch-Bild
  function afterWin(fn) {
    if (!TEST && timeIsUp()) { enterSleep(); return; }
    winsSession++;
    if (G.L.boss || G.L.volcano || winsSession % 3 === 0) startWipe(pickWipe(G.level), fn); else fn();
  }

  // ---------- Wisch-Bild: schwarz-weiße Figur mit dem Finger bunt wischen ----------
  function pickWipe(level) {
    if (LEVELS[level].boss) return LEVELS[level].boss;
    if (LEVELS[level].volcano) return 'vulkan';
    const w = worldOf(level), pool = [];
    LEVELS.forEach((L, i) => { if (worldOf(i) === w) L.intro.forEach((it) => pool.push(it.plant || it.animal)); });
    const list = pool.filter((n) => !(ANIMALS[n] && ANIMALS[n].boss));
    return list[Math.floor(Math.random() * list.length)] || 'schnapp';
  }
  function startWipe(name, after) {
    const c0 = SPR.get(name, 1), S = Math.min(H - 88, 170), sc = S / Math.max(c0.uw, c0.uh);
    const src = SPR.get(name, sc * scale), w = src.width, h = src.height;
    const mk = () => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
    const color = mk(); color.getContext('2d').drawImage(src, 0, 0);
    const gray = mk(), gx = gray.getContext('2d'); gx.drawImage(src, 0, 0);
    const id = gx.getImageData(0, 0, w, h), d = id.data, N = 14, need = new Uint8Array(N * N);
    for (let gy = 0; gy < N; gy++) for (let gxx = 0; gxx < N; gxx++) {
      const x = Math.floor((gxx + 0.5) / N * w), y = Math.floor((gy + 0.5) / N * h);
      need[gy * N + gxx] = d[(y * w + x) * 4 + 3] > 100 ? 1 : 0;
    }
    for (let i = 0; i < d.length; i += 4) { const l = d[i] * 0.3 + d[i + 1] * 0.59 + d[i + 2] * 0.11, v = l < 70 ? l : 215 + l * 0.15; d[i] = d[i + 1] = d[i + 2] = v; }
    gx.putImageData(id, 0, 0);
    const dw = c0.uw * sc, dh = c0.uh * sc;
    wipe = { name, after, color, gray, reveal: mk(), dw, dh, x0: W / 2 - dw / 2, y0: Math.max(48, 40 + (H - 40 - 50 - dh) / 2 + 6), N, need, hit: new Uint8Array(N * N),
      total: need.reduce((s, v) => s + v, 0), done: false, last: null, any: false, doneT: 0 };
    wipeDown = false;
    Snd.music(false);
    screen = 'wipe';
  }
  function wipeAt(px, py) {
    const k = wipe.color.width / wipe.dw, r = 16, rc = wipe.reveal.getContext('2d');
    const pts = [];
    if (wipe.last) { const dx = px - wipe.last.x, dy = py - wipe.last.y, n = Math.max(1, Math.ceil(Math.hypot(dx, dy) / 6)); for (let i = 1; i <= n; i++) pts.push([wipe.last.x + dx * i / n, wipe.last.y + dy * i / n]); }
    else pts.push([px, py]);
    const cw = wipe.dw / wipe.N, ch = wipe.dh / wipe.N;
    for (const [x, y] of pts) {
      const lx = x - wipe.x0, ly = y - wipe.y0;
      rc.save(); rc.beginPath(); rc.arc(lx * k, ly * k, r * k, 0, Math.PI * 2); rc.clip(); rc.drawImage(wipe.color, 0, 0); rc.restore();
      for (let gy = 0; gy < wipe.N; gy++) for (let gx = 0; gx < wipe.N; gx++) {
        if (Math.hypot((gx + 0.5) * cw - lx, (gy + 0.5) * ch - ly) < r) wipe.hit[gy * wipe.N + gx] = 1;
      }
    }
    if (lxIn(px, py)) {
      wipe.any = true;
      if (Math.random() < 0.35) { const cs = ['#ffd93b', '#ff8fbd', '#66dcf2', '#a3e86a', '#ff9a1f']; menuFx.push({ kind: 'px', x: px + rnd(-8, 8), y: py + rnd(-8, 8), vx: rnd(-30, 30), vy: rnd(-50, -10), g: 60, life: 0.6, max: 0.6, color: cs[Math.floor(Math.random() * cs.length)], size: 3 }); }
    }
    wipe.last = { x: px, y: py };
    let got = 0; for (let i = 0; i < wipe.need.length; i++) if (wipe.need[i] && wipe.hit[i]) got++;
    if (got >= wipe.total * 0.88) {
      wipe.done = true; wipe.doneT = T; wipeDown = false;
      rc.drawImage(wipe.color, 0, 0);
      Snd.play('win'); confetti(menuFx, 50);
    }
  }
  function lxIn(px, py) { return px > wipe.x0 && px < wipe.x0 + wipe.dw && py > wipe.y0 && py < wipe.y0 + wipe.dh; }

  // ---------- Eltern-Freischaltung: Sonne im Startbildschirm 2 s gedrückt halten ----------
  function openGate() {
    // Geteilt-Aufgabe außerhalb des kleinen Einmaleins, z. B. 156 : 12
    let d, q;
    do { d = 6 + Math.floor(Math.random() * 10); q = 6 + Math.floor(Math.random() * 10); } while (d <= 10 && q <= 10);
    const opts = [q];
    while (opts.length < 4) { const v = q + (Math.random() < 0.5 ? -1 : 1) * (1 + Math.floor(Math.random() * 3)); if (v > 0 && !opts.includes(v)) opts.push(v); }
    opts.sort(() => Math.random() - 0.5);
    gate = { a: d * q, b: d, sum: q, opts, back: screen === 'sleep' ? 'sleep' : 'title' };
    Snd.play('click');
    screen = 'parent';
  }
  function unlockAll() {
    save.max = NL; save.secret = true; padSave(); store();
    Snd.play('win');
    mapWorld = WORLDS.length - 1;
    screen = 'map';
    confetti(menuFx, 60);
    menuFx.push({ kind: 'txt', text: 'Die Geheim-Welt ist offen!', x: W / 2, y: H / 2, vx: 0, vy: -8, g: 0, life: 2.5, max: 2.5, color: '#ffd93b', size: 22 });
  }
  ['touchend', 'click'].forEach((ev) => document.addEventListener(ev, () => Snd.init(), { passive: true }));
  document.addEventListener('touchmove', (e) => e.preventDefault(), { passive: false });
  document.addEventListener('gesturestart', (e) => e.preventDefault());
  document.addEventListener('visibilitychange', () => {
    if (document.hidden && screen === 'play' && G && !G.result) G.paused = true;
    if (Snd.ac) { if (document.hidden) Snd.ac.suspend(); else Snd.ac.resume(); }
  });

  // ---------- Layout ----------
  function layout() {
    const box = document.getElementById('inner').getBoundingClientRect();
    dpr = Math.min(window.devicePixelRatio || 1, 3);
    cv.width = Math.max(1, Math.round(box.width * dpr));
    cv.height = Math.max(1, Math.round(box.height * dpr));
    portrait = box.height > box.width * 1.05;
    scale = cv.height / H;
    W = cv.width / scale;
    offX = 0;
    if (W > MAXW) { offX = (W - MAXW) / 2 * scale; W = MAXW; }
    COLS = Math.max(5, Math.min(10, Math.floor((W - FX - 30) / CELL)));
  }
  window.addEventListener('resize', layout);
  window.addEventListener('orientationchange', () => setTimeout(layout, 300));

  // ---------- Zeichnen: Helfer ----------
  function spr(name, x, yb, sc, o) {
    o = o || {};
    sc = sc || 2;
    const want = sc * scale * Math.max(1, Math.abs(o.sx || 1), Math.abs(o.sy || 1));
    const c = SPR.get(name, want); if (!c) return;
    const w = c.uw * sc, h = c.uh * sc;
    ctx.save();
    ctx.translate(x, yb);
    if (o.rot) ctx.rotate(o.rot);
    ctx.scale((o.flip ? -1 : 1) * (o.sx || 1), o.sy || 1);
    if (o.alpha !== undefined) ctx.globalAlpha = Math.max(0, Math.min(1, o.alpha));
    const dy = o.center ? -h / 2 : -h + c.pad * sc;
    ctx.drawImage(c, -w / 2, dy, w, h);
    if (o.flash > 0) { ctx.globalAlpha = Math.min(1, o.flash) * 0.75; ctx.drawImage(SPR.white(name, want), -w / 2, dy, w, h); }
    ctx.restore();
  }
  function txt(s, x, y, size, color, align, stroke, lw) {
    ctx.font = 'bold ' + size + 'px ' + FONT;
    ctx.textAlign = align || 'center';
    ctx.textBaseline = 'middle';
    if (stroke !== null) { ctx.lineWidth = lw || Math.max(2.5, size / 4.5); ctx.strokeStyle = stroke || '#1d1a2f'; ctx.lineJoin = 'round'; ctx.strokeText(s, x, y); }
    ctx.fillStyle = color || '#fff';
    ctx.fillText(s, x, y);
  }
  function rrect(x, y, w, h, r, fill, stroke, lw) {
    ctx.beginPath();
    ctx.moveTo(x + r, y); ctx.lineTo(x + w - r, y); ctx.quadraticCurveTo(x + w, y, x + w, y + r);
    ctx.lineTo(x + w, y + h - r); ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    ctx.lineTo(x + r, y + h); ctx.quadraticCurveTo(x, y + h, x, y + h - r);
    ctx.lineTo(x, y + r); ctx.quadraticCurveTo(x, y, x + r, y); ctx.closePath();
    if (fill) { ctx.fillStyle = fill; ctx.fill(); }
    if (stroke) { ctx.lineWidth = lw || 2; ctx.strokeStyle = stroke; ctx.stroke(); }
  }
  function button(x, y, w, h, fn) { buttons.push({ x, y, w, h, fn }); }
  function roundBtn(cx, cy, r, color, icon, fn, off) {
    ctx.fillStyle = 'rgba(0,0,0,0.25)'; ctx.beginPath(); ctx.arc(cx, cy + 3, r, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = color; ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.fill();
    ctx.lineWidth = 2.5; ctx.strokeStyle = '#1d1a2f'; ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,0.35)'; ctx.beginPath(); ctx.arc(cx - r * 0.3, cy - r * 0.35, r * 0.28, 0, Math.PI * 2); ctx.fill();
    icon && drawIcon(icon, cx, cy, r * 0.55, off);
    button(cx - r - 4, cy - r - 4, 2 * r + 8, 2 * r + 8, () => { Snd.init(); Snd.play('click'); fn(); });
  }
  function drawIcon(name, cx, cy, s, off) {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.fillStyle = '#fff'; ctx.strokeStyle = '#fff'; ctx.lineWidth = s * 0.28; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    ctx.beginPath();
    switch (name) {
      case 'play': ctx.moveTo(-s * 0.55, -s * 0.8); ctx.lineTo(s * 0.85, 0); ctx.lineTo(-s * 0.55, s * 0.8); ctx.closePath(); ctx.fill(); break;
      case 'back': ctx.moveTo(s * 0.55, -s * 0.8); ctx.lineTo(-s * 0.85, 0); ctx.lineTo(s * 0.55, s * 0.8); ctx.closePath(); ctx.fill(); break;
      case 'pause': ctx.fillRect(-s * 0.6, -s * 0.7, s * 0.4, s * 1.4); ctx.fillRect(s * 0.2, -s * 0.7, s * 0.4, s * 1.4); break;
      case 'retry':
        ctx.arc(0, 0, s * 0.7, -Math.PI * 0.3, Math.PI * 1.45); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(s * 0.35, -s * 0.95); ctx.lineTo(s * 0.95, -s * 0.6); ctx.lineTo(s * 0.3, -s * 0.2); ctx.closePath(); ctx.fill();
        break;
      case 'home':
        ctx.moveTo(0, -s * 0.9); ctx.lineTo(s * 0.9, 0); ctx.lineTo(s * 0.6, 0); ctx.lineTo(s * 0.6, s * 0.8); ctx.lineTo(-s * 0.6, s * 0.8);
        ctx.lineTo(-s * 0.6, 0); ctx.lineTo(-s * 0.9, 0); ctx.closePath(); ctx.fill();
        break;
      case 'map':
        for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) ctx.fillRect(-s * 0.75 + i * s * 0.85, -s * 0.75 + j * s * 0.85, s * 0.65, s * 0.65);
        break;
      case 'sound':
        ctx.moveTo(-s * 0.8, -s * 0.3); ctx.lineTo(-s * 0.4, -s * 0.3); ctx.lineTo(0, -s * 0.75); ctx.lineTo(0, s * 0.75); ctx.lineTo(-s * 0.4, s * 0.3); ctx.lineTo(-s * 0.8, s * 0.3); ctx.closePath(); ctx.fill();
        if (!off) { ctx.beginPath(); ctx.arc(s * 0.1, 0, s * 0.45, -0.9, 0.9); ctx.stroke(); ctx.beginPath(); ctx.arc(s * 0.1, 0, s * 0.85, -0.9, 0.9); ctx.stroke(); }
        break;
      case 'music':
        ctx.arc(-s * 0.35, s * 0.5, s * 0.3, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.arc(s * 0.55, s * 0.3, s * 0.3, 0, Math.PI * 2); ctx.fill();
        ctx.fillRect(-s * 0.12, -s * 0.8, s * 0.18, s * 1.3); ctx.fillRect(s * 0.78, -s * 0.95, s * 0.18, s * 1.25);
        ctx.fillRect(-s * 0.12, -s * 0.95, s * 1.08, s * 0.3);
        break;
    }
    if (off) { ctx.strokeStyle = '#ee3b52'; ctx.lineWidth = s * 0.3; ctx.beginPath(); ctx.moveTo(-s, -s); ctx.lineTo(s, s); ctx.stroke(); }
    ctx.restore();
  }
  function drawFx(list) {
    for (const f of list) {
      const a = Math.min(1, f.life / Math.max(0.01, f.max) * 2);
      ctx.globalAlpha = a;
      if (f.kind === 'px') { ctx.fillStyle = f.color; ctx.fillRect(f.x - f.size / 2, f.y - f.size / 2, f.size, f.size); }
      else if (f.kind === 'spr') spr(f.spr, f.x, f.y, f.sc || 2, { center: true });
      else if (f.kind === 'txt') txt(f.text, f.x, f.y, f.size, f.color);
      ctx.globalAlpha = 1;
    }
  }

  // ---------- Zeichnen: Hintergründe ----------
  function drawStars(h, n) {
    for (let i = 0; i < n; i++) {
      const x = (i * 97.3) % W, y = 4 + (i * 53.7) % (h - 6), tw = 0.5 + 0.5 * Math.sin(T * 2 + i * 1.7);
      ctx.fillStyle = 'rgba(255,250,210,' + (0.35 + tw * 0.6) + ')';
      ctx.fillRect(x - 1, y - 1, 2, 2);
      if (i % 5 === 0) { ctx.fillRect(x - 3, y - 0.5, 6, 1); ctx.fillRect(x - 0.5, y - 3, 1, 6); }
    }
  }
  function drawSkyBar(th) {
    const g = ctx.createLinearGradient(0, 0, 0, TOP);
    g.addColorStop(0, th.sky[0]); g.addColorStop(1, th.sky[1]);
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, TOP);
    if (th.stars) {
      drawStars(TOP, 18);
      spr('mond', W * 0.82, TOP / 2, 1.5, { center: true });
      return;
    }
    if (th.water) {
      ctx.strokeStyle = 'rgba(190,240,255,0.5)'; ctx.lineWidth = 2;
      for (let k = 0; k < 2; k++) {
        ctx.beginPath();
        for (let x = 0; x <= W; x += 8) { const y = 6 + k * 9 + Math.sin(x * 0.05 + T * 2 + k) * 2; x ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }
        ctx.stroke();
      }
      return;
    }
    if (th.storm) {
      ctx.fillStyle = th.cloud;
      for (let i = 0; i < 7; i++) { const x = ((i * 90 + T * 4) % (W + 80)) - 40; ctx.beginPath(); ctx.ellipse(x, 8 + (i % 2) * 6, 30, 9, 0, 0, Math.PI * 2); ctx.ellipse(x + 20, 4 + (i % 2) * 6, 20, 9, 0, 0, Math.PI * 2); ctx.fill(); }
      if ((T % 5) < 0.12) { ctx.fillStyle = 'rgba(255,255,230,0.5)'; ctx.fillRect(0, 0, W, TOP); }
      return;
    }
    if (th.cave) {
      ctx.fillStyle = '#0e081c';
      ctx.beginPath(); ctx.moveTo(0, 0);
      for (let x = 0; x <= W; x += 22) { ctx.lineTo(x + 11, 10 + ((x * 13) % 14)); ctx.lineTo(x + 22, 2); }
      ctx.lineTo(W, 0); ctx.closePath(); ctx.fill();
      for (let i = 0; i < 6; i++) { const x = 40 + i * (W / 6), a = 0.4 + 0.4 * Math.sin(T * 2 + i); ctx.fillStyle = 'rgba(143,232,255,' + a + ')'; ctx.beginPath(); ctx.moveTo(x, 4); ctx.lineTo(x + 3, 10); ctx.lineTo(x, 16); ctx.lineTo(x - 3, 10); ctx.closePath(); ctx.fill(); }
      return;
    }
    if (th.volcano) drawVolcano(W - 70, TOP, 0.55);
    if (th.jungle) {
      // Lianen
      for (let i = 0; i < 7; i++) {
        const x = 30 + i * (W / 7) + (i % 2) * 20, len = 14 + (i % 3) * 8;
        ctx.strokeStyle = '#2a7034'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(x, 0); ctx.quadraticCurveTo(x + Math.sin(T + i) * 4, len / 2, x + Math.sin(T * 1.3 + i) * 3, len); ctx.stroke();
        ctx.fillStyle = '#5cc24a'; ctx.beginPath(); ctx.ellipse(x + Math.sin(T * 1.3 + i) * 3 + 3, len, 4, 2, 0.5, 0, Math.PI * 2); ctx.fill();
      }
      return;
    }
    ctx.fillStyle = th.cloud || 'rgba(255,255,255,0.8)';
    for (let i = 0; i < 4; i++) {
      const x = ((i * 170 + T * 6) % (W + 80)) - 40;
      ctx.beginPath(); ctx.ellipse(x, 10 + (i % 2) * 8, 18, 6, 0, 0, Math.PI * 2); ctx.ellipse(x + 12, 7 + (i % 2) * 8, 12, 6, 0, 0, Math.PI * 2); ctx.fill();
    }
  }
  function drawField(lives, th) {
    drawSkyBar(th);
    const nc = cols();
    const gc = th.grass;
    for (let r = 0; r < LANES; r++) {
      for (let c = 0; FX + c * CELL < W; c++) {
        const inside = c < nc;
        ctx.fillStyle = inside ? ((r + c) % 2 ? gc[0] : gc[1]) : ((r + c) % 2 ? gc[2] : gc[3]);
        ctx.fillRect(FX + c * CELL, TOP + r * CELL, CELL, CELL);
        if (inside && (r * 7 + c * 3) % 5 === 0) { ctx.fillStyle = gc[4]; ctx.fillRect(FX + c * CELL + 10, TOP + r * CELL + 26, 2, 4); ctx.fillRect(FX + c * CELL + 13, TOP + r * CELL + 24, 2, 6); }
      }
    }
    // Gemüsebeet
    ctx.fillStyle = '#8a5530'; ctx.fillRect(0, TOP, FX, LANES * CELL);
    ctx.fillStyle = '#74441f';
    for (let y = TOP + 6; y < TOP + LANES * CELL; y += 10) ctx.fillRect(4, y, FX - 8, 3);
    ctx.fillStyle = '#5e3a1a'; ctx.fillRect(FX - 3, TOP, 3, LANES * CELL);
    // Karotten = Leben
    const fh = LANES * CELL;
    for (let i = 0; i < 3; i++) {
      const y = TOP + fh * (i + 0.5) / 3 + 14;
      if (i < lives) spr('carrot', FX / 2, y + Math.sin(T * 2 + i) * 1, 2);
      else { ctx.fillStyle = '#4a2a10'; ctx.beginPath(); ctx.ellipse(FX / 2, y - 4, 7, 3, 0, 0, Math.PI * 2); ctx.fill(); }
    }
    // Zaun
    const fr = FX + nc * CELL;
    ctx.fillStyle = '#f5ead7';
    ctx.fillRect(fr + 2, TOP + 10, 14, 3); ctx.fillRect(fr + 2, TOP + fh - 14, 14, 3);
    for (let y = TOP + 2; y < TOP + fh - 6; y += 13) {
      ctx.fillStyle = '#f5ead7'; ctx.fillRect(fr + 6, y, 6, 10);
      ctx.fillStyle = '#c9b597'; ctx.fillRect(fr + 10, y, 2, 10);
    }
  }
  function drawTrayBg() {
    const y0 = H - TRAY;
    ctx.fillStyle = '#c58b4e'; ctx.fillRect(0, y0, W, TRAY);
    ctx.fillStyle = '#a8713b';
    for (let y = y0 + 12; y < H; y += 13) ctx.fillRect(0, y, W, 2);
    ctx.fillStyle = '#7a4d24'; ctx.fillRect(0, y0, W, 3);
  }
  function drawBackdrop(th, onMap) {
    th = th || THEMES.garden;
    const g = ctx.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, th.back[0]); g.addColorStop(0.6, th.back[1]);
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    const sx = onMap ? W - 100 : W - 40, ss = onMap ? 2 : 3;
    if (th.stars) { drawStars(H * 0.6, 40); spr('mond', sx, onMap ? 34 : 46, ss, { center: true }); }
    else if (th.water) {
      // Lichtstrahlen von der Wasseroberfläche
      ctx.fillStyle = 'rgba(200,240,255,0.08)';
      for (let i = 0; i < 5; i++) { const x = W * (0.1 + i * 0.22) + Math.sin(T * 0.4 + i) * 10; ctx.beginPath(); ctx.moveTo(x - 14, 0); ctx.lineTo(x + 14, 0); ctx.lineTo(x + 50, H * 0.75); ctx.lineTo(x - 10, H * 0.75); ctx.closePath(); ctx.fill(); }
    }
    else if (th.storm) {
      // dunkle Wolken, ab und zu ein Blitz
      const k = Math.floor(T / 5), fl = (T % 5) < 0.25;
      if (fl) { ctx.fillStyle = 'rgba(255,255,230,0.3)'; ctx.fillRect(0, 0, W, H); }
      if (fl) {
        const bx = W * (0.15 + ((k * 0.37) % 0.7));
        ctx.strokeStyle = '#fff7a0'; ctx.lineWidth = 3; ctx.lineJoin = 'round'; ctx.beginPath(); ctx.moveTo(bx, 20);
        for (let i = 1; i <= 6; i++) ctx.lineTo(bx + (i % 2 ? 10 : -8), 20 + i * H * 0.09);
        ctx.stroke();
      }
      ctx.fillStyle = th.cloud;
      for (let i = 0; i < 6; i++) {
        const x = ((i * 130 + T * 5) % (W + 120)) - 60, y = 16 + (i % 3) * 14;
        ctx.beginPath(); ctx.ellipse(x, y, 40, 13, 0, 0, Math.PI * 2); ctx.ellipse(x + 26, y - 7, 26, 12, 0, 0, Math.PI * 2); ctx.ellipse(x - 24, y - 3, 20, 10, 0, 0, Math.PI * 2); ctx.fill();
      }
    }
    else if (th.cave) {
      // Höhlendecke mit Tropfsteinen
      ctx.fillStyle = '#0e081c';
      ctx.beginPath(); ctx.moveTo(0, 0);
      for (let x = 0; x <= W; x += 30) { ctx.lineTo(x + 15, 24 + ((x * 7) % 30)); ctx.lineTo(x + 30, 6); }
      ctx.lineTo(W, 0); ctx.closePath(); ctx.fill();
    }
    else {
      if (th.volcano) drawVolcano(W * 0.72, H * 0.6, 1.6); else if (onMap !== 'menu') spr('sun', sx, onMap ? 44 : 50, ss);
      ctx.fillStyle = th.cloud || 'rgba(255,255,255,0.85)';
      for (let i = 0; i < 5; i++) {
        const x = ((i * 150 + T * 8) % (W + 100)) - 50, y = 20 + (i % 3) * 18;
        ctx.beginPath(); ctx.ellipse(x, y, 24, 8, 0, 0, Math.PI * 2); ctx.ellipse(x + 16, y - 4, 16, 8, 0, 0, Math.PI * 2); ctx.fill();
      }
    }
    if (th.sea) {
      ctx.fillStyle = '#3fb6e0'; ctx.fillRect(0, H * 0.5, W, H * 0.24);
      ctx.fillStyle = 'rgba(255,255,255,0.7)';
      for (let i = 0; i < 9; i++) { const x = ((i * 83 + T * 12) % (W + 40)) - 20; ctx.fillRect(x, H * 0.54 + (i % 3) * 8, 14, 2); }
    }
    const hl = th.hills;
    ctx.fillStyle = hl[0]; ctx.beginPath(); ctx.ellipse(W * 0.25, H * 0.72, W * 0.45, H * 0.25, 0, Math.PI, 0); ctx.fill();
    ctx.fillStyle = hl[1]; ctx.beginPath(); ctx.ellipse(W * 0.8, H * 0.75, W * 0.4, H * 0.22, 0, Math.PI, 0); ctx.fill();
    ctx.fillStyle = hl[2]; ctx.fillRect(0, H * 0.72, W, H * 0.28);
    drawAmbient(th, 0, onMap ? H * 0.1 : H * 0.45, onMap ? H * 0.85 : H * 0.5, 9);
    if (th.water) {
      // Seegras
      for (let i = 0; i < 8; i++) {
        const x = (i * 71 + 20) % W, h = 26 + (i % 3) * 12;
        ctx.strokeStyle = i % 2 ? '#2e9a6a' : '#3fb07a'; ctx.lineWidth = 4; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(x, H);
        for (let k = 1; k <= 4; k++) ctx.lineTo(x + Math.sin(T * 1.5 + i + k) * 4, H * 0.72 + 10 - h * k / 4 + 20);
        ctx.stroke();
      }
    }
    if (th.jungle) {
      // Palmen mit Ananas
      for (let i = 0; i < 4; i++) {
        const x = W * (0.08 + i * 0.3), by = H * 0.74, h = H * (0.42 + (i % 2) * 0.1), lean = i % 2 ? 14 : -10;
        ctx.strokeStyle = '#1d1a2f'; ctx.lineWidth = 9; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(x, by); ctx.quadraticCurveTo(x + lean * 0.3, by - h / 2, x + lean, by - h); ctx.stroke();
        ctx.strokeStyle = '#a8713b'; ctx.lineWidth = 6; ctx.stroke();
        for (let k = 0; k < 6; k++) {
          const a = -Math.PI / 2 + (k - 2.5) * 0.55 + Math.sin(T + i + k) * 0.05, len = 34;
          const tx = x + lean, ty = by - h;
          ctx.fillStyle = k % 2 ? '#3fa848' : '#2f8a3c'; ctx.beginPath();
          ctx.moveTo(tx, ty); ctx.quadraticCurveTo(tx + Math.cos(a - 0.3) * len * 0.6, ty + Math.sin(a - 0.3) * len * 0.6 - 6, tx + Math.cos(a) * len, ty + Math.sin(a) * len + 12);
          ctx.quadraticCurveTo(tx + Math.cos(a + 0.3) * len * 0.5, ty + Math.sin(a + 0.3) * len * 0.5, tx, ty); ctx.fill();
        }
        spr('ananas', x + 16, by + 4, 1.6);
      }
    }
    if (th.giant) {
      // Riesen-Blumen und Pilze
      for (let i = 0; i < 4; i++) {
        const x = W * (0.1 + i * 0.27), by = H * 0.74, h = H * (0.32 + (i % 2) * 0.14), c = ['#ff5f8f', '#ffd93b', '#a056dc', '#ff9a1f'][i];
        ctx.strokeStyle = '#1d1a2f'; ctx.lineWidth = 7; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(x, by); ctx.quadraticCurveTo(x + 8, by - h / 2, x, by - h); ctx.stroke();
        ctx.strokeStyle = '#3f9a36'; ctx.lineWidth = 4.5; ctx.stroke();
        ctx.fillStyle = '#4fb24c'; ctx.beginPath(); ctx.ellipse(x + 12, by - h * 0.35, 12, 4, -0.4, 0, Math.PI * 2); ctx.fill();
        const r = 15 + (i % 2) * 4, s = 1 + Math.sin(T * 1.2 + i) * 0.04;
        for (let k = 0; k < 7; k++) { const a = k * Math.PI * 2 / 7 + T * 0.2; ctx.fillStyle = c; ctx.beginPath(); ctx.ellipse(x + Math.cos(a) * r * 0.8 * s, by - h + Math.sin(a) * r * 0.8 * s, r * 0.55, r * 0.32, a, 0, Math.PI * 2); ctx.fill(); }
        ctx.fillStyle = '#fff3a0'; ctx.beginPath(); ctx.arc(x, by - h, r * 0.45, 0, Math.PI * 2); ctx.fill();
      }
      for (let i = 0; i < 3; i++) {
        const x = W * (0.24 + i * 0.3), by = H * 0.76;
        ctx.fillStyle = '#fff6dc'; ctx.fillRect(x - 4, by - 14, 8, 14);
        ctx.fillStyle = '#ee3b52'; ctx.beginPath(); ctx.ellipse(x, by - 14, 14, 9, 0, Math.PI, 0); ctx.fill();
        ctx.fillStyle = '#ffffff'; [[-6, -18], [3, -20], [8, -16]].forEach(([dx, dy]) => { ctx.beginPath(); ctx.arc(x + dx, by + dy, 2, 0, Math.PI * 2); ctx.fill(); });
      }
    }
    if (th.candy) {
      // Zuckerstangen und Lollis auf den Hügeln
      for (let i = 0; i < 4; i++) spr('zuckerstange', W * (0.07 + i * 0.29), H * 0.78, 4 + (i % 2), { flip: i % 2 === 1 });
      for (let i = 0; i < 3; i++) drawLolli(W * (0.22 + i * 0.29), H * 0.76, 12 + (i % 2) * 4, ['#ff8fbd', '#a3e86a', '#66dcf2'][i]);
    }
    if (th.cave) {
      for (let i = 0; i < 5; i++) {
        const x = W * (0.08 + i * 0.22), y = H * 0.78, a = 0.35 + 0.25 * Math.sin(T * 1.5 + i);
        const g = ctx.createRadialGradient(x, y - 10, 2, x, y - 10, 30); g.addColorStop(0, 'rgba(143,232,255,' + a + ')'); g.addColorStop(1, 'rgba(143,232,255,0)');
        ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y - 10, 30, 0, Math.PI * 2); ctx.fill();
        spr('kristallstein', x, y, 2.4 + (i % 2) * 0.6);
      }
    }
    ctx.fillStyle = hl[3];
    for (let x = 0; x < W; x += 16) ctx.fillRect(x + ((x / 16) % 2) * 6, H * 0.72 + 6 + ((x / 16) % 3) * 10, 3, 5);
  }
  function drawLolli(x, by, r, c) {
    ctx.strokeStyle = '#1d1a2f'; ctx.lineWidth = 5; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(x, by); ctx.lineTo(x, by - r * 2.6); ctx.stroke();
    ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 3; ctx.stroke();
    const cy = by - r * 2.6 - r * 0.8;
    ctx.fillStyle = c; ctx.beginPath(); ctx.arc(x, cy, r, 0, Math.PI * 2); ctx.fill();
    ctx.lineWidth = 2; ctx.strokeStyle = '#1d1a2f'; ctx.stroke();
    ctx.strokeStyle = 'rgba(255,255,255,0.9)'; ctx.lineWidth = 2.2; ctx.beginPath();
    for (let a = 0; a < Math.PI * 5; a += 0.2) { const rr = a / (Math.PI * 5) * r * 0.85, px = x + Math.cos(a) * rr, py = cy + Math.sin(a) * rr; a ? ctx.lineTo(px, py) : ctx.moveTo(px, py); }
    ctx.stroke();
    return cy;
  }
  function drawAmbient(th, x0, y0, h, n) {
    if (th.ambient === 'fireflies') drawFireflies(x0, y0, h, n);
    else if (th.ambient === 'petals') {
      for (let i = 0; i < n; i++) {
        const x = x0 + ((i * 79.3 + Math.sin(T * 0.8 + i) * 16) % (W - x0 + 10) + W) % (W - x0 + 10);
        const y = y0 + ((T * (9 + (i % 3) * 4) + i * 51.7) % h);
        ctx.save(); ctx.translate(x, y); ctx.rotate(Math.sin(T * 2 + i) * 0.9);
        ctx.fillStyle = i % 3 ? '#ffb3cb' : '#ffffff'; ctx.beginPath(); ctx.ellipse(0, 0, 3, 1.8, 0, 0, Math.PI * 2); ctx.fill();
        ctx.restore();
      }
    }
    else if (th.ambient === 'rain') {
      ctx.strokeStyle = 'rgba(200,220,255,0.55)'; ctx.lineWidth = 1.2;
      ctx.beginPath();
      for (let i = 0; i < n * 5; i++) {
        const x = x0 + ((i * 37.7 + T * 30) % (W - x0)), y = y0 + ((T * (170 + (i % 4) * 25) + i * 53.1) % h);
        ctx.moveTo(x, y); ctx.lineTo(x - 2.5, y + 8);
      }
      ctx.stroke();
    }
    else if (th.ambient === 'sprinkles') {
      const cs = ['#ee3b52', '#ffd93b', '#66dcf2', '#a3e86a', '#a056dc', '#ffffff'];
      for (let i = 0; i < n * 2; i++) {
        const x = x0 + ((i * 61.3 + Math.sin(T + i) * 8) % (W - x0 + 10) + W) % (W - x0 + 10);
        const y = y0 + ((T * (12 + (i % 4) * 4) + i * 43.9) % h);
        ctx.save(); ctx.translate(x, y); ctx.rotate(T * 2 + i);
        ctx.fillStyle = cs[i % cs.length]; ctx.fillRect(-2.5, -0.8, 5, 1.6);
        ctx.restore();
      }
    }
    else if (th.ambient === 'sparkles') {
      for (let i = 0; i < n * 2; i++) {
        const x = x0 + ((i * 71.9) % (W - x0)), y = y0 + ((i * 47.3) % h), a = Math.max(0, Math.sin(T * 1.8 + i * 1.7));
        if (a < 0.05) continue;
        const s = 1.5 + a * 2.5;
        ctx.fillStyle = 'rgba(200,240,255,' + a + ')';
        ctx.beginPath(); ctx.moveTo(x, y - s); ctx.lineTo(x + s * 0.3, y - s * 0.3); ctx.lineTo(x + s, y); ctx.lineTo(x + s * 0.3, y + s * 0.3); ctx.lineTo(x, y + s); ctx.lineTo(x - s * 0.3, y + s * 0.3); ctx.lineTo(x - s, y); ctx.lineTo(x - s * 0.3, y - s * 0.3); ctx.closePath(); ctx.fill();
      }
    }
    else if (th.ambient === 'leaves') {
      for (let i = 0; i < n; i++) {
        const x = x0 + ((i * 83.1 + Math.sin(T * 0.9 + i) * 18) % (W - x0 + 10) + W) % (W - x0 + 10);
        const y = y0 + ((T * (10 + (i % 3) * 4) + i * 47.3) % h);
        ctx.save(); ctx.translate(x, y); ctx.rotate(Math.sin(T * 2 + i) * 0.8);
        ctx.fillStyle = i % 2 ? '#6fd05a' : '#3fa848'; ctx.beginPath(); ctx.ellipse(0, 0, 4, 1.8, 0, 0, Math.PI * 2); ctx.fill();
        ctx.restore();
      }
    }
    else if (th.ambient === 'embers') {
      for (let i = 0; i < n * 2; i++) {
        const x = x0 + ((i * 59.3) % (W - x0)) + Math.sin(T * 1.6 + i) * 6;
        const y = y0 + h - ((T * (12 + (i % 4) * 4) + i * 31.7) % h);
        ctx.fillStyle = i % 3 ? 'rgba(255,150,40,0.85)' : 'rgba(255,225,90,0.9)';
        ctx.beginPath(); ctx.arc(x, y, 1 + (i % 3) * 0.5, 0, Math.PI * 2); ctx.fill();
      }
    }
    else if (th.ambient === 'bubbles') {
      ctx.strokeStyle = 'rgba(210,245,255,0.7)'; ctx.lineWidth = 1.2;
      for (let i = 0; i < n * 2; i++) {
        const x = x0 + ((i * 67.3) % (W - x0)) + Math.sin(T * 2 + i) * 4;
        const y = y0 + h - ((T * (16 + (i % 4) * 5) + i * 37.1) % h);
        ctx.beginPath(); ctx.arc(x, y, 1.6 + (i % 3), 0, Math.PI * 2); ctx.stroke();
      }
    }
    else if (th.ambient === 'snow') {
      ctx.fillStyle = 'rgba(255,255,255,0.9)';
      const m = n * 4;
      for (let i = 0; i < m; i++) {
        const x = x0 + ((i * 61.7 + Math.sin(T * 0.8 + i) * 10) % (W - x0 + 10) + W) % (W - x0 + 10);
        const y = y0 + ((T * (14 + (i % 5) * 3) + i * 41.3) % h);
        ctx.beginPath(); ctx.arc(x, y, 1.2 + (i % 3) * 0.6, 0, Math.PI * 2); ctx.fill();
      }
    }
  }

  function drawFireflies(x0, y0, h, n) {
    for (let i = 0; i < n; i++) {
      const x = x0 + (0.5 + 0.5 * Math.sin(T * 0.23 + i * 2.1) * Math.cos(T * 0.11 + i)) * (W - x0);
      const y = y0 + (0.5 + 0.5 * Math.sin(T * 0.37 + i * 1.3)) * h;
      const a = 0.35 + 0.65 * Math.max(0, Math.sin(T * 2.2 + i * 1.9));
      const g = ctx.createRadialGradient(x, y, 0, x, y, 9);
      g.addColorStop(0, 'rgba(240,255,140,' + a + ')'); g.addColorStop(1, 'rgba(240,255,140,0)');
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, 9, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,220,' + a + ')'; ctx.beginPath(); ctx.arc(x, y, 1.6, 0, Math.PI * 2); ctx.fill();
    }
  }

  // ---------- Zeichnen: Spiel ----------
  function drawPlant(p) {
    const x = cellX(p.col), yb = rowBottom(p.row) - 2;
    let name = p.type, o = { flash: p.flash > 0 ? (Math.sin(T * 30) > 0 ? 0.6 : 0) : 0 };
    o.sy = 1 + Math.sin(T * 3 + p.col + p.row) * 0.03;
    const age = G.time - p.born;
    if (age < 0.25) { o.sy = age / 0.25; o.sx = age / 0.25; }
    if (p.type === 'schnapp' && p.anim > 0) name = 'schnapp2';
    if (p.type === 'doppel' && p.anim > 0) name = 'doppel2';
    if (p.type === 'kokoskanone' && p.anim > 0) { name = 'kokoskanone2'; o.sx = 0.92; }
    if (p.type === 'seestern' && p.anim > 0) name = 'seestern2';
    if (p.type === 'spritzlilie' && p.anim > 0) name = 'spritzlilie2';
    if (p.type === 'superblume' && p.anim > 0) name = 'superblume2';
    if (p.type === 'ananaswerfer' && p.anim > 0) name = 'ananaswerfer2';
    if ((p.type === 'ranke' || p.type === 'blitzblume' || p.type === 'zuckerwerfer' || p.type === 'zaubertulpe') && p.anim > 0) name = p.type + '2';
    if (p.type === 'laterne' || (p.type === 'blitzblume' && p.anim > 0)) {
      const g = ctx.createRadialGradient(x, yb - 24, 2, x, yb - 24, 20);
      g.addColorStop(0, 'rgba(255,240,150,' + (0.55 + Math.sin(T * 3 + p.col) * 0.12) + ')'); g.addColorStop(1, 'rgba(255,240,150,0)');
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, yb - 24, 20, 0, Math.PI * 2); ctx.fill();
    }
    if (G.bloom > 0) {
      const g = ctx.createRadialGradient(x, yb - 16, 2, x, yb - 16, 22);
      g.addColorStop(0, 'rgba(255,190,220,' + (0.45 + Math.sin(T * 6 + p.col) * 0.15) + ')'); g.addColorStop(1, 'rgba(255,190,220,0)');
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, yb - 16, 22, 0, Math.PI * 2); ctx.fill();
    }
    if ((p.type === 'wasserbombe' || p.type === 'wasserpilz')) { const f = 1 - Math.max(0, p.t) / PLANTS[p.type].fuse; o.sx = o.sy = 1 + f * 0.25 + Math.sin(T * 25) * 0.04 * f; }
    if (p.type === 'kirsche' || p.type === 'atompilz') {
      const f = 1 - Math.max(0, p.t) / PLANTS[p.type].fuse;
      o.sx = o.sy = 1 + f * (p.type === 'atompilz' ? 0.35 : 0.25) + Math.sin(T * 25) * 0.04 * f;
      o.flash = Math.sin(T * (10 + f * 30)) > 0.3 ? 0.4 + f * 0.4 : 0;
    }
    if (p.type === 'blubber' && p.anim > 0) name = 'blubber2';
    if (p.type === 'mampfi') {
      if (p.state === 'chew') { name = 'mampfi2'; o.sy = 1 + Math.sin(T * 10) * 0.06; o.sx = 1 - Math.sin(T * 10) * 0.04; }
      if (p.anim > 0) o.sx = 1.15;
    }
    if (PLANTS[p.type].role === 'sun' && (p.t < 1 || p.anim > 0)) { o.sx = o.sy = 1 + Math.abs(Math.sin(T * 12)) * 0.08; }
    ctx.fillStyle = 'rgba(0,0,0,0.15)'; ctx.beginPath(); ctx.ellipse(x, yb - 1, 13, 3.5, 0, 0, Math.PI * 2); ctx.fill();
    spr(name, x, yb, 2, o);
    if (p.frozenT > 0) spr('eisblock', x, yb + 2, 2.05, { alpha: Math.min(1, p.frozenT * 2) });
    if (p.stunT > 0) {
      for (let i = 0; i < 3; i++) { const a = T * 5 + i * 2.1; spr('star', x + Math.cos(a) * 12, yb - 38 + Math.sin(a) * 4, 0.7, { center: true }); }
    }
    if (p.inkT > 0) {
      ctx.globalAlpha = Math.min(0.85, p.inkT * 1.5); ctx.fillStyle = p.inkC || '#2a2440';
      [[-6, -26, 7], [5, -30, 6], [2, -18, 8], [-8, -14, 5], [9, -16, 5]].forEach(([dx, dy, r]) => { ctx.beginPath(); ctx.arc(x + dx, yb + dy, r, 0, Math.PI * 2); ctx.fill(); });
      ctx.globalAlpha = 1;
      txt('?', x + 10, yb - 40, 12, '#fff');
    }
    if (p.type === 'mampfi' && p.state === 'chew' && Math.floor(T * 2) % 2 === 0) txt('mampf', x + 4, yb - 42, 9, '#fff');
  }

  function drawAnimal(a) {
    const d = ANIMALS[a.type];
    if (a.state === 'gulp') return;
    const ground = rowBottom(a.row) - 3 + (a.ly || 0);
    if (a.state === 'under') {
      spr('mound', a.x, ground + 2, 2, { sx: 1 + Math.sin(a.t * 12) * 0.06 });
      return;
    }
    const yb = ground + a.y;
    const o = { flip: a.flip, flash: a.flash };
    let name = a.type;
    if (a.state === 'walk') o.rot = Math.sin(a.t * 6) * 0.06;
    if (a.state === 'eat') o.rot = Math.sin(a.t * 14) * 0.1;
    if (a.type === 'raupe' && a.state === 'walk') o.sx = 1 + Math.sin(a.t * 8) * 0.08;
    if (a.state === 'butterfly') { name = 'schmetterling'; o.sx = 0.3 + Math.abs(Math.sin(a.t * 12)) * 0.7; }
    if (a.state === 'fly') { o.rot = a.rot; o.center = true; o.dy = -20; }
    if (a.state === 'flee') o.rot = -0.15;
    if (d.slide && !a.slid && a.state === 'walk') { name = 'pinguin2'; o.rot = 0; }
    if (a.type === 'robbe' && !a.shield) name = 'robbe2';
    if (d.fly && a.type === 'moewe') { name = a.landed || a.state !== 'walk' ? 'moewe2' : 'moewe'; if (name === 'moewe') o.rot = 0; }
    if (a.pushT > 0 && a.state === 'walk') o.rot = 0.3;
    if (d.puff && a.puffed) name = 'kugelfisch2';
    if (d.swim && a.state === 'walk') o.rot = Math.sin(a.t * 4) * 0.08;
    if (a.hidden) o.alpha = 0.22;
    if (d.glow && a.state !== 'gulp') {
      const gx = a.x, gy = yb - 16, g = ctx.createRadialGradient(gx, gy, 2, gx, gy, 30);
      g.addColorStop(0, 'rgba(180,255,240,0.45)'); g.addColorStop(1, 'rgba(180,255,240,0)');
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(gx, gy, 30, 0, Math.PI * 2); ctx.fill();
    }
    if (a.frozenT > 0) o.rot = 0;
    if (a.jt > 0 && a.state === 'walk') o.rot = -0.35;
    if (a.bt > 0 && a.state === 'walk') o.rot = 0.25;
    if (a.rolled && (a.state === 'walk' || a.state === 'eat')) { name = 'igelball'; o.rot = a.state === 'walk' ? -a.t * 9 : 0; o.center = true; o.dy = -16; }
    if (a.tiny) { o.sx = (o.sx || 1) * 0.65; o.sy = (o.sy || 1) * 0.65; }
    if (a.vineT > 0 && (a.state === 'walk' || a.state === 'eat')) o.rot = 0;
    // wütender Endgegner glüht rötlich
    if (a.rage && targetable(a)) {
      const pr = 34 + Math.sin(T * 10) * 4;
      const g = ctx.createRadialGradient(a.x, yb - 26, 6, a.x, yb - 26, pr);
      g.addColorStop(0, 'rgba(255,90,60,0.35)'); g.addColorStop(1, 'rgba(255,90,60,0)');
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(a.x, yb - 26, pr, 0, Math.PI * 2); ctx.fill();
    }
    // Möhren-Dieb leuchtet: antippen!
    const catchable = canRescue(a);
    if (catchable) {
      const pr = 20 + Math.sin(T * 8) * 3;
      const g = ctx.createRadialGradient(a.x, yb - 14, 4, a.x, yb - 14, pr + 6);
      g.addColorStop(0, 'rgba(255,240,150,0.55)'); g.addColorStop(1, 'rgba(255,240,150,0)');
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(a.x, yb - 14, pr + 6, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,0.9)'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.arc(a.x, yb - 14, pr, 0, Math.PI * 2); ctx.stroke();
    }
    if (a.state === 'walk' || a.state === 'eat' || a.state === 'leave' || a.state === 'thief' || a.state === 'flee') {
      ctx.fillStyle = 'rgba(0,0,0,0.18)'; ctx.beginPath(); ctx.ellipse(a.x, ground, d.boss ? 26 : 13, 3.5, 0, 0, Math.PI * 2); ctx.fill();
    }
    spr(name, a.x, yb + (o.dy || 0), 2, o);
    if (a.vineT > 0 && (a.state === 'walk' || a.state === 'eat')) {
      // Ranken wickeln das Tier ein
      ctx.lineCap = 'round';
      for (const [w, c] of [[4, '#1d1a2f'], [2.2, '#5cc24a']]) {
        ctx.strokeStyle = c; ctx.lineWidth = w;
        for (let k = 0; k < 3; k++) { ctx.beginPath(); ctx.ellipse(a.x, yb - 5 - k * 7, d.boss ? 22 : 12, 3.5, 0.15 * (k - 1), 0.2, Math.PI * 2 - 0.4); ctx.stroke(); }
      }
      ctx.fillStyle = '#7ed957'; [[-8, -8], [9, -15], [-5, -20]].forEach(([dx, dy]) => { ctx.beginPath(); ctx.ellipse(a.x + dx, yb + dy, 3, 1.6, 0.5, 0, Math.PI * 2); ctx.fill(); });
    }
    if (a.zapped && a.state === 'flee') {
      ctx.strokeStyle = '#ffe36b'; ctx.lineWidth = 1.6; ctx.beginPath();
      for (let k = 0; k < 3; k++) { const sx = a.x - 8 + k * 8, sy = yb - 34 - (k % 2) * 3; ctx.moveTo(sx, sy); ctx.lineTo(sx + 2, sy - 4); ctx.lineTo(sx - 1, sy - 6); ctx.lineTo(sx + 1, sy - 10); }
      ctx.stroke();
    }
    if (a.state === 'float' || a.slowT > 0) spr('bigbubble', a.x, yb + 7, d.boss ? 2.6 : 1.7, { alpha: 0.9, sx: 1 + Math.sin(a.t * 5) * 0.05 });
    if (a.carrot) {
      spr('carrot', a.x - 8, yb - 14, 1.3, { rot: -0.6 });
      if (catchable && (save.rescues || 0) < 3) { const b = Math.abs(Math.sin(T * 4)) * 6; spr('hand', a.x + 4, yb + 26 + b, 1.8); }
    }
    if (a.frozenT > 0 && (a.state === 'walk' || a.state === 'eat')) spr('eisblock', a.x, yb + 2, d.boss ? 3 : 2, { alpha: Math.min(0.9, a.frozenT * 2) });
    if (a.state === 'flee') { txt('!', a.x + 4, yb - (d.boss ? 70 : 44), 16, '#ffd93b'); ctx.fillStyle = '#9fe8ff'; ctx.beginPath(); ctx.ellipse(a.x + 14, yb - 30, 2, 3, 0, 0, Math.PI * 2); ctx.fill(); }
    if (d.boss && targetable(a)) {
      rrect(a.x - 24, yb - 72, 48, 6, 3, '#1d1a2f');
      rrect(a.x - 23, yb - 71, 46 * Math.max(0, a.hp / a.max), 4, 2, '#ffd93b');
    }
  }

  function drawShots() {
    for (const s of G.shots) {
      const y = rowY(s.row) - 6;
      if (s.kind === 'berry') spr('berry', s.x, y, 2, { center: true });
      else if (s.kind === 'snow') spr('schneeflocke', s.x, y, 1.7, { center: true, rot: T * 5 });
      else if (s.kind === 'coconut') spr('kokosnuss', s.x, y, 2.3, { center: true, rot: T * 8 });
      else if (s.kind === 'water') spr('tropfen', s.x, y, 2.2, { center: true });
      else if (s.kind === 'beam') spr('strahl', s.x, y, 2, { center: true });
      else if (s.kind === 'ananas') spr('ananas', s.x, y, 1.8, { center: true, rot: T * 8 });
      else if (s.kind === 'star') spr('seesternwurf', s.x, y, 2, { center: true, rot: T * 10 });
      else if (s.kind === 'vine') spr('samen', s.x, y, 2, { center: true, rot: T * 6 });
      else if (s.kind === 'zap') spr('blitz', s.x, y, 1.8, { center: true, rot: Math.sin(T * 30) * 0.3 });
      else if (s.kind === 'cane') spr('zuckerstange', s.x, y, 1.6, { center: true, rot: T * 12 });
      else if (s.kind === 'magic') spr('star', s.x, y, 1, { center: true, rot: T * 8 });
      else spr('bubble', s.x, y + Math.sin(T * 8 + s.x) * 2, 1.6, { center: true });
    }
  }
  function drawSuns() {
    for (const s of G.suns) {
      const blink = s.state === 'rest' && s.life < 3 && Math.floor(T * 6) % 2 === 0;
      if (blink) continue;
      if (G.L.theme.coin) spr(G.L.theme.coin, s.x, s.y, 2.6, { center: true }); else spr('sun', s.x, s.y, 1.7, { center: true, rot: T * 0.8 });
    }
  }

  function drawHud() {
    rrect(4, 4, 78, 26, 13, '#fff6cf', '#1d1a2f', 2);
    if (G.L.theme.coin) spr(G.L.theme.coin, 18, 17, 1.9, { center: true }); else spr('sun', 18, 17, 1.25, { center: true });
    txt(String(G.sun), 56, 17.5, 15, '#7a4a00', 'center', null);
    // Fortschritt
    const bw = Math.min(140, W * 0.28), bx = W / 2 - bw / 2;
    rrect(bx, 11, bw, 12, 6, '#2f6b22', '#1d1a2f', 2);
    const f = G.spawn.length ? G.si / G.spawn.length : 0;
    if (f > 0) rrect(bx + 2, 13, Math.max(8, (bw - 4) * f), 8, 4, '#ffd93b');
    spr('flag', bx + bw + 6, 26, 1.6);
    spr(G.L.boss || (G.volc ? 'vulkan' : G.L.theme.hud), bx - 12, 28, G.L.boss || G.volc ? 0.6 : 1);
    if (G.volc) {
      // Was fehlt noch zum Löschen?
      [['wasserbombe', G.volc.bomb], ['wasserpilz', G.volc.pilz]].forEach(([n, ok], i) => {
        const ix = bx + bw + 30 + i * 30;
        rrect(ix - 13, 4, 26, 26, 8, ok ? '#a3e86a' : 'rgba(255,255,255,0.7)', '#1d1a2f', 2);
        spr(n, ix, 28, ok ? 1.1 : 1.1 + Math.sin(T * 5) * 0.12, { alpha: ok ? 1 : 0.75 });
        if (ok) txt('✓', ix + 9, 24, 12, '#2a8a30', 'center', '#fff', 3);
      });
    }
    txt('Level ' + (G.level + 1) + ' · ' + G.df.name, bx + bw / 2, 17, 9, '#fff', 'center', '#1d1a2f', 2.5);
    roundBtn(W - 22, 17, 13, '#ffd93b', 'pause', () => { G.paused = true; });
  }

  // Kartenbreite so, dass alle Pflanzen + Schaufel in die Leiste passen
  function cardW() { const n = G.L.plants.length; return Math.max(30, Math.min(42, (W - 20 - 4 * n) / (n + 1))); }
  function drawTray() {
    drawTrayBg();
    const y0 = H - TRAY, cw = cardW(), k = cw / 42;
    let x = 6;
    const list = G.L.plants.concat(['shovel']);
    for (const t of list) {
      if (t === 'shovel') x += 8;
      const isPlant = t !== 'shovel';
      const sel = G.sel === t;
      const sh = G.shake[t] > 0 ? Math.sin(T * 60) * 3 : 0;
      const cy = y0 + 5 - (sel ? 3 : 0), cx = x + sh;
      rrect(cx, cy, cw, 43, 6, sel ? '#fff7b0' : '#f3e0b5', sel ? '#ff9a1f' : '#1d1a2f', sel ? 3 : 2);
      if (isPlant) {
        const d = PLANTS[t];
        spr(t, cx + cw / 2, cy + 31, 1.45 * Math.max(0.85, k));
        if (G.L.theme.coin) spr(G.L.theme.coin, cx + 9 * k, cy + 37, 0.95 * k, { center: true }); else spr('sun', cx + 9 * k, cy + 37, 0.6 * k, { center: true });
        txt(String(d.cost), cx + cw / 2 + 5 * k, cy + 37, 10 * Math.max(0.85, k), '#5a3a00', 'center', null);
        const cd = G.cd[t] > 0 ? G.cd[t] / d.cd : 0;
        if (G.sun < d.cost) rrect(cx + 1, cy + 1, cw - 2, 41, 5, 'rgba(40,30,20,0.45)');
        if (cd > 0) { ctx.fillStyle = 'rgba(40,30,20,0.45)'; ctx.fillRect(cx + 1, cy + 1, cw - 2, 41 * cd); }
      } else {
        spr('shovel', cx + cw / 2, cy + 36, 1.7 * k);
      }
      button(cx, cy, cw, 46, () => selectCard(t));
      x += cw + 4;
    }
  }

  // Vulkan (x = Mitte, by = Fuß, s = Größe); spuckt Lava, solange Glut-Steine fliegen
  function drawVolcano(x, by, s) {
    const h = 30 * s, w = 34 * s, top = by - h;
    const busy = screen === 'play' && G && G.rocks && G.rocks.some((k) => !k.landed);
    const glow = ctx.createRadialGradient(x, top, 2, x, top, 22 * s * (busy ? 1.6 : 1));
    glow.addColorStop(0, 'rgba(255,170,60,0.7)'); glow.addColorStop(1, 'rgba(255,120,40,0)');
    ctx.fillStyle = glow; ctx.beginPath(); ctx.arc(x, top, 22 * s * (busy ? 1.6 : 1), 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#3a2228'; ctx.strokeStyle = '#1d1a2f'; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.moveTo(x - w, by); ctx.lineTo(x - 7 * s, top); ctx.lineTo(x + 7 * s, top); ctx.lineTo(x + w, by); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#ff7a1f';
    ctx.beginPath(); ctx.moveTo(x - 6 * s, top); ctx.quadraticCurveTo(x - 4 * s, top + h * 0.4, x - 9 * s, top + h * 0.7); ctx.lineTo(x - 5 * s, top + h * 0.72); ctx.quadraticCurveTo(x - 1 * s, top + h * 0.35, x + 2 * s, top); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#ffd93b'; ctx.beginPath(); ctx.ellipse(x, top, 7 * s, 2 * s, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = 'rgba(140,120,130,0.75)';
    for (let i = 0; i < 3; i++) { const k = (T * 0.35 + i / 3) % 1; ctx.beginPath(); ctx.arc(x + Math.sin(k * 6 + i) * 4 * s + k * 10 * s, top - k * 24 * s, (3 + k * 5) * s * 0.6, 0, Math.PI * 2); ctx.fill(); }
    if (busy) for (let i = 0; i < 6; i++) { const k = (T * 2 + i / 6) % 1; ctx.fillStyle = i % 2 ? '#ffd93b' : '#ff6a1f'; ctx.beginPath(); ctx.arc(x + (i - 2.5) * 4 * s * k, top - Math.sin(k * Math.PI) * 18 * s, 1.6 * s, 0, Math.PI * 2); ctx.fill(); }
  }
  function drawRocks() {
    for (const k of G.rocks) {
      if (k.t < 0) continue;
      const x1 = cellX(k.c), y1 = rowY(k.r) + 6;
      if (k.kind) {
        // Unkraut / Kristall wachsen aus dem Boden
        const f = k.landed ? 1 : Math.min(1, k.t / k.dur), name = k.kind === 'unkraut' ? 'unkraut' : 'kristallstein';
        if (k.landed && k.life < 2 && Math.floor(T * 6) % 2 === 0) continue;
        if (k.kind === 'kristall') {
          const g = ctx.createRadialGradient(x1, y1 - 4, 2, x1, y1 - 4, 20);
          g.addColorStop(0, 'rgba(143,232,255,' + (0.4 + Math.sin(T * 5) * 0.15) * f + ')'); g.addColorStop(1, 'rgba(143,232,255,0)');
          ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x1, y1 - 4, 20, 0, Math.PI * 2); ctx.fill();
        }
        spr(name, x1, rowBottom(k.r) - 2, 2.2, { sy: f, sx: 0.5 + f * 0.5 });
        continue;
      }
      if (!k.landed) {
        const f = k.t / k.dur, x0 = W - 70, y0 = TOP - 16;
        const x = x0 + (x1 - x0) * f, y = y0 + (y1 - y0) * f - Math.sin(f * Math.PI) * 70;
        spr('glutstein', x, y, 1.6, { center: true, rot: T * 6 });
        continue;
      }
      if (k.life < 2 && Math.floor(T * 6) % 2 === 0) continue;
      const g = ctx.createRadialGradient(x1, y1, 2, x1, y1, 20);
      g.addColorStop(0, 'rgba(255,170,60,' + (0.45 + Math.sin(T * 5) * 0.15) + ')'); g.addColorStop(1, 'rgba(255,120,40,0)');
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x1, y1, 20, 0, Math.PI * 2); ctx.fill();
      spr('glutstein', x1, y1, 2, { center: true });
    }
  }
  function drawDrops() {
    const ds = G.L.theme.candyRain ? 'zuckerstange' : 'ananas';
    for (const k of G.drops) {
      if (k.t < 0) continue;
      const yb = rowY(k.row) + 8;
      if (!k.landed) { const f = k.t / k.dur; spr(ds, k.x, TOP - 10 + (yb - TOP + 10) * f * f, 2, { center: true, rot: T * 5 }); continue; }
      if (k.life < 2 && Math.floor(T * 6) % 2 === 0) continue;
      spr(ds, k.x, yb - Math.abs(Math.sin(T * 3 + k.x)) * 2, 2, { center: true });
    }
    if (G.volc) {
      const vp = volcPos();
      for (const j of G.volc.jets) {
        const f = Math.min(1, j.t / j.dur), x = j.x0 + (vp.x - 10 - j.x0) * f, y = j.y0 + (vp.top - j.y0) * f - Math.sin(Math.PI * f) * 90;
        spr(j.big ? 'wasserpilz' : 'wasserbombe', x, y, 1.6, { center: true, rot: f * 6 });
        if (Math.random() < 0.5) G.fx.push({ kind: 'px', x, y, vx: rnd(-10, 10), vy: rnd(0, 20), g: 100, life: 0.4, max: 0.4, color: '#9fe8ff', size: 3 });
      }
    }
  }
  function drawWave(t) {
    const f = t < 0.7 ? t / 0.7 : 1 - (t - 0.7) / 0.7;
    const front = W - (W - FX - CELL * 0.5) * Math.sin(f * Math.PI / 2);
    const y0 = TOP, h = LANES * CELL;
    ctx.fillStyle = 'rgba(63,182,224,0.45)';
    ctx.beginPath(); ctx.moveTo(W, y0); ctx.lineTo(front, y0);
    for (let y = y0; y <= y0 + h; y += 10) ctx.lineTo(front + Math.sin(y * 0.15 + T * 8) * 6, y);
    ctx.lineTo(W, y0 + h); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.9)'; ctx.lineWidth = 4; ctx.beginPath();
    for (let y = y0; y <= y0 + h; y += 10) { const x = front + Math.sin(y * 0.15 + T * 8) * 6; y === y0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y); }
    ctx.stroke();
  }
  function drawBooms() {
    for (const b of G.booms) {
      const f = b.t / b.dur;
      if (b.kind === 'cherry') {
        const r = 12 + f * 62;
        ctx.globalAlpha = Math.max(0, 1 - f);
        const g = ctx.createRadialGradient(b.x, b.y, 0, b.x, b.y, r);
        g.addColorStop(0, '#fffbe0'); g.addColorStop(0.35, '#ffd93b'); g.addColorStop(0.75, '#ff9a1f'); g.addColorStop(1, 'rgba(238,59,82,0)');
        ctx.fillStyle = g; ctx.beginPath(); ctx.arc(b.x, b.y, r, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 3 * (1 - f); ctx.beginPath(); ctx.arc(b.x, b.y, r * 1.1, 0, Math.PI * 2); ctx.stroke();
        ctx.globalAlpha = 1;
      } else if (b.kind === 'splash') {
        const r = 12 + f * 60;
        ctx.globalAlpha = Math.max(0, 1 - f);
        const g = ctx.createRadialGradient(b.x, b.y, 0, b.x, b.y, r);
        g.addColorStop(0, '#ffffff'); g.addColorStop(0.4, '#9fe8ff'); g.addColorStop(0.8, '#3aa0f0'); g.addColorStop(1, 'rgba(58,160,240,0)');
        ctx.fillStyle = g; ctx.beginPath(); ctx.arc(b.x, b.y, r, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 3 * (1 - f); ctx.beginPath(); ctx.arc(b.x, b.y, r * 1.1, 0, Math.PI * 2); ctx.stroke();
        ctx.globalAlpha = 1;
      } else if (b.kind === 'fountain') {
        const rise = Math.min(1, b.t / 0.6), fade = b.t > 1.4 ? 1 - (b.t - 1.4) / (b.dur - 1.4) : 1, top = b.y - rise * (b.y - TOP - 10);
        ctx.globalAlpha = Math.max(0, fade) * 0.85;
        const sg = ctx.createLinearGradient(0, top, 0, b.y); sg.addColorStop(0, '#ffffff'); sg.addColorStop(1, '#3aa0f0');
        ctx.fillStyle = sg; ctx.beginPath(); ctx.moveTo(b.x - 16, b.y); ctx.quadraticCurveTo(b.x - 6, (top + b.y) / 2, b.x - 8, top); ctx.lineTo(b.x + 8, top); ctx.quadraticCurveTo(b.x + 6, (top + b.y) / 2, b.x + 16, b.y); ctx.closePath(); ctx.fill();
        ctx.fillStyle = 'rgba(200,240,255,0.5)'; ctx.fillRect(FX, TOP, W - FX, LANES * CELL);
        for (let i = 0; i < 14; i++) { const a = Math.PI + (i / 13) * Math.PI, k = (b.t * 1.5 + i * 0.07) % 1; ctx.fillStyle = i % 2 ? '#9fe8ff' : '#ffffff'; ctx.beginPath(); ctx.arc(b.x + Math.cos(a) * 60 * k * 1.6, top + Math.sin(a) * 30 * k + k * k * 120, 4, 0, Math.PI * 2); ctx.fill(); }
        ctx.globalAlpha = 1;
        if (b.t < 1.2) txt('SPRITZ!', b.x, top - 8, 24 + rise * 6, '#9fe8ff');
      } else {
        // Atompilz: Blitz + bunte Pilzwolke
        if (b.t < 0.45) { ctx.fillStyle = 'rgba(255,255,255,' + (1 - b.t / 0.45) * 0.9 + ')'; ctx.fillRect(0, 0, W, H); }
        const rise = Math.min(1, b.t / 1.1), fade = b.t > 1.8 ? 1 - (b.t - 1.8) / (b.dur - 1.8) : 1;
        const top = b.y - 30 - rise * (b.y - TOP - 40), capR = 22 + rise * 30;
        ctx.globalAlpha = Math.max(0, fade) * 0.9;
        const sg = ctx.createLinearGradient(0, top, 0, b.y);
        sg.addColorStop(0, '#ffd3ec'); sg.addColorStop(1, '#fff3c4');
        ctx.fillStyle = sg; ctx.beginPath();
        ctx.moveTo(b.x - 9 - rise * 6, b.y); ctx.quadraticCurveTo(b.x - 6, (top + b.y) / 2, b.x - 10, top + capR * 0.5);
        ctx.lineTo(b.x + 10, top + capR * 0.5); ctx.quadraticCurveTo(b.x + 6, (top + b.y) / 2, b.x + 9 + rise * 6, b.y); ctx.closePath(); ctx.fill();
        const cs = ['#ff8fbd', '#ffd93b', '#a3e86a', '#66dcf2', '#dcb3f7'];
        for (let i = 0; i < 9; i++) {
          const a = Math.PI + (i / 8) * Math.PI, rr = capR * (0.55 + (i % 2) * 0.12);
          ctx.fillStyle = cs[i % cs.length];
          ctx.beginPath(); ctx.arc(b.x + Math.cos(a) * capR * 0.8, top + Math.sin(a) * capR * 0.45 + capR * 0.3, rr * 0.55, 0, Math.PI * 2); ctx.fill();
        }
        ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.ellipse(b.x, top + capR * 0.25, capR * 0.6, capR * 0.35, 0, 0, Math.PI * 2); ctx.fill();
        ctx.globalAlpha = 1;
        if (b.t < 1.2) txt('BUMM!', b.x, top - 6, 26 + rise * 6, '#ffd93b');
      }
    }
  }

  function drawBanner() {
    if (G.banner <= 0) return;
    const t = G.banner, a = Math.min(1, t * 2, (3 - t) * 3);
    ctx.globalAlpha = Math.max(0, a);
    const y = TOP + LANES * CELL / 2;
    rrect(W / 2 - 150, y - 22, 300, 44, 12, 'rgba(29,26,47,0.75)');
    txt(G.bannerText, W / 2, y, 20, '#ffd93b');
    ctx.globalAlpha = 1;
  }

  function drawTutorial() {
    if (G.tut < 0 || G.paused || G.result) return;
    let x = null, y = null;
    if (G.tut === 0) { const i = G.L.plants.indexOf('schnapp'), cw = cardW(); x = 6 + i * (cw + 4) + cw / 2; y = H - TRAY + 10; }
    else if (G.tut === 1) { x = cellX(1); y = rowY(Math.floor(LANES / 2)); ctx.fillStyle = 'rgba(255,255,255,' + (0.25 + Math.sin(T * 6) * 0.15) + ')'; ctx.fillRect(FX + CELL, TOP + Math.floor(LANES / 2) * CELL, CELL, CELL); }
    else if (G.tut === 2) { const s = G.suns.find((s) => s.state !== 'fly'); if (s) { x = s.x; y = s.y + 6; } }
    if (x === null) return;
    const b = Math.abs(Math.sin(T * 4)) * 8;
    spr('hand', x + 4, y + 36 + b, 2);
  }

  function drawPlay() {
    const q = G.quake > 0 && !G.paused ? G.quake * 6 : 0;
    ctx.save();
    if (q) ctx.translate(rnd(-q, q), rnd(-q, q));
    drawField(G.lives, G.L.theme);
    if (G.volc) { const vp = volcPos(); spr(G.volc.out ? 'vulkanaus' : 'vulkan', vp.x, vp.y, vp.s, { sy: G.volc.out ? 1 : 1 + Math.sin(T * 3) * 0.015 }); }
    if (G.sel && G.sel !== 'shovel') {
      ctx.fillStyle = 'rgba(255,255,255,' + (0.1 + Math.sin(T * 5) * 0.06) + ')';
      for (let r = 0; r < LANES; r++) for (let c = 0; c < G.cols; c++) if (!G.grid[r][c]) ctx.fillRect(FX + c * CELL + 2, TOP + r * CELL + 2, CELL - 4, CELL - 4);
    }
    if (G.sel === 'shovel') {
      ctx.strokeStyle = 'rgba(255,255,255,0.8)'; ctx.lineWidth = 2;
      for (let r = 0; r < LANES; r++) for (let c = 0; c < G.cols; c++) if (G.grid[r][c]) ctx.strokeRect(FX + c * CELL + 3, TOP + r * CELL + 3, CELL - 6, CELL - 6);
    }
    for (let r = 0; r < LANES; r++) {
      for (let c = 0; c < 10; c++) { const p = G.grid[r][c]; if (p) drawPlant(p); }
      for (const a of G.animals) if (a.row === r && a.state !== 'fly' && a.state !== 'float' && a.state !== 'butterfly') drawAnimal(a);
    }
    drawShots();
    for (const a of G.animals) if (a.state === 'fly' || a.state === 'float' || a.state === 'butterfly') drawAnimal(a);
    drawAmbient(G.L.theme, FX, TOP + 6, LANES * CELL - 12, 6);
    for (const b of G.balls) {
      const f = b.t / b.dur;
      spr(b.lava ? 'glutstein' : b.ananas ? 'ananas' : 'kanonenkugel', b.x0 + (b.x1 - b.x0) * f, b.y0 + (b.y1 - b.y0) * f - Math.sin(Math.PI * f) * 60, b.lava ? 2.2 : 2.4, { center: true, rot: b.ananas || b.lava ? T * 8 : 0 });
    }
    if (G.wave) drawWave(G.wave.t);
    drawRocks();
    drawDrops();
    for (const g of G.grabs) {
      // Krakenarm: streckt sich zur Pflanze und zieht sie weg
      const f = g.t < 0.5 ? g.t / 0.5 : 1 - (g.t - 0.5) / 0.5;
      const x0 = g.a.x - 22, y0 = rowY(g.a.row) + 6, x1 = x0 + (cellX(g.p.col) - x0) * f, y1 = rowY(g.p.row) + 4;
      ctx.lineCap = 'round';
      ctx.strokeStyle = '#1d1a2f'; ctx.lineWidth = 9; ctx.beginPath(); ctx.moveTo(x0, y0); ctx.quadraticCurveTo((x0 + x1) / 2, y0 - 26, x1, y1); ctx.stroke();
      ctx.strokeStyle = '#e8628a'; ctx.lineWidth = 6; ctx.stroke();
      ctx.fillStyle = '#ffd0dc';
      for (let k = 1; k < 5; k++) { const t = k / 5, mx = (1 - t) * (1 - t) * x0 + 2 * (1 - t) * t * (x0 + x1) / 2 + t * t * x1, my = (1 - t) * (1 - t) * y0 + 2 * (1 - t) * t * (y0 - 26) + t * t * y1; ctx.beginPath(); ctx.arc(mx, my + 2, 1.4, 0, Math.PI * 2); ctx.fill(); }
      if (g.done && g.p.dead) spr(g.p.type, x1, y1 + 14, 1.3, { rot: -0.5 });
    }
    drawBooms();
    for (const z of G.zaps) {
      // Blitz-Zickzack
      const n = z.big ? 7 : 4, dx = (z.x1 - z.x0) / n, dy = (z.y1 - z.y0) / n;
      ctx.globalAlpha = Math.min(1, z.life * 5); ctx.lineJoin = 'round'; ctx.lineCap = 'round';
      for (const [w, c] of [[z.big ? 6 : 4, 'rgba(255,240,140,0.6)'], [z.big ? 2.6 : 1.8, '#ffffff']]) {
        ctx.strokeStyle = c; ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(z.x0, z.y0);
        for (let i = 1; i < n; i++) ctx.lineTo(z.x0 + dx * i + ((i * 7 + Math.floor(T * 20)) % 2 ? 6 : -6), z.y0 + dy * i);
        ctx.lineTo(z.x1, z.y1); ctx.stroke();
      }
      ctx.globalAlpha = 1;
    }
    drawFx(G.fx);
    if (G.flash > 0) { ctx.fillStyle = 'rgba(255,255,235,' + Math.min(0.55, G.flash * 1.6) + ')'; ctx.fillRect(0, 0, W, H); }
    ctx.restore();
    drawSuns();
    drawBanner();
    drawHud();
    drawTray();
    drawTutorial();
    if (G.paused) drawPause();
  }

  // ---------- Overlays ----------
  function dim(a) { ctx.fillStyle = 'rgba(20,16,40,' + a + ')'; ctx.fillRect(0, 0, W, H); }
  function panel(w, h) {
    const x = W / 2 - w / 2, y = H / 2 - h / 2;
    rrect(x, y + 4, w, h, 16, 'rgba(0,0,0,0.25)');
    rrect(x, y, w, h, 16, '#fff6dc', '#1d1a2f', 3);
    return { x, y };
  }
  function drawPause() {
    buttons = [];
    dim(0.45);
    const p = panel(280, Math.min(190, H - 20));
    txt('Pause', W / 2, p.y + 26, 22, '#ffd93b');
    const cy = p.y + 84;
    roundBtn(W / 2, cy, 28, '#46c03f', 'play', () => { G.paused = false; });
    roundBtn(W / 2 - 80, cy, 20, '#ff9a1f', 'retry', () => startLevel(G.level));
    roundBtn(W / 2 + 80, cy, 20, '#2f86e0', 'map', () => { Snd.music(false); toMap(G.level); });
    roundBtn(W / 2 - 30, cy + 58, 16, '#a056dc', 'sound', () => Snd.setSound(!save.sound), !save.sound);
    roundBtn(W / 2 + 30, cy + 58, 16, '#a056dc', 'music', () => Snd.setMusic(!save.music), !save.music);
  }
  function drawWin() {
    drawPlay();
    buttons = [];
    dim(0.35);
    const bossLvl = !!G.L.boss, last = G.level === NL - 1;
    const final = bossLvl || !!G.L.volcano;
    const p = panel(300, Math.min(220, H - 16));
    const t = T - endTime;
    if (G.L.volcano) txt('Weiter in den ' + WORLDS[G.L.world].name + '!', W / 2, p.y + 50, 11, '#5a3a00', 'center', null);
    txt(bossLvl ? WORLDS[G.L.world].done : G.L.volcano ? 'Vulkan gelöscht!' : 'Super!', W / 2, p.y + 26, bossLvl ? 22 : 26, '#ffd93b');
    const secretNext = bossLvl && G.L.world + 1 === SECRET_W && !save.secret;
    if (bossLvl && !last) txt(secretNext ? 'Psst … auf der Karte ist ein Geheimgang versteckt!' : 'Neue Welt: ' + WORLDS[G.L.world + 1].name + '!', W / 2, p.y + 50, 11, '#5a3a00', 'center', null);
    if (bossLvl && last) txt(SOON ? 'Bald kommt die ' + SOON + '!' : 'Du hast alle Welten gerettet!', W / 2, p.y + 50, 11, '#5a3a00', 'center', null);
    for (let i = 0; i < 3; i++) {
      const appear = t > 0.4 + i * 0.35;
      if (appear && !G['st' + i]) { G['st' + i] = true; if (i < G.stars) Snd.play('star'); }
      const sc = appear ? 3.2 + Math.max(0, 0.6 - (t - 0.4 - i * 0.35) * 3) : 0;
      if (sc > 0) spr(i < G.stars ? 'star' : 'star0', W / 2 + (i - 1) * 46, p.y + 92 + (final ? 12 : 0) - (i === 1 ? 8 : 0), sc);
    }
    if (final) {
      spr(G.L.boss || 'vulkanaus', p.x + 52, p.y + 150, 1.6);
      spr('picnic', p.x + 108, p.y + 150, 2);
      spr('schnapp2', p.x + 160, p.y + 150 - Math.abs(Math.sin(T * 5)) * 6, 2);
    } else {
      spr('schnapp2', p.x + 46, p.y + 160 - Math.abs(Math.sin(T * 5)) * 8, 2.4);
    }
    const by = p.y + Math.min(220, H - 16) - 40;
    const noNext = last || secretNext || playFrom !== 'map';
    roundBtn(W / 2 + (noNext ? 100 : final ? 58 : 60), by, 24, '#2f86e0', 'map', () => afterWin(() => backFrom(Math.min(G.level + 1, NL - 1))));
    if (!noNext) roundBtn(W / 2 + 118, by, 28, '#46c03f', 'play', () => afterWin(() => openLevel(G.level + 1)));
    drawFx(G.fx);
  }
  function drawLose() {
    drawPlay();
    buttons = [];
    dim(0.4);
    const p = panel(280, Math.min(200, H - 16));
    txt('Oh nein!', W / 2, p.y + 28, 26, '#ffd93b');
    txt('Die Tiere haben die Karotten gemopst.', W / 2, p.y + 56, 11, '#5a3a00', 'center', null);
    spr('hase', p.x + 60, p.y + 130 - Math.abs(Math.sin(T * 6)) * 6, 2.4);
    spr('carrot', p.x + 34, p.y + 108, 2, { rot: -0.6 });
    roundBtn(W / 2 + 40, p.y + 112, 30, '#46c03f', 'retry', () => startLevel(G.level));
    roundBtn(W / 2 + 104, p.y + 112, 20, '#2f86e0', 'map', () => backFrom(G.level));
  }
  function toMap(level) { mapWorld = Math.min(maxWorld(), worldOf(level)); screen = 'map'; }
  // zurück dorthin, wo das Level ausgesucht wurde
  function backFrom(level) {
    if (playFrom === 'bosses') screen = 'bosses';
    else if (playFrom === 'wheel') openWheel();
    else toMap(level);
  }
  function findSecret() {
    save.secret = true; store();
    Snd.play('magic'); Snd.play('win');
    mapWorld = SECRET_W;
    confetti(menuFx, 60);
    menuFx.push({ kind: 'txt', text: 'Geheimgang gefunden!', x: W / 2, y: H / 2, vx: 0, vy: -8, g: 0, life: 2.5, max: 2.5, color: '#8fe8ff', size: 22 });
  }

  // ---------- Menüs ----------
  function drawTitle() {
    drawBackdrop();
    const gx = H * 0.86;
    const walk = (T * 18) % (W + 120) - 60;
    spr('schnecke', W - walk, gx + 6, 1.5);
    spr('hase', W - ((walk + 220) % (W + 120) - 60), gx + 6 - Math.abs(Math.sin(T * 7)) * 5, 1.5);
    const open = (T % 1.6) < 0.25;
    spr(open ? 'schnapp2' : 'schnapp', W * 0.24, gx, Math.min(6, H / 48), { sy: 1 + Math.sin(T * 3) * 0.03 });
    const tx = W * 0.64;
    txt('Schnapp-Pflanze', tx, H * 0.22, Math.min(36, W / 13), '#ffd93b', 'center', '#1d1a2f', 7);
    txt('Die frechen Gemüse-Diebe', tx, H * 0.22 + 30, 15, '#fff', 'center', '#1d1a2f', 4);
    roundBtn(tx, H * 0.58, Math.min(36, H * 0.14), '#46c03f', 'play', () => { screen = 'worlds'; });
    roundBtn(W - 26, H - 26, 16, '#a056dc', 'sound', () => Snd.setSound(!save.sound), !save.sound);
    if (press) {
      const f = Math.min(1, (T - press.t) / HOLD);
      ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 4; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.arc(SUN_X(), SUN_Y, 30, -Math.PI / 2, -Math.PI / 2 + f * Math.PI * 2); ctx.stroke();
    }
  }
  // ---------- Frei wählen: Welten, Endgegner, Überraschungs-Rad ----------
  const BOSS_LEVELS = LEVELS.map((L, i) => (L.boss || L.volcano ? i : -1)).filter((i) => i >= 0);
  const bossOf = (i) => LEVELS[i].boss || 'vulkan';
  const bossName = (i) => (LEVELS[i].boss ? ANIMALS[LEVELS[i].boss].name : 'Riesen-Vulkan');
  const bossOpen = (i) => worldOf(i) <= maxWorld();
  function setDiff(k) { save.diff = k; store(); Snd.play('click'); }
  // kleiner Knopf mit der aktuellen Stufe (tippen = nächste Stufe)
  function diffChip(x, y) {
    const df = DF();
    rrect(x, y + 2, 78, 24, 10, 'rgba(0,0,0,0.25)');
    rrect(x, y, 78, 24, 10, '#fff6dc', '#1d1a2f', 2);
    spr(df.icon, x + 14, y + 21, 0.9);
    txt(df.name, x + 49, y + 13, 11, '#5a3a00', 'center', null);
    button(x - 2, y - 4, 82, 32, () => setDiff((save.diff + 1) % 3));
  }
  function diffRow(x, y, w) {
    const bw = (w - 8) / 3;
    txt('Wie schwer?', x + w / 2, y - 8, 10, '#fff', 'center', '#1d1a2f', 3);
    DIFF.forEach((df, k) => {
      const bx = x + k * (bw + 4), on = save.diff === k;
      rrect(bx, y + 2, bw, 28, 10, 'rgba(0,0,0,0.25)');
      rrect(bx, y, bw, 28, 10, on ? '#46c03f' : '#fff6dc', '#1d1a2f', on ? 3 : 2);
      spr(df.icon, bx + 14, y + 24, 0.95);
      txt(df.name, bx + bw / 2 + 9, y + 15, 11, on ? '#fff' : '#5a3a00', 'center', on ? undefined : null);
      button(bx, y - 4, bw, 36, () => setDiff(k));
    });
  }
  function bigBtn(x, y, w, h, label, color, icon, fn) {
    rrect(x, y + 3, w, h, 12, 'rgba(0,0,0,0.25)');
    rrect(x, y, w, h, 12, color, '#1d1a2f', 2.5);
    if (icon) spr(icon, x + 18, y + h - 3, Math.min(1.1, h / 30));
    txt(label, x + w / 2 + (icon ? 10 : 0), y + h / 2 + 1, 13, '#fff');
    button(x, y, w, h, () => { Snd.init(); Snd.play('click'); fn(); });
  }
  function worldStars(w) { let s = 0; for (let i = w * 10; i < w * 10 + 10; i++) s += save.stars[i] || 0; return s; }

  function drawWorlds() {
    drawBackdrop(THEMES.garden, 'menu');
    roundBtn(24, 22, 15, '#2f86e0', 'home', () => { screen = 'title'; });
    txt('Wo wollen wir spielen?', W / 2, 20, 16, '#ffd93b', 'center', '#1d1a2f', 4);
    const top = 50, bh = 30, gap = 6, half = (W - 24 - gap) / 2;
    const dw = Math.min(250, half);
    bigBtn(12, top, (W - 24 - dw - gap * 2) / 2, bh, 'Endgegner', '#e0703a', 'star', () => { screen = 'bosses'; });
    bigBtn(12 + (W - 24 - dw - gap * 2) / 2 + gap, top, (W - 24 - dw - gap * 2) / 2, bh, 'Überraschung!', '#a056dc', null, openWheel);
    diffRow(W - 12 - dw, top, dw);
    // 11 Welten als Kacheln (6 + 5)
    const y0 = top + bh + 10, th2 = (H - y0 - 8 - gap) / 2, tw = (W - 24 - gap * 5) / 6;
    WORLDS.forEach((wd, w) => {
      const row = w < 6 ? 0 : 1, col = row ? w - 6 : w;
      const x = 12 + col * (tw + gap) + (row ? (tw + gap) / 2 : 0), y = y0 + row * (th2 + gap);
      const th = wd.theme, open = w <= maxWorld();
      rrect(x, y + 3, tw, th2, 10, 'rgba(0,0,0,0.25)');
      ctx.save(); rrect(x, y, tw, th2, 10); ctx.clip();
      const g = ctx.createLinearGradient(0, y, 0, y + th2); g.addColorStop(0, th.back[0]); g.addColorStop(1, th.back[1]);
      ctx.fillStyle = g; ctx.fillRect(x, y, tw, th2);
      ctx.fillStyle = th.grass ? th.grass[2] : '#5fb045'; ctx.fillRect(x, y + th2 * 0.72, tw, th2);
      ctx.restore();
      rrect(x, y, tw, th2, 10, null, '#1d1a2f', 2.5);
      txt(String(w + 1), x + 11, y + 11, 11, '#fff', 'center', '#1d1a2f', 3);
      if (open) {
        spr(th.hud || 'hase', x + tw / 2, y + th2 * 0.78, Math.min(1.6, th2 / 34));
        txt(wd.name.replace(/-?Welt$/, '').replace(/^Welt /, '') || wd.name, x + tw / 2, y + th2 - 9, 9, '#fff', 'center', '#1d1a2f', 2.5);
        txt('★' + worldStars(w), x + tw - 14, y + 11, 9, '#ffd93b', 'center', '#1d1a2f', 2.5);
      } else txt('?', x + tw / 2, y + th2 / 2, 26, '#fff', 'center', '#1d1a2f', 4);
      button(x, y, tw, th2, () => {
        if (open) { Snd.play('click'); mapWorld = w; screen = 'map'; }
        else { Snd.play('nope'); menuFx.push({ kind: 'txt', text: 'Such den Geheimgang!', x: x + tw / 2, y: y, vx: 0, vy: -10, g: 0, life: 1.6, max: 1.6, color: '#ffd93b', size: 14 }); }
      });
    });
  }

  function drawBosses() {
    drawBackdrop(THEMES.garden, 'menu');
    roundBtn(24, 22, 15, '#2f86e0', 'back', () => { screen = 'worlds'; });
    txt('Gegen wen spielen wir?', W / 2, 20, 16, '#ffd93b', 'center', '#1d1a2f', 4);
    diffChip(W - 90, 10);
    const n = BOSS_LEVELS.length, per = Math.ceil(n / 2), gap = 6, y0 = 44;
    const tw = (W - 24 - gap * (per - 1)) / per, th2 = (H - y0 - 8 - gap) / 2;
    BOSS_LEVELS.forEach((i, k) => {
      const row = k < per ? 0 : 1, col = row ? k - per : k;
      const x = 12 + col * (tw + gap), y = y0 + row * (th2 + gap), open = bossOpen(i), th = LEVELS[i].theme;
      rrect(x, y + 3, tw, th2, 10, 'rgba(0,0,0,0.25)');
      rrect(x, y, tw, th2, 10, open ? th.back[1] : '#9aa0aa', '#1d1a2f', 2.5);
      if (open) {
        spr(bossOf(i), x + tw / 2, y + th2 - 22, Math.min(1.5, (th2 - 30) / 32, (tw - 8) / 32), { sy: 1 + Math.sin(T * 3 + k) * 0.03 });
        txt(bossName(i).replace(/^(Der|Die|Das) /, '').split(' ')[0], x + tw / 2, y + th2 - 11, 9, '#fff', 'center', '#1d1a2f', 2.5);
        for (let s = 0; s < 3; s++) spr(s < (save.stars[i] || 0) ? 'star' : 'star0', x + tw / 2 + (s - 1) * 11, y + 14, 0.7);
      } else txt('?', x + tw / 2, y + th2 / 2, 26, '#fff', 'center', '#1d1a2f', 4);
      button(x, y, tw, th2, () => {
        if (open) { Snd.play('click'); openLevel(i, 'bosses'); }
        else { Snd.play('nope'); menuFx.push({ kind: 'txt', text: 'Such den Geheimgang!', x: x + tw / 2, y: y, vx: 0, vy: -10, g: 0, life: 1.6, max: 1.6, color: '#ffd93b', size: 14 }); }
      });
    });
  }

  // Überraschungs-Rad: sucht nur einen Endgegner aus – ohne Preise, ohne Fast-Treffer
  let wheelSt = null;
  function openWheel() {
    const list = BOSS_LEVELS.filter(bossOpen);
    wheelSt = { list, rot: 0, spin: false, t: 0, from: 0, to: 0, pick: -1, doneT: 0, lastSeg: 0 };
    screen = 'wheel';
  }
  function spinWheel() {
    const w = wheelSt; if (w.spin || w.pick >= 0) return;
    const n = w.list.length, seg = Math.PI * 2 / n, k = Math.floor(Math.random() * n);
    const want = -(k + 0.5) * seg;                      // Segment-Mitte genau unter dem Zeiger
    let to = want; while (to > w.rot - Math.PI * 2 * 3) to -= Math.PI * 2;
    Object.assign(w, { spin: true, t: 0, from: w.rot, to, k });
  }
  function tickWheel(dt) {
    const w = wheelSt; if (!w) return;
    if (w.spin) {
      w.t += dt; const D = 2.2, f = Math.min(1, w.t / D), e = 1 - Math.pow(1 - f, 3);
      w.rot = w.from + (w.to - w.from) * e;
      const seg = Math.PI * 2 / w.list.length, s = Math.floor(-w.rot / seg);
      if (s !== w.lastSeg) { w.lastSeg = s; Snd.play('tick'); }
      if (f >= 1) { w.spin = false; w.pick = w.list[w.k]; w.doneT = 0; Snd.play('star'); }
    } else if (w.pick >= 0) {
      w.doneT += dt;
      if (w.doneT > 1.4 && !SHOT) { const i = w.pick; wheelSt = null; openLevel(i, 'wheel'); }
    }
  }
  function drawWheel() {
    drawBackdrop(THEMES.garden, 'menu');
    const w = wheelSt;
    roundBtn(24, 22, 15, '#2f86e0', 'back', () => { if (!w.spin) { wheelSt = null; screen = 'worlds'; } });
    txt('Überraschung!', W / 2, 20, 16, '#ffd93b', 'center', '#1d1a2f', 4);
    diffChip(W - 90, 10);
    const n = w.list.length, seg = Math.PI * 2 / n;
    const R = Math.min((H - 56) / 2, W * 0.27), cx = W * 0.38, cy = 40 + (H - 40) / 2;
    ctx.fillStyle = 'rgba(0,0,0,0.25)'; ctx.beginPath(); ctx.arc(cx, cy + 4, R + 4, 0, Math.PI * 2); ctx.fill();
    w.list.forEach((i, k) => {
      const a0 = -Math.PI / 2 + w.rot + k * seg, th = LEVELS[i].theme;
      ctx.fillStyle = k % 2 ? th.back[1] : th.back[0];
      ctx.beginPath(); ctx.moveTo(cx, cy); ctx.arc(cx, cy, R, a0, a0 + seg); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = '#1d1a2f'; ctx.lineWidth = 1.5; ctx.stroke();
      const am = a0 + seg / 2, r2 = R * 0.68;
      spr(bossOf(i), cx + Math.cos(am) * r2, cy + Math.sin(am) * r2, Math.min(0.75, R / 95), { center: true });
    });
    ctx.lineWidth = 3; ctx.strokeStyle = '#1d1a2f'; ctx.beginPath(); ctx.arc(cx, cy, R, 0, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = '#ffd93b'; ctx.beginPath(); ctx.arc(cx, cy, R * 0.16, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    // Zeiger oben
    ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.moveTo(cx - 9, cy - R - 10); ctx.lineTo(cx + 9, cy - R - 10); ctx.lineTo(cx, cy - R + 8); ctx.closePath(); ctx.fill(); ctx.stroke();
    const rx = W * 0.79;
    if (w.pick >= 0) {
      spr(bossOf(w.pick), rx, cy + 14 - Math.abs(Math.sin(T * 6)) * 4, Math.min(1.8, (H - 120) / 45));
      txt('Gegen', rx, cy - 62, 13, '#fff', 'center', '#1d1a2f', 3);
      txt(bossName(w.pick) + '!', rx, cy + 32, 14, '#ffd93b', 'center', '#1d1a2f', 4);
    } else {
      txt(w.spin ? 'Es dreht sich …' : 'Wen erwischen wir?', rx, cy - 40, 12, '#fff', 'center', '#1d1a2f', 3);
      if (!w.spin) roundBtn(rx, cy + 8, Math.min(30, H * 0.12) + Math.sin(T * 4) * 1.5, '#46c03f', 'retry', spinWheel);
      if (!w.spin) txt('Drehen', rx, cy + 8 + Math.min(30, H * 0.12) + 16, 12, '#fff', 'center', '#1d1a2f', 3);
    }
  }

  function drawParent() {
    if (gate.back === 'sleep') drawSleep(); else drawTitle();
    buttons = [];
    dim(0.5);
    const ph = Math.min(200, H - 16), p = panel(300, ph);
    txt('Für Eltern', W / 2, p.y + 24, 18, '#ffd93b');
    const lockLeft = Math.ceil(((save.gateLock || 0) - Date.now()) / 1000);
    if (lockLeft > 0) {
      txt('Falsch gerechnet.', W / 2, p.y + 62, 14, '#fff');
      txt('Bitte in ' + lockLeft + ' Sekunden nochmal.', W / 2, p.y + 92, 12, '#5a3a00', 'center', null);
    } else {
      txt('Bitte rechnen:', W / 2, p.y + 50, 12, '#5a3a00', 'center', null);
      txt('Wie viel ist ' + gate.a + ' : ' + gate.b + '?', W / 2, p.y + 80, 16, '#fff');
      gate.opts.forEach((v, i) => {
        const bx = W / 2 - 128 + i * 66, by = p.y + 102;
        rrect(bx, by, 56, 40, 10, '#ffd93b', '#1d1a2f', 2.5);
        txt(String(v), bx + 28, by + 21, 18, '#fff');
        button(bx, by, 56, 40, () => {
          if (v === gate.sum) { Snd.play('click'); screen = 'parentMenu'; }
          else { Snd.play('nope'); save.gateLock = Date.now() + 60000; store(); }   // 1 Minute Sperre gegen Raten
        });
      });
    }
    roundBtn(p.x + 300 - 22, p.y + 22, 13, '#2f86e0', 'home', () => { screen = gate.back; });
  }
  function textBtn(x, y, w, h, label, color, fn) {
    rrect(x, y + 3, w, h, 10, 'rgba(0,0,0,0.25)');
    rrect(x, y, w, h, 10, color, '#1d1a2f', 2.5);
    txt(label, x + w / 2, y + h / 2 + 1, 12, '#fff');
    button(x, y, w, h, fn);
  }
  function drawParentMenu() {
    if (gate && gate.back === 'sleep') drawSleep(); else drawTitle();
    buttons = [];
    dim(0.5);
    const pw = 340, ph = Math.min(206, H - 10), p = panel(pw, ph);
    txt('Eltern-Bereich', W / 2, p.y + 20, 17, '#ffd93b');
    txt('Spielzeit-Wecker:', W / 2, p.y + 44, 12, '#5a3a00', 'center', null);
    [0, 10, 15, 20, 30].forEach((m, i) => {
      const bx = p.x + 22 + i * 61, by = p.y + 56, on = (save.limit || 0) === m;
      rrect(bx, by, 54, 32, 9, on ? '#46c03f' : '#efe2c4', '#1d1a2f', 2.5);
      txt(m ? m + ' Min' : 'Aus', bx + 27, by + 17, 12, on ? '#fff' : '#5a3a00', 'center', on ? undefined : null);
      button(bx, by, 54, 32, () => { save.limit = m; save.used = 0; store(); Snd.play('click'); });
    });
    txt(save.limit ? 'Danach gehen die Pflanzen ' + PAUSE_MIN + ' Minuten schlafen.' : 'Kein Zeitlimit.', W / 2, p.y + 102, 10, '#5a3a00', 'center', null);
    const acts = [];
    if (sleeping()) acts.push(['Jetzt weiterspielen', '#46c03f', () => { save.sleepUntil = 0; save.used = 0; store(); screen = 'title'; }]);
    if (!save.secret) acts.push(['Geheim-Welt öffnen', '#5b4fd6', unlockAll]);
    acts.forEach(([label, c, fn], i) => { const bw = 140, bx = W / 2 - (acts.length * bw + (acts.length - 1) * 12) / 2 + i * (bw + 12); textBtn(bx, p.y + 118, bw, 30, label, c, fn); });
    if (save.limit) txt('Gespielt: ' + Math.floor((save.used || 0) / 60) + ' von ' + save.limit + ' Min', W / 2, p.y + ph - 16, 10, '#8a6a30', 'center', null);
    roundBtn(p.x + pw - 22, p.y + 22, 13, '#2f86e0', 'home', () => { screen = sleeping() ? 'sleep' : 'title'; });
  }
  function drawSleep() {
    drawBackdrop(WORLDS[1].theme);
    buttons = [];
    const gx = H * 0.86, sc = Math.min(4.5, H / 56);
    spr('schnappzz', W * 0.2, gx, sc, { sy: 1 + Math.sin(T * 1.5) * 0.04 });
    spr('sonnezz', W * 0.36, gx, sc * 0.8, { sy: 1 + Math.sin(T * 1.5 + 1) * 0.04 });
    spr('kaktuszz', W * 0.5, gx, sc * 0.75, { sy: 1 + Math.sin(T * 1.5 + 2) * 0.04 });
    for (let i = 0; i < 4; i++) { const k = (T * 0.35 + i / 4) % 1; txt('z', W * 0.24 + k * 50, gx - sc * 18 - k * 46, 12 + k * 14, 'rgba(255,255,255,' + (1 - k).toFixed(2) + ')', 'center', null); }
    txt('Die Pflanzen schlafen jetzt', W * 0.62, H * 0.42, Math.min(22, W / 22), '#ffd93b', 'center', '#1d1a2f', 5);
    txt('Später geht' + String.fromCharCode(39) + 's weiter!', W * 0.62, H * 0.42 + 28, 15, '#fff', 'center', '#1d1a2f', 4);
    const left = Math.max(1, Math.ceil((save.sleepUntil - Date.now()) / 60000));
    txt('noch ' + left + ' Min', W - 50, H - 14, 10, 'rgba(255,255,255,0.75)', 'center', null);
    textBtn(10, H - 30, 60, 22, 'Eltern', '#7a7f8e', () => openGate());
  }
  function drawWipe() {
    const th = G ? G.L.theme : THEMES.garden;
    drawBackdrop(th);
    dim(0.25);
    buttons = [];
    const w = wipe;
    rrect(w.x0 - 14, w.y0 - 10, w.dw + 28, w.dh + 20, 18, '#fffaf0', '#1d1a2f', 3);
    ctx.drawImage(w.gray, w.x0, w.y0, w.dw, w.dh);
    ctx.drawImage(w.reveal, w.x0, w.y0, w.dw, w.dh);
    if (w.done) {
      const d = ANIMALS[w.name] || PLANTS[w.name];
      txt('Toll gemalt!', W / 2, 22, 22, '#ffd93b', 'center', '#1d1a2f', 5);
      if (d) txt(d.name, W / 2, H - 22, 15, '#fff', 'center', '#1d1a2f', 4);
      roundBtn(W - 40, H - 34, 24 + Math.sin(T * 5) * 2, '#46c03f', 'play', () => { const fn = w.after; wipe = null; fn(); });
    } else {
      txt('Wisch das Bild bunt!', W / 2, 22, 20, '#ffd93b', 'center', '#1d1a2f', 5);
      if (!w.any) { const k = (T * 0.8) % 1; spr('hand', w.x0 + w.dw * (0.25 + k * 0.5), w.y0 + w.dh * (0.45 + Math.sin(k * Math.PI * 2) * 0.12), 2.2); }
      roundBtn(W - 30, H - 26, 15, '#9aa0aa', 'play', () => { const fn = w.after; wipe = null; fn(); });
    }
  }

  function mapNodes() {
    const pts = [];
    for (let i = 0; i < 10; i++) {
      const row = i < 5 ? 0 : 1, col = row === 0 ? i : 9 - i;
      pts.push({ x: W * (0.14 + col * 0.18), y: row === 0 ? H * 0.38 : H * 0.74 });
    }
    return pts;
  }
  function drawMap() {
    const th = WORLDS[mapWorld].theme, base = mapWorld * 10;
    drawBackdrop(th, true);
    ctx.fillStyle = th.map; ctx.fillRect(0, H * 0.2, W, H * 0.8);
    const pts = mapNodes();
    ctx.strokeStyle = th.path; ctx.lineWidth = 8; ctx.lineCap = 'round'; ctx.setLineDash([2, 12]);
    ctx.beginPath(); pts.forEach((p, i) => (i ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y))); ctx.stroke();
    ctx.setLineDash([]);
    txt('Welt ' + (mapWorld + 1) + ': ' + WORLDS[mapWorld].name, W / 2, 20, 16, '#fff');
    let first = -1; for (let j = 0; j < 10; j++) if (!save.stars[base + j]) { first = base + j; break; }
    pts.forEach((p, j) => {
      const i = base + j, open = i < save.max, cur = i === first;
      const r = cur ? 19 + Math.sin(T * 5) * 2 : 18;
      ctx.fillStyle = 'rgba(0,0,0,0.25)'; ctx.beginPath(); ctx.arc(p.x, p.y + 3, r, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = open ? (j === 9 ? '#ff9a1f' : th.node) : '#9aa0aa';
      ctx.beginPath(); ctx.arc(p.x, p.y, r, 0, Math.PI * 2); ctx.fill();
      ctx.lineWidth = 2.5; ctx.strokeStyle = '#1d1a2f'; ctx.stroke();
      if (open) txt(String(i + 1), p.x, p.y + 1, 18, '#fff');
      else spr('lock', p.x, p.y + 12, 1.6);
      if (j === 9 && !save.stars[i]) spr(LEVELS[i].boss, p.x + 26, p.y + 16, 0.9);
      if (LEVELS[i].volcano) spr(save.stars[i] ? 'vulkanaus' : 'vulkan', p.x + 28, p.y + 16, 0.75);
      for (let s = 0; s < 3; s++) if (open) spr(s < save.stars[i] ? 'star' : 'star0', p.x + (s - 1) * 13, p.y + 34, 0.9);
      if (cur) spr('schnapp', p.x - 30, p.y + 14 - Math.abs(Math.sin(T * 4)) * 4, 1.4);
      if (open) button(p.x - 24, p.y - 24, 48, 56, () => { Snd.play('click'); openLevel(i); });
    });
    roundBtn(24, 22, 15, '#2f86e0', 'home', () => { screen = 'worlds'; });
    diffChip(48, 10);
    // Geheimgang: Schlüsselloch-Lolli auf der Karte vor der Geheim-Welt (erst nach dem Boss)
    const gateWorld = mapWorld + 1 === SECRET_W, bossDone = save.stars[SECRET_W * 10 - 1] > 0;
    if (gateWorld && bossDone && !save.secret) {
      const kx = W * 0.41, cy = drawLolli(kx, H * 0.55 + 36, 10 + Math.sin(T * 3) * 0.6, '#a056dc');
      ctx.fillStyle = '#1d1a2f'; ctx.beginPath(); ctx.arc(kx, cy - 2, 3.4, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.moveTo(kx - 2.4, cy); ctx.lineTo(kx + 2.4, cy); ctx.lineTo(kx + 3.6, cy + 7); ctx.lineTo(kx - 3.6, cy + 7); ctx.closePath(); ctx.fill();
      for (let i = 0; i < 4; i++) { const a = T * 1.5 + i * Math.PI / 2, s = 2 + Math.abs(Math.sin(T * 3 + i)) * 2; ctx.fillStyle = 'rgba(255,255,255,0.9)'; ctx.fillRect(kx + Math.cos(a) * 22 - s / 2, cy + Math.sin(a) * 18 - s / 2, s, s); }
      button(kx - 20, cy - 20, 40, 60, findSecret);
    }
    // Welt wechseln
    if (mapWorld < WORLDS.length - 1) {
      const nb = (mapWorld + 1) * 10, open = save.max > nb && !(gateWorld && !save.secret), pulse = open && !save.stars[nb] ? Math.sin(T * 5) * 2 : 0;
      roundBtn(W - 24, 22, 15 + pulse, open ? '#5b4fd6' : '#9aa0aa', 'play', () => {
        if (open) mapWorld++;
        else { Snd.play('nope'); if (gateWorld && bossDone) menuFx.push({ kind: 'txt', text: 'Such den Geheimgang!', x: W / 2, y: H * 0.3, vx: 0, vy: -10, g: 0, life: 1.6, max: 1.6, color: '#ffd93b', size: 16 }); }
      });
      if (!open && gateWorld) txt('?', W - 24, 46, 14, '#fff'); else if (!open) spr('lock', W - 24, 46, 1.1);
    } else if (SOON) txt('Bald: ' + SOON + '!', W - 70, H - 14, 11, '#fff');
    if (mapWorld > 0) roundBtn(W - 62, 22, 15, '#46c03f', 'back', () => { mapWorld--; });
  }

  function drawIntro() {
    drawMap();
    buttons = [];
    dim(0.45);
    const it = introList[introIdx];
    const isPlant = !!it.plant, key = it.plant || it.animal, d = isPlant ? PLANTS[key] : ANIMALS[key];
    const p = panel(320, Math.min(230, H - 16));
    const ph = Math.min(230, H - 16);
    txt(isPlant ? 'Neue Pflanze!' : 'Neues Tier!', W / 2, p.y + 24, 20, isPlant ? '#a3e86a' : '#ffd93b');
    const big = !isPlant && d.boss ? 2.6 : 4;
    spr(key, p.x + 70, p.y + ph - 30 + (isPlant ? 0 : -Math.abs(Math.sin(T * 6)) * 5), big, { sy: 1 + Math.sin(T * 3) * 0.03 });
    txt(d.name, p.x + 210, p.y + 70, 17, '#fff');
    const words = d.info.split(' '); let line = '', ly = p.y + 100;
    for (const w of words) {
      if ((line + ' ' + w).length > 22) { txt(line.trim(), p.x + 210, ly, 11, '#5a3a00', 'center', null); line = ''; ly += 16; }
      line += ' ' + w;
    }
    txt(line.trim(), p.x + 210, ly, 11, '#5a3a00', 'center', null);
    if (isPlant) { spr('sun', p.x + 190, ly + 26, 1, { center: true }); txt(String(d.cost), p.x + 222, ly + 26, 14, '#7a4a00', 'center', null); }
    roundBtn(p.x + 280, p.y + ph - 30, 22, '#46c03f', 'play', nextIntro);
  }

  function drawRotate() {
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.fillStyle = '#4e9a3a'; ctx.fillRect(0, 0, cv.width, cv.height);
    const s = cv.width / 300;
    ctx.setTransform(s, 0, 0, s, 0, 0);
    const h = cv.height / s;
    ctx.save(); ctx.translate(150, h * 0.4); ctx.rotate(-Math.PI / 2 * Math.min(1, (T % 2.4) / 1.2));
    rrect(-24, -40, 48, 80, 8, '#1d1a2f'); rrect(-20, -34, 40, 66, 4, '#8fd8ff');
    ctx.restore();
    txt('Bitte drehen', 150, h * 0.4 + 70, 22, '#ffd93b');
    spr('schnapp', 150, h * 0.4 + 160, 3);
  }

  function draw() {
    buttons = [];
    if (portrait && !TEST) { drawRotate(); return; }
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.fillStyle = '#2e5d22'; ctx.fillRect(0, 0, cv.width, cv.height);
    ctx.setTransform(scale, 0, 0, scale, offX, 0);
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    ctx.save(); ctx.beginPath(); ctx.rect(0, 0, W, H); ctx.clip();
    if (screen === 'title') drawTitle();
    else if (screen === 'map') drawMap();
    else if (screen === 'worlds') drawWorlds();
    else if (screen === 'bosses') drawBosses();
    else if (screen === 'wheel' && wheelSt) drawWheel();
    else if (screen === 'intro') drawIntro();
    else if (screen === 'play') drawPlay();
    else if (screen === 'win') drawWin();
    else if (screen === 'lose') drawLose();
    else if (screen === 'sheet') drawSheet();
    else if (screen === 'parent') drawParent();
    else if (screen === 'parentMenu') drawParentMenu();
    else if (screen === 'sleep') drawSleep();
    else if (screen === 'wipe' && wipe) drawWipe();
    drawFx(menuFx);
    ctx.restore();
  }

  function tick(dt) {
    T += dt;
    if (screen === 'play' && G && !G.paused && !SHOT) update(dt);
    else if (G && (screen === 'win' || screen === 'lose')) G.fx = updateFx(G.fx, dt);
    menuFx = updateFx(menuFx, dt);
    if (screen === 'wheel' && !SHOT) tickWheel(dt);
    tickTimer(dt);
    if (press && screen === 'title' && T - press.t >= HOLD) { press = null; openGate(); }
    if ((screen === 'title' || screen === 'map' || screen === 'worlds' || screen === 'bosses' || screen === 'wheel') && Snd.musicWanted) Snd.music(false);
  }

  let last = performance.now();
  function frame(now) {
    const rb = document.getElementById('inner').getBoundingClientRect();
    if (Math.abs(Math.round(rb.width * dpr) - cv.width) > 1 || Math.abs(Math.round(rb.height * dpr) - cv.height) > 1) layout();
    const dt = Math.min(0.05, Math.max(0, (now - last) / 1000));
    last = now;
    tick(dt);
    draw();
    requestAnimationFrame(frame);
  }

  // ---------- Test & Vorschau (nur für die Entwicklung) ----------
  function drawSheet() {
    ctx.fillStyle = '#e8f4ff'; ctx.fillRect(0, 0, W, H);
    let x = 10, y = 10, rowH = 0;
    for (const n of SPR.names.slice(+(qs.get('from') || 0))) {
      const c0 = SPR.get(n, 1), sc = c0.uw > 24 ? 2 : 3, c = SPR.get(n, sc * scale);
      if (x + c.uw * sc > W - 10) { x = 10; y += rowH + 14; rowH = 0; }
      ctx.drawImage(c, x, y, c.uw * sc, c.uh * sc);
      txt(n, x + c.uw * sc / 2, y + c.uh * sc + 6, 7, '#333', 'center', null);
      x += c.uw * sc + 10; rowH = Math.max(rowH, c.uh * sc);
    }
  }

  function goodBot() {
    for (const a of G.animals) if (a.carrot) rescue(a);
    for (const s of G.suns) collectSun(s);
    for (const k of G.rocks) if (k.landed) collectRock(k);
    for (const k of G.drops) if (k.landed) collectDrop(k);
    const P = G.L.plants, has = (t) => P.includes(t);
    const tryP = (t, r, c) => has(t) && !G.grid[r][c] && canPlace(t) && placePlant(t, r, c);
    const cnt = (r, t) => G.grid[r].filter((p) => p && p.type === t).length;
    const threat = [...new Set(G.animals.filter(active).map((a) => a.row))];
    for (const r of threat) if (!cnt(r, 'schnapp') && tryP('schnapp', r, 1)) return;
    const act = G.animals.filter((a) => active(a) && a.x < fieldR());
    if (act.length >= 5) for (let r = 0; r < LANES; r++) for (let c = 4; c < G.cols; c++) if (tryP('atompilz', r, c)) return;
    for (const a of act) {
      const near = act.filter((b) => Math.abs(b.row - a.row) <= 1 && Math.abs(b.x - a.x) < CELL * 1.5).length;
      const c = Math.max(0, Math.min(G.cols - 1, Math.floor((a.x - FX) / CELL)));
      if (near >= 2 && (tryP('kirsche', a.row, c) || (!G.volc && tryP('wasserbombe', a.row, c)))) return;
    }
    for (const r of threat) if (G.animals.some((a) => a.row === r && a.type === 'maulwurf') && !cnt(r, 'doppel') && tryP('doppel', r, 3)) return;
    const SUN = P.find((t) => PLANTS[t].role === 'sun');
    const flowers = G.grid.flat().filter((p) => p && p.type === SUN).length;
    if (flowers < Math.min(LANES, 4)) for (let r = 0; r < LANES; r++) if (tryP(SUN, r, 0)) return;
    const v = G.volc;
    if (v && !v.out) {
      const need = !v.sentBomb ? 'wasserbombe' : !v.sentPilz ? 'wasserpilz' : null;
      if (need) { for (let r = 0; r < LANES; r++) if (tryP(need, r, G.cols - 2)) return; if (G.cd[need] <= 0 || !G.cd[need]) return; }
    }
    for (const r of threat) {
      if (!cnt(r, 'blubber') && tryP('blubber', r, 2)) return;
      if (!cnt(r, 'frostblume') && tryP('frostblume', r, 2)) return;
      if (!cnt(r, 'kokoskanone') && tryP('kokoskanone', r, 2)) return;
      if (!cnt(r, 'seestern') && tryP('seestern', r, 2)) return;
      if (!cnt(r, 'spritzlilie') && tryP('spritzlilie', r, 2)) return;
      if (!cnt(r, 'superblume') && tryP('superblume', r, 2)) return;
      if (!cnt(r, 'ananaswerfer') && tryP('ananaswerfer', r, 3)) return;
      if (!cnt(r, 'ranke') && tryP('ranke', r, 2)) return;
      if (!cnt(r, 'blitzblume') && tryP('blitzblume', r, 2)) return;
      if (!cnt(r, 'zuckerwerfer') && tryP('zuckerwerfer', r, 3)) return;
      if (!cnt(r, 'zaubertulpe') && tryP('zaubertulpe', r, 2)) return;
      if (!cnt(r, 'mampfi') && tryP('mampfi', r, 3)) return;
      if (!cnt(r, 'kaktus') && G.animals.some((a) => a.row === r && active(a) && ANIMALS[a.type].hp >= 8) && tryP('kaktus', r, 5)) return;
    }
    for (let r = 0; r < LANES; r++) if (!cnt(r, 'schnapp') && tryP('schnapp', r, 1)) return;
    for (let r = 0; r < LANES; r++) if (cnt(r, 'schnapp') < 2 && tryP('schnapp', r, 2)) return;
  }
  goodBot.every = 0.5;
  // "Kind": reagiert langsam, platziert eher zufällig, nutzt nur Sonnenblume + Schnapp (+ manchmal andere)
  function kidBot() {
    // ein Kind erwischt den (ab „Normal“ schnellen, zickzackenden) Dieb nicht immer
    for (const a of G.animals) if (canRescue(a) && Math.random() < (G.df.thief === 'easy' ? 0.4 : 0.25)) rescue(a);
    for (const s of G.suns) if (Math.random() < 0.7) collectSun(s);
    for (const k of G.rocks) if (k.landed && Math.random() < 0.4) collectRock(k);
    for (const k of G.drops) if (k.landed && Math.random() < 0.4) collectDrop(k);
    const SUN = G.L.plants.find((t) => PLANTS[t].role === 'sun');
    const flowers = G.grid.flat().filter((p) => p && p.type === SUN).length;
    const r = Math.floor(Math.random() * LANES);
    if (flowers < 2 && canPlace(SUN)) { placePlant(SUN, r, 0); return; }
    const threat = G.animals.filter(active).map((a) => a.row);
    const row = threat.length && Math.random() < 0.6 ? threat[Math.floor(Math.random() * threat.length)] : r;
    const extra = G.L.plants.filter((t) => t !== SUN && t !== 'schnapp');
    if (extra.length && Math.random() < 0.25) { const t = extra[Math.floor(Math.random() * extra.length)]; if (canPlace(t)) { placePlant(t, row, 2 + Math.floor(Math.random() * 3)); return; } }
    if (canPlace('schnapp')) placePlant('schnapp', row, 1 + Math.floor(Math.random() * 3));
  }
  kidBot.every = 3;

  function simLevel(n, bot) {
    startLevel(n);
    let t = 0, act = 0;
    const step = 1 / 30;
    while (!G.result && t < 900) {
      act -= step;
      if (act <= 0) { bot(); act = bot.every; }
      update(step);
      t += step;
    }
    return { result: G.result || 'timeout', lives: G.lives, time: Math.round(t) };
  }

  function runTests() {
    W = 480; COLS = 8;
    const out = [], runs = +(qs.get('runs') || 6);
    const [lo, hi] = (qs.get('lv') || '1-' + NL).split('-').map(Number);
    out.push('Lanes: ' + LANES + ', Spalten: ' + COLS + ', Läufe je Level: ' + runs + ', Stufe: ' + DF().name);
    const sum = { gut: [0, 0, 0, 0], kind: [0, 0, 0, 0] };   // Siege, Läufe, Karotten, Boss-Siege
    for (let n = lo - 1; n < Math.min(hi, LEVELS.length); n++) {
      for (const [name, bot] of [['gut', goodBot], ['kind', kidBot]]) {
        let wins = 0, lives = 0, time = 0;
        for (let i = 0; i < runs; i++) { const r = simLevel(n, bot); if (r.result === 'win') wins++; lives += r.lives; time += r.time; }
        const S = sum[name]; S[0] += wins; S[1] += runs; S[2] += lives;
        out.push('Level ' + String(n + 1).padStart(2) + ' ' + name.padEnd(5) + ' gewonnen ' + wins + '/' + runs + '  Ø Karotten ' + (lives / runs).toFixed(1) + '  Ø Dauer ' + Math.round(time / runs) + 's' + (LEVELS[n].boss ? '  (Boss)' : ''));
      }
    }
    for (const k in sum) out.unshift('Summe ' + k + ': ' + sum[k][0] + '/' + sum[k][1] + ' Siege (' + Math.round(100 * sum[k][0] / sum[k][1]) + ' %), Ø Karotten ' + (sum[k][2] / sum[k][1]).toFixed(2));
    out.push('Fehler: ' + (window.__errors.length ? window.__errors.join(' | ') : 'keine'));
    const el = document.getElementById('out');
    el.textContent = out.join('\n'); el.style.display = 'block';
  }

  function setupShot(kind) {
    const lvl = Math.max(0, (+qs.get('level') || 1) - 1);
    save.max = +(qs.get('max') || 7); save.stars = [3, 3, 2, 3, 1, 2, 3, 3, 2, 3, 2, 1]; padSave();
    for (let i = save.max - 1; i < NL; i++) save.stars[i] = 0;
    mapWorld = +(qs.get('world') || 1) - 1;
    if (qs.has('secret')) save.secret = qs.get('secret') === '1';
    if (kind === 'title') screen = 'title';
    else if (kind === 'map') screen = 'map';
    else if (kind === 'worlds') screen = 'worlds';
    else if (kind === 'bosses') screen = 'bosses';
    else if (kind === 'wheel') {
      openWheel();
      const sp = +(qs.get('spin') || 0);   // 0 = vor dem Drehen, 0..2.2 = mitten drin, 9 = fertig
      if (sp > 0) { spinWheel(); tickWheel(Math.min(sp, 2.2)); }
    }
    else if (kind === 'locked') { openGate(); save.gateLock = Date.now() + 42000; }
    else if (kind === 'sheet') screen = 'sheet';
    else if (kind === 'parent') openGate();
    else if (kind === 'unlock') { save.max = 3; unlockAll(); }
    else if (kind === 'sleep') { save.sleepUntil = Date.now() + 42 * 60000; screen = 'sleep'; }
    else if (kind === 'pmenu') { gate = { back: qs.has('slept') ? 'sleep' : 'title' }; save.limit = 20; save.used = 13 * 60; if (qs.has('slept')) save.sleepUntil = Date.now() + 42 * 60000; screen = 'parentMenu'; }
    else if (kind === 'wipe') {
      startWipe(qs.get('fig') || 'drache', () => { screen = 'map'; });
      const n = +(qs.get('strokes') || 3);
      for (let s = 0; s < n && !wipe.done; s++) { wipe.last = null; for (let i = 0; i <= 40; i++) wipeAt(wipe.x0 + wipe.dw * i / 40, wipe.y0 + wipe.dh * (0.1 + s * 0.12) + Math.sin(i * 0.5) * 8); }
    }
    else if (kind === 'hold') { screen = 'title'; press = { t: -1.2 }; }
    else if (kind === 'taps') {
      // simuliert 5 echte Fingertipps auf die Sonne
      screen = 'title';
      const r = cv.getBoundingClientRect();
      const cx = (SUN_X() * scale + offX) / dpr + r.left, cy = SUN_Y * scale / dpr + r.top;
      for (let i = 0; i < 5; i++) {
        cv.dispatchEvent(new PointerEvent('pointerdown', { clientX: cx, clientY: cy, bubbles: true, cancelable: true }));
        cv.dispatchEvent(new PointerEvent('pointerup', { clientX: cx, clientY: cy, bubbles: true }));
      }
    }
    else if (kind === 'intro') { introLevel = lvl; mapWorld = worldOf(lvl); introList = LEVELS[lvl].intro.slice(); introIdx = +(qs.get('idx') || 0); screen = 'intro'; }
    else {
      if (kind === 'tut') save.stars[0] = 0;
      startLevel(lvl);
      if (kind === 'tut') { G.time = 0.5; return; }
      G.tut = -1;
      const secs = +(qs.get('t') || 45);
      for (let t = 0, act = 0; t < secs && !G.result; t += 1 / 30) { act -= 1 / 30; if (act <= 0) { goodBot(); act = 0.5; } update(1 / 30); }
      screen = 'play';
      G.result = null;
      if (kind === 'pause') G.paused = true;
      if (kind === 'win') { G.result = 'win'; G.stars = 2; screen = 'win'; endTime = -5; G.level = +(qs.get('level') || 1) - 1; }
      if (kind === 'lose') { G.result = 'lose'; screen = 'lose'; }
      if (qs.has('sel')) G.sel = qs.get('sel');
      if (qs.has('place')) {
        const t = qs.get('place'), r = Math.floor(LANES / 2);
        let c = 4; while (c < G.cols - 1 && G.grid[r][c]) c++;
        if (G.grid[r][c]) G.grid[r][c] = null;
        G.sun = 999; G.cd[t] = 0;
        for (let i = 0; i < 4; i++) G.animals.push({ type: ['hase', 'schnecke', 'raupe', 'waschbaer'][i], row: Math.max(0, Math.min(LANES - 1, r - 1 + (i % 3))), x: cellX(c) + 10 + i * 12, hp: 4, max: 4, state: 'walk', t: i, slowT: 0, y: 0, rot: 0, flash: 0, flip: false, eatS: 0, popX: 0 });
        placePlant(t, r, c);
        const after = +(qs.get('after') || 0);
        for (let tt = 0; tt < after; tt += 1 / 30) update(1 / 30);
        G.result = null; screen = 'play';
      }
    }
  }

  // ---------- Start ----------
  layout();
  if (TEST) { runTests(); return; }
  if (SHOT) setupShot(SHOT);
  requestAnimationFrame(frame);
  if ('serviceWorker' in navigator && location.protocol.startsWith('http') && !SHOT) {
    navigator.serviceWorker.register('sw.js').catch(() => {});
  }
})();
