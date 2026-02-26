// ============================================================
// THE WHEEL OF ASCENSION — game.js
// Full game logic (port of cheese_adventure.py)
// ============================================================

'use strict';

// ============================================================
// CONSTANTS
// ============================================================

const TITLE = `
 _____ _  _ ___    _      _ _  _ ___ ___ _
|_   _| || | __|  \\ \\    / / || | __| __| |
  | | | __ | _|    \\ \\/\\/ /| __ | _|| _|| |__
  |_| |_||_|___|    \\_/\\_/ |_||_|___|___|____|

      O F   A S C E N S I O N

  A Text Adventure of Cheese and Consequence
  ~~~ Type HELP for commands ~~~
`.trim();

const INTRO = `
You are a Curd Seeker.

Not a warrior. Not a wizard. Just someone who really, really cares about cheese. The legendary WHEEL OF ASCENSION — a mythical artifact said to grant perfect snacks forever — has vanished from the Grand Dairy and been hidden somewhere in the Fromage Depths.

You have been dispatched to recover it. Your qualifications are unclear. Your commitment is absolute.

Your quest begins in a damp cellar that smells like someone aged hope in it and then forgot to come back.

Type HELP for commands. Type LOOK to see where you are.
`.trim();

const AMBIENT = [
  'Somewhere in the distance, a wheel rolls.',
  'You hear the faint sound of something being grated.',
  'A whiff of aged cheese drifts past.',
  'The humidity is, somehow, cheesy.',
  'You briefly wonder what "pasteurized" really means.',
  'A drop of something yellow falls from the ceiling.',
  'In the distance, a rat laughs knowingly.',
  'You feel watched by something dairy.',
];

const FALLBACKS = [
  'That is not a good idea, even by cheese standards.',
  'The Depths of Fromage do not respond to that command.',
  'You attempt this with great conviction. Nothing happens.',
  'The cheese regards your input with polite incomprehension.',
  'A hollow sound echoes. Nothing changes.',
  "That's not something a Curd Seeker does. (Or: not here, anyway.)",
  'A faint creak suggests the universe found that mildly amusing.',
];

// ============================================================
// ROOM DATA
// ============================================================
// To add a room: add an entry here and wire up exits in adjacent rooms.

function makeRooms() {
  return {
    cellar: {
      name: 'The Cellar Entrance',
      desc: 'A damp stone cellar that smells of brine and ambition. Wooden shelves line the walls, mostly empty except for dust and a small wheel of wax. A heavy oak door stands to the north. To the east, a passage descends into soggy darkness. A rickety ladder leads up to a trapdoor in the ceiling.',
      exits: { north: 'cathedral_foyer', east: 'brie_bog', up: 'merchant_stall' },
      items: ['wax_wheel', 'old_knife'],
    },
    merchant_stall: {
      name: "The Merchant's Stall",
      desc: "You emerge through a trapdoor into a cramped market stall smelling of commerce and low-level anxiety. A nervous man in a cheese-stained apron paces behind a wooden counter. Various wedges sit under glass beneath a sign reading 'NO SAMPLES. YES I MEAN YOU.' A ladder leads back down.",
      exits: { down: 'cellar' },
      items: ['glass_case'],
      npc: 'merchant',
    },
    cathedral_foyer: {
      name: 'Cathedral of Aged Wheels — Foyer',
      desc: 'Soaring arches of yellowed stone rise above you, carved to resemble stacked wheels of cheese. The air is reverent and faintly moldy. Brass plaques name great cheeses of history. A corridor leads west into the nave. South returns to the cellar. A cheese monk kneels at a small shrine in the corner.',
      exits: { south: 'cellar', west: 'cathedral_nave' },
      items: ['brass_plaque'],
      npc: 'monk',
    },
    cathedral_nave: {
      name: 'Cathedral of Aged Wheels — Nave',
      desc: "The nave stretches before you, paved in alternating white and yellow stone. Three enormous brass bells hang from the vaulted ceiling, each engraved with a name: GOUDA, BRIE, and EMMENTAL. A rope hangs from each. The foyer lies east. A locked door to the west bears the inscription: 'Only those who ring in order shall pass.'",
      exits: { east: 'cathedral_foyer', west: 'rind_library' },
      items: ['bell_rope_gouda', 'bell_rope_brie', 'bell_rope_emmental'],
    },
    rind_library: {
      name: 'The Rind Library',
      desc: "Floor-to-ceiling shelves hold thousands of wax-sealed scrolls, each labeled with a cheese variety. Reading lamps cast a warm amber glow. A large reference desk holds an enormous open book: 'The Compleat Lexicon of Rinds.' The nave is to the east, and a narrow gap in the shelves leads south.",
      exits: { east: 'cathedral_nave', south: 'cracker_causeway' },
      items: ['rind_lexicon', 'parmesan_shard'],
    },
    cracker_causeway: {
      name: 'The Cracker Causeway',
      desc: "A long bridge made entirely of giant crackers spans a deep chasm. They creak ominously underfoot. A sign reads: 'WEIGHT LIMIT: 1 CHEESE UNIT. Violators will be crumbled.' The library is to the north. The far side leads east.",
      exits: { north: 'rind_library', east: 'blue_vein_grotto' },
      items: [],
    },
    brie_bog: {
      name: 'The Brie Bog',
      desc: 'A wide, soft swamp of warm brie stretches before you, gurgling pleasantly but looking absolutely impassable. The surface ripples with a gentle dairy current. A rotting plank lies half-submerged at the edge. The cellar is back to the west.',
      exits: { west: 'cellar' },
      items: ['rotting_plank', 'brie_wedge'],
    },
    bog_south: {
      name: 'Brie Bog — Southern Shore',
      desc: 'The southern shore of the Brie Bog. The soft cheese stretches back north. The warm glow of the Fondue Caverns lies to the south. The makeshift plank bridge sags gently behind you.',
      exits: { south: 'fondue_caverns', north: 'brie_bog' },
      items: [],
    },
    fondue_caverns: {
      name: 'The Fondue Caverns',
      desc: 'A vast underground cavern lit by rivers of slowly flowing fondue. The walls glisten with condensed dairy. It is warm — uncomfortably warm. Passages lead west to the Blue Vein Grotto and north back toward the bog. An iron door to the east bears a melted-cheese keyhole.',
      exits: { north: 'bog_south', west: 'blue_vein_grotto', east: 'waxworks_vault' },
      items: ['fondue_torch', 'gouda_chunk'],
    },
    blue_vein_grotto: {
      name: 'The Blue Vein Grotto',
      desc: 'Walls of blue-veined stone pulse with a faint, spore-like glow. The air is thick with the sharp, eye-watering smell of very aged blue cheese. It is beautiful and horrible simultaneously. Passages lead east to the Fondue Caverns and west to the Cracker Causeway. A tunnel winds north.',
      exits: { east: 'fondue_caverns', west: 'cracker_causeway', north: 'rat_court' },
      items: ['blue_cheese_crumb', 'nose_plug'],
    },
    rat_court: {
      name: 'The Rat Court',
      desc: "A grand subterranean courtroom built to a scale that assumes you are much smaller. Hundreds of rats sit in gallery pews, chittering with legal interest. At the front, an enormous rat in a tiny powdered wig sits behind a bench. A sign reads: 'RAT COURT. All cheese disputes heard. Fees negotiable.' The grotto is south.",
      exits: { south: 'blue_vein_grotto', north: 'waxworks_vault' },
      items: ['rat_scroll'],
      npc: 'rat_barrister',
    },
    waxworks_vault: {
      name: 'The Waxworks Vault',
      desc: 'A circular chamber whose walls are embedded with thousands of wax seals from cheeses throughout history. In the center stands a plinth bearing a locked iron chest. The chest has three indentations on its lid: a sun, a moon, and a star. The vault connects south to the Rat Court and west to the Fondue Caverns.',
      exits: { south: 'rat_court', west: 'fondue_caverns', north: 'ascension_platter' },
      items: ['iron_chest'],
    },
    ascension_platter: {
      name: 'The Ascension Platter',
      desc: 'A perfectly circular chamber with walls of pure white marble, lit by an unknown golden light. In the center, on a raised platter of hammered silver, sits a space where something magnificent once rested — and could again. The air smells of every good cheese you have ever encountered, combined into something transcendent. The vault is to the south.',
      exits: { south: 'waxworks_vault' },
      items: [],
    },
    // SECRET ROOM — revealed by searching shelves in the Rind Library
    secret_nook: {
      name: "The Cheesemaker's Nook",
      desc: 'A tiny hidden room behind a false shelf. Dusty tools line the walls — cheese molds, brine vats, aging hooks. A faded portrait shows a stern person holding a wheel of cheese like a sacred relic. On a small table sits a linen-wrapped parcel and a handwritten note.',
      exits: { out: 'rind_library' },
      items: ['ancient_parcel', 'cheesemaker_note'],
      secret: true,
    },
  };
}

// ============================================================
// ITEM DATA
// ============================================================
// To add an item: add entry here, then add its id to a room's items array.

const ITEMS = {
  wax_wheel: {
    name: 'wax wheel',
    desc: "A small wheel of cheese encased in red wax. Decorative more than edible, though you've eaten worse.",
    portable: true, edible: false, weight: 1,
    useText: 'You rub the wax wheel. Nothing happens, but it feels satisfying. Try using it ON something.',
  },
  old_knife: {
    name: 'old knife',
    desc: "A short, slightly rusty cheese knife. It's seen better wheels. Still sharp enough to cut through wax.",
    portable: true, edible: false, weight: 0,
    useText: 'You brandish the knife dramatically. Try: USE KNIFE ON WAX WHEEL.',
  },
  glass_case: {
    name: 'glass case',
    desc: 'A locked glass case containing an assortment of fine cheeses. The merchant hovers nearby.',
    portable: false, edible: false, weight: 10,
  },
  brass_plaque: {
    name: 'brass plaque',
    desc: "The plaque reads: 'In memoriam: The Great Stinking Bishop Incident of 1887. We do not speak of it.'",
    portable: false, edible: false, weight: 10,
  },
  bell_rope_gouda: {
    name: 'gouda rope',
    desc: 'A thick rope hanging from the GOUDA bell.',
    portable: false, edible: false, weight: 0,
  },
  bell_rope_brie: {
    name: 'brie rope',
    desc: 'A velvet rope hanging from the BRIE bell.',
    portable: false, edible: false, weight: 0,
  },
  bell_rope_emmental: {
    name: 'emmental rope',
    desc: 'A braided rope hanging from the EMMENTAL bell.',
    portable: false, edible: false, weight: 0,
  },
  rind_lexicon: {
    name: 'Rind Lexicon',
    desc: "The Compleat Lexicon of Rinds. Enormous. You find the entry for Cathedral Bells: 'The correct order of pealing, as established by the First Council of Fromage: BRIE, then EMMENTAL, then GOUDA. Any other order is heresy and probably sticky.'",
    portable: false, edible: false, weight: 10,
  },
  parmesan_shard: {
    name: 'parmesan shard',
    desc: 'A sharp shard of aged parmesan. Dense as a rock, twice as hard. Could break or pry things.',
    portable: true, edible: true, weight: 0,
    eatText: 'You eat the parmesan shard. Intensely savory. It takes fifteen minutes to fully chew. Your jaw is tired but your soul is nourished.',
  },
  rotting_plank: {
    name: 'rotting plank',
    desc: 'A long, slightly soggy wooden plank. Not glamorous, but it could bridge a small gap.',
    portable: true, edible: false, weight: 2,
  },
  brie_wedge: {
    name: 'brie wedge',
    desc: 'A generous wedge of ripe brie. Creamy, pungent, inexplicably warm. The white rind is impeccable.',
    portable: true, edible: true, weight: 0,
    eatText: 'You eat the brie wedge. It is transcendently delicious. You stand there feeling briefly validated as a person.',
  },
  fondue_torch: {
    name: 'fondue torch',
    desc: 'A torch whose flame smells faintly of gruyere. Provides light and enough heat to melt most wax.',
    portable: true, edible: false, weight: 1,
    useText: 'You hold the torch aloft. The warm light illuminates the area.',
  },
  gouda_chunk: {
    name: 'gouda chunk',
    desc: 'A hefty chunk of aged gouda with a thick wax rind. Heavy and satisfying.',
    portable: true, edible: true, weight: 2,
    eatText: 'You eat the gouda chunk. Nutty, caramelly, deeply correct. You feel heavier in the best way.',
  },
  sun_cheese: {
    name: 'sun cheese',
    desc: 'A golden, rounded chunk of cheese that radiates warmth. Unmistakably solar in character.',
    portable: true, edible: true, weight: 1,
    eatText: 'You eat the sun cheese. You feel warm all over and faintly luminous. This was probably not meant to be eaten.',
  },
  blue_cheese_crumb: {
    name: 'blue cheese crumb',
    desc: 'A crumble of intensely pungent blue cheese. The smell alone could clear a room — or unblock a puzzle.',
    portable: true, edible: true, weight: 0,
    eatText: 'You eat the blue cheese crumb. Your sinuses immediately attempt to leave your body. You are fine. Mostly.',
  },
  nose_plug: {
    name: 'nose plug',
    desc: 'A small cork nose plug on a string. Perfect for navigating environments of intense odor.',
    portable: true, edible: false, weight: 0,
    useText: 'You insert the nose plug. The world becomes blessedly odorless.',
  },
  star_cheese: {
    name: 'star cheese',
    desc: 'A small, crystalline wedge of hard cheese with a sharp, astral smell. It sparkles faintly in low light.',
    portable: true, edible: true, weight: 0,
    eatText: 'You eat the star cheese. Sharp and startling, like eating ambition. You briefly see the cosmos. Then it passes.',
  },
  rat_scroll: {
    name: 'rat scroll',
    desc: "A tiny scroll on the bench: 'THE COURT OF CHEESE acknowledges that passage through the Vault requires proof of cheese lineage OR one item of significant dairy value. The Barrister will accept a fine aged specimen in lieu of credentials.'",
    portable: true, edible: false, weight: 0,
  },
  iron_chest: {
    name: 'iron chest',
    desc: 'A heavy iron chest on a plinth. Three symbols: a sun, a moon, and a star. Each has a small indentation.',
    portable: false, edible: false, weight: 10,
  },
  wheel_of_ascension: {
    name: 'Wheel of Ascension',
    desc: 'The legendary Wheel of Ascension. Perfectly round, perfectly aged, radiating a golden warmth that makes you feel impossibly at home. The rind is inscribed with the names of every great cheese that ever lived.',
    portable: true, edible: false, weight: 1,
    useText: 'You hold the Wheel of Ascension aloft. Golden light pours from it. This is what you came for.',
  },
  ancient_parcel: {
    name: 'ancient parcel',
    desc: 'A linen-wrapped parcel tied with twine. Very old. Smells extraordinary.',
    portable: true, edible: false, weight: 1,
  },
  cheesemaker_note: {
    name: "cheesemaker's note",
    desc: "A handwritten note: 'To whoever finds this — the chest in the Vault opens when you place the Sun Cheese, Moon Cheese, and Star Cheese in their proper positions. The Sun Cheese is golden and warm. The Moon Cheese is pale and crescent-shaped. The Star Cheese is crystalline and sharp. I hid them across the Depths. Good luck.' — M.F.",
    portable: true, edible: false, weight: 0,
  },
  monks_medallion: {
    name: "monk's medallion",
    desc: 'A brass medallion bearing the Cathedral seal. Smells faintly of incense and aged gouda. Official-looking.',
    portable: true, edible: false, weight: 0,
  },
  crescent_cheese: {
    name: 'crescent cheese',
    desc: 'A pale, crescent-shaped wedge of soft white cheese. It has a cool, luminous quality — like moonlight if moonlight were delicious.',
    portable: true, edible: true, weight: 0,
    eatText: 'You eat the crescent cheese. You feel contemplative and slightly romantic. Also still hungry.',
  },
};

// ============================================================
// NPC DATA
// ============================================================

function makeNPCs() {
  return {
    merchant: {
      name: 'Merchant Frombert',
      desc: 'A nervous man in a cheese-stained apron who eyes your hands suspiciously.',
      state: 0,
      lines: {
        0: "'Welcome,' he says, not sounding welcoming. 'I have fine cheeses. You can't have any. Unless...' He eyes you. 'You wouldn't happen to have something official? A medallion perhaps? I've been expecting an inspector from the Cathedral.'",
        1: "Frombert leans in. 'Between us — the Rat Court has been pressuring me for a bribe. I can't pay. If you sorted them out... I'd have something for you. Something rare. Moon cheese.'",
        2: "'You've been a great help,' Frombert says, marginally less nervous. 'Here.' He produces a crescent-shaped cheese. 'Moon cheese. Very rare. Try not to eat it — though honestly, I don't know what you're doing down there.'",
      },
    },
    monk: {
      name: 'Brother Caillé',
      desc: 'A serene cheese monk in a saffron robe, kneeling at a small shrine.',
      state: 0,
      lines: {
        0: "Brother Caillé opens one eye. 'Seeker. You have the look of one who has not yet tasted the deeper rinds.' He rises. 'The Cathedral bells must be rung in the ancient order. The Lexicon in the Library holds the sequence. Ring correctly, and the western door opens.' He closes his eye.",
        1: "'The bells have spoken truly,' he says without opening his eyes. 'You may proceed.' A pause. 'Take this. It belonged to my predecessor, who ventured into the Depths and came back smelling entirely of fondue. He said it might be useful.' He holds out a medallion.",
      },
    },
    rat_barrister: {
      name: 'Reginald Whisklaw III, Barrister-at-Rind',
      desc: 'An enormous rat in a powdered wig and tiny robes. Enormously self-important.',
      state: 0,
      lines: {
        0: "'HARRUMPH,' says Whisklaw. 'This court is in session! You wish to pass to the Vault? Then present credentials: a Cathedral medallion, OR a specimen of aged dairy deemed acceptable by this court.' He adjusts his wig. 'We also accept bribes. Officially, we do not.'",
        1: "'Very well,' says Whisklaw, accepting the offering. 'The court finds in your favor. Passage is granted.' He bangs a tiny gavel. The gallery applauds with their tails. 'Personal note: excellent choice of dairy.'",
      },
    },
  };
}

// ============================================================
// GAME STATE
// ============================================================

class GameState {
  constructor() {
    this.rooms = makeRooms();
    this.npcs = makeNPCs();
    this.currentRoom = 'cellar';
    this.inventory = [];
    this.score = 0;
    this.turns = 0;
    this.visited = new Set(['cellar']);
    this.flags = {
      plankPlaced: false,
      bellsRung: [],
      libraryDoorOpen: false,
      vaultPassageOpen: false,
      chestOpen: false,
      gameWon: false,
      trueEnding: false,
      gotMedallion: false,
      ratPaid: false,
      wearingNosePlug: false,
      fondueRevealed: false,
      secretFound: false,
      waxCluFound: false,
      vaultPlaced: { sun: false, moon: false, star: false },
      deathCount: 0,
      hintsUsed: 0,
    };
    // item_id -> roomId | 'inventory' | 'gone'
    this.itemLocs = {};
    this._initItemLocs();
  }

  _initItemLocs() {
    for (const [roomId, room] of Object.entries(this.rooms)) {
      for (const itemId of (room.items || [])) {
        this.itemLocs[itemId] = roomId;
      }
    }
    for (const itemId of Object.keys(ITEMS)) {
      if (!(itemId in this.itemLocs)) {
        this.itemLocs[itemId] = 'gone';
      }
    }
  }

  roomItems() {
    return Object.entries(this.itemLocs)
      .filter(([, loc]) => loc === this.currentRoom)
      .map(([id]) => id);
  }

  inRoom(itemId) { return this.itemLocs[itemId] === this.currentRoom; }
  inInv(itemId) { return this.inventory.includes(itemId); }
  accessible(itemId) { return this.inInv(itemId) || this.inRoom(itemId); }

  takeItem(itemId) {
    this.itemLocs[itemId] = 'inventory';
    this.inventory.push(itemId);
  }

  dropToRoom(itemId) {
    this.inventory = this.inventory.filter(i => i !== itemId);
    this.itemLocs[itemId] = this.currentRoom;
  }

  removeItem(itemId) {
    this.inventory = this.inventory.filter(i => i !== itemId);
    this.itemLocs[itemId] = 'gone';
  }

  placeItem(itemId, roomId) {
    this.itemLocs[itemId] = roomId;
  }

  addScore(pts) { this.score += pts; }

  carryWeight() {
    return this.inventory.reduce((sum, id) => sum + (ITEMS[id]?.weight || 0), 0);
  }

  toJSON() {
    return {
      currentRoom: this.currentRoom,
      inventory: this.inventory,
      score: this.score,
      turns: this.turns,
      visited: [...this.visited],
      flags: this.flags,
      itemLocs: this.itemLocs,
      npcStates: Object.fromEntries(Object.entries(this.npcs).map(([k, v]) => [k, v.state])),
      roomExits: Object.fromEntries(Object.entries(this.rooms).map(([k, v]) => [k, { ...v.exits }])),
    };
  }

  static fromJSON(data) {
    const s = new GameState();
    s.currentRoom = data.currentRoom;
    s.inventory = data.inventory;
    s.score = data.score;
    s.turns = data.turns;
    s.visited = new Set(data.visited);
    s.flags = data.flags;
    s.itemLocs = data.itemLocs;
    for (const [k, v] of Object.entries(data.npcStates)) {
      if (s.npcs[k]) s.npcs[k].state = v;
    }
    for (const [r, exits] of Object.entries(data.roomExits)) {
      if (s.rooms[r]) s.rooms[r].exits = exits;
    }
    return s;
  }
}

// ============================================================
// OUTPUT / UI
// ============================================================

const screen = document.getElementById('screen');
const statusBar = document.getElementById('status-bar');

function appendLine(text, cls = '') {
  const div = document.createElement('div');
  div.className = 'output-line' + (cls ? ' ' + cls : '');
  div.textContent = text;
  screen.appendChild(div);
}

function appendBlank() {
  screen.appendChild(document.createElement('div'));
}

function say(text, cls = '') {
  const lines = String(text).split('\n');
  for (const line of lines) {
    appendLine(line, cls);
  }
  appendBlank();
}

function header(text) {
  appendBlank();
  appendLine('='.repeat(66), 'hr-line');
  appendLine('  ' + text, 'header-line');
  appendLine('='.repeat(66), 'hr-line');
  appendBlank();
}

function hr() {
  appendLine('-'.repeat(66), 'hr-line');
}

function sayArt(lines, cls = 'art') {
  for (const line of lines) appendLine(line, 'output-line ' + cls);
  appendBlank();
}

// ============================================================
// ASCII ART DATA
// ============================================================

const ROOM_ART = {
  cellar: { cls: 'art-dim', lines: [
    '  _ _ _ _ _ _ _ _ _ _ _ _ _',
    ' |_|_|_|_|_|_|_|_|_|_|_|_|_|  <- dusty shelves',
    ' |                  |||      |',
    ' |   ( wax )    ====|||      |',
    ' |__________[N: OAK DOOR]___|',
  ]},
  merchant_stall: { cls: 'art', lines: [
    '  _________________________________',
    ' |  NO SAMPLES.  YES.  YOU.       |',
    ' |=================================|',
    ' |  [ brie ]  [ gouda ]  [ ??? ]  |',
    ' |  [  glass  case  —  locked   ] |',
    ' |_________________________________|',
    '       ( Frombert paces anxiously )',
  ]},
  cathedral_foyer: { cls: 'art-silver', lines: [
    '     /\\        /\\        /\\',
    '    /  \\      /  \\      /  \\',
    '   / /\\ \\    /    \\    / /\\ \\',
    '  /_/  \\_\\  / ARCH \\  /_/  \\_\\',
    '  ||       ||[SHRINE]||  monk ||',
    '  ||_______||________|________|',
  ]},
  cathedral_nave: { cls: 'art-silver', lines: [
    '    [  BRIE  ]   [EMMENTAL]   [ GOUDA ]',
    '        |            |            |',
    '       ~~~          ~~~          ~~~',
    '  ================================================',
    '  ||                                            ||',
    '  ||          [  LOCKED DOOR  W  ]              ||',
    '  ================================================',
  ]},
  rind_library: { cls: 'art', lines: [
    '  ||||||||||||||||||||||||||||||||||||',
    '  |oooo|oooo|oooo|oooo|oooo|oooo|oo|  <- scrolls',
    '  |oooo|oooo|oooo|oooo|oooo|oooo|oo|',
    '  |         ._____________.         |',
    '  |         |   LEXICON   |         |',
    '  |_________|_____________|_________|',
  ]},
  cracker_causeway: { cls: 'art', lines: [
    '  [LIBRARY N]                  [GROTTO E]',
    '  ==========|               |===========',
    '  C R A C K |               | C R A C K',
    '  ==========|               |===========',
    '             \\             /',
    '              ~ ~ ~ ~ ~ ~ ~',
    '                  CHASM',
  ]},
  brie_bog: { cls: 'art-green', lines: [
    '  ~·~·~·~·~·~·~·~·~·~·~·~·~·~·~',
    '  ·  B R I E   B O G  ·  ·  ·  ·',
    '  ~·~ warm  ~·~ gurgling ~·~ soft',
    '  ·  ~·~  ~·~  ~·~  ~·~  ~·~  ·',
    '  ~·~·~·~·~·~·~·~·~·~·~·~·~·~·~',
  ]},
  bog_south: { cls: 'art-green', lines: [
    '  ~·~·~[==========PLANK=========]~·~·~',
    '  ~·~·~·~·~·~·~·~·~·~·~·~·~·~·~·~·~·~',
    '  ______________________________________',
    '  ~~~~~~  s o u t h e r n   s h o r e  ',
  ]},
  fondue_caverns: { cls: 'art-orange', lines: [
    '  ≋≋≋≋≋≋≋≋≋≋≋≋≋≋≋≋≋≋≋≋≋≋≋≋≋≋≋≋≋≋≋≋≋≋',
    '  ≋   ≋≋  F O N D U E  ≋≋   ≋   ≋≋',
    '  ≋≋  ≋  ≋≋≋  ≋≋  ≋≋≋  ≋  ≋≋  ≋  ≋',
    '  ≋  ≋≋  [TORCH]  ≋≋  [GOUDA]  ≋  ≋',
    '  ≋≋  ≋  ≋≋≋  ≋≋  ≋≋≋  ≋  ≋≋  ≋  ≋',
    '  ≋≋≋≋≋≋≋≋≋≋≋≋≋≋≋≋≋≋≋≋≋≋≋≋≋≋≋≋≋≋≋≋≋≋',
  ]},
  blue_vein_grotto: { cls: 'art-spore', lines: [
    '  ░░▒▒▓▓████████████████▓▓▒▒░░',
    '  ░░  ·  ·  · spores ·  ·  ·  ░░',
    '  ▒▒  ·     [ BLUE  GLOW ]   ▒▒',
    '  ░░  ·  ·  ·  ·  ·  ·  ·  ·  ░░',
    '  ░░▒▒▓▓████████████████▓▓▒▒░░',
  ]},
  rat_court: { cls: 'art-rat', lines: [
    '  _______________________________________',
    ' |   (~)  WHISKLAW, J.D.  (RAT)  (~)   |',
    ' |  =====================================|',
    ' | (.) (.) (.) (.) GALLERY (.) (.) (.)  |',
    ' | ~~~ ~~~ ~~~ ~~~ ~~~ ~~~ ~~~ ~~~ ~~~  |',
    ' |_______________________________________|',
  ]},
  waxworks_vault: { cls: 'art-silver', lines: [
    '  * [wax][wax][wax][wax][wax][wax] *',
    '  [wax]   *   [wax][wax][wax]  *  [wax]',
    '  *  [wax]    .-----------.    [wax]  *',
    '  [wax]  *    |  CHEST    |  * [wax][wax]',
    '  *  [wax]    | (sun)(mo)(star)| [wax]  *',
    '  [wax]  *    \'-----------\'  * [wax][wax]',
    '  * [wax][wax][wax][wax][wax][wax] *',
  ]},
  ascension_platter: { cls: 'art-gold', lines: [
    '    . * . * . * . * . * . * . * .',
    '    *    .---------------------.  *',
    '   .    /                       \\ .',
    '   *   |   [ silver  platter ]   |  *',
    '   .    \\                       /  .',
    '    *    \'---------------------\'  *',
    '    . * . * . * . * . * . * . * .',
  ]},
  secret_nook: { cls: 'art-dim', lines: [
    '   .----------.',
    '   |  [O] [O] |  <- portrait',
    '   |   \\___/  |',
    '   |----------|',
    '   | [parcel] |',
    '   |  [note]  |',
    '   \'----------\'',
  ]},
};

const SPECIAL_ART = {
  wheel_reveal: [
    '            . * . * . * . * .',
    '          *    .-------.    *',
    '        .     / o   o  \\    .',
    '        *    |  o (W) o |   *',
    '        .     \\ o   o  /    .',
    '          *    \'-------\'    *',
    '            . * . * . * . * .',
    '       ~  T H E   W H E E L  ~',
    '       ~  A W A I T S   Y O U ~',
  ],
  win_wheel: [
    '         . * . * . * . * . * .',
    '       *     .-----------.    *',
    '     .      / o    o    o \\    .',
    '     *     |  o  ( W )  o |   *',
    '     .     |  o    |    o |   .',
    '     *      \\ o    o    o /   *',
    '       .     \'-----------\'   .',
    '         * . * . * . * . * . *',
  ],
  true_wheel: [
    '    * . * . * . * . * . * . * . *',
    '  *     .-----------------------.   *',
    ' .     / o    o    o    o    o   \\   .',
    ' *    |  o  o   ( W h e e l )  o |  *',
    ' .    |  o    o    o    o    o   |  .',
    ' *     \\ o    o    o    o    o  /   *',
    '  .     \'-----------------------\'  .',
    '    * . * . * . * . * . * . * . *',
    '   ★  G R A N D   C U R D   M A S T E R  ★',
  ],
  title_cheese: [
    '              .------.',
    '             /  o  o  \\',
    '            |  o (W) o |',
    '            |    o   o |',
    '             \\  o  o  /',
    '              \'------\'',
  ],
};

function scrollDown() {
  screen.scrollTop = screen.scrollHeight;
}

function updateStatus(state) {
  statusBar.textContent = `Score: ${state.score}  |  Turns: ${state.turns}  |  Deaths: ${state.flags.deathCount}`;
}

// ============================================================
// FIND ITEM HELPER
// ============================================================

function findItem(state, name, { inv = true, room = true } = {}) {
  name = name.toLowerCase().trim();
  const pool = [
    ...(inv ? state.inventory : []),
    ...(room ? state.roomItems() : []),
  ];
  for (const id of pool) {
    const iname = ITEMS[id]?.name?.toLowerCase() || '';
    if (name === id || iname.includes(name) || name.includes(iname.split(' ')[0])) {
      return id;
    }
  }
  return null;
}

// ============================================================
// LOOK / DESCRIBE
// ============================================================

function look(state) {
  const room = state.rooms[state.currentRoom];
  header(room.name);
  const roomArt = ROOM_ART[state.currentRoom];
  if (roomArt) sayArt(roomArt.lines, roomArt.cls);
  say(room.desc);

  const visible = state.roomItems().filter(id => !ITEMS[id]?.hidden);
  if (visible.length) {
    say('You can see: ' + visible.map(id => ITEMS[id].name).join(', ') + '.');
  }

  const npcId = room.npc;
  if (npcId && state.npcs[npcId]) {
    const npc = state.npcs[npcId];
    say(`${npc.name} is here. ${npc.desc}`);
  }

  const exits = Object.keys(room.exits).map(e => e.toUpperCase()).join(', ');
  say('Exits: ' + exits + '.');

  if (state.turns > 0 && state.turns % 6 === 0) {
    say('[' + AMBIENT[Math.floor(Math.random() * AMBIENT.length)] + ']', 'system-line');
  }
}

// ============================================================
// MOVEMENT
// ============================================================

const DIR_ALIASES = {
  n: 'north', s: 'south', e: 'east', w: 'west',
  u: 'up', d: 'down',
  ne: 'northeast', nw: 'northwest', se: 'southeast', sw: 'southwest',
};

function go(state, direction) {
  direction = DIR_ALIASES[direction] || direction;
  const room = state.rooms[state.currentRoom];

  if (!room.exits[direction]) {
    say("You can't go that way. There is only cheese — and not in that direction.");
    return;
  }

  const target = room.exits[direction];

  // --- Gate: Cathedral nave west door ---
  if (state.currentRoom === 'cathedral_nave' && direction === 'west') {
    if (!state.flags.libraryDoorOpen) {
      say("The western door is firmly locked. The inscription reads: 'Only those who ring in order shall pass.' You hear a faint ecclesiastical judgment.");
      return;
    }
  }

  // --- Gate: Brie Bog south (plank required) ---
  if (state.currentRoom === 'brie_bog' && direction === 'south') {
    if (!state.flags.plankPlaced) {
      say("You step toward the bog and immediately sink to your knees in warm, creamy cheese. You extract yourself with great dignity (none). You need something to bridge this.");
      return;
    }
    say('You walk carefully across the plank you laid earlier, stepping over the gently gurgling brie.');
  }

  // --- Gate: Blue Vein Grotto (nose plug required) ---
  if (target === 'blue_vein_grotto' && !state.flags.wearingNosePlug) {
    say("You approach the Blue Vein Grotto and are immediately flattened by the smell. It is like being punched in the face by a very elegant fist made entirely of cheese. You stagger back.\n\nYou need something to protect your nose.");
    return;
  }

  // --- Gate: Waxworks Vault (rat court clearance) ---
  if (state.currentRoom === 'rat_court' && direction === 'north') {
    if (!state.flags.vaultPassageOpen) {
      say("Whisklaw raises a tiny paw. 'Not. Yet.' The gallery murmurs in legal agreement. You must satisfy the court first.");
      return;
    }
  }

  // --- Gate: Ascension Platter (chest must be open) ---
  if (target === 'ascension_platter' && !state.flags.chestOpen) {
    say('The northern passage is sealed by hardened wax. Very solid. The vault chest must hold the key somehow.');
    return;
  }

  state.currentRoom = target;

  if (!state.visited.has(target)) {
    state.visited.add(target);
    state.addScore(5);
    if (state.rooms[target]?.secret) {
      state.flags.secretFound = true;
      state.addScore(20);
      say('*** You have discovered a secret area! Score bonus awarded! ***', 'win-line');
    }
  }

  look(state);
}

// ============================================================
// ITEM COMMANDS
// ============================================================

function cmdTake(state, args) {
  if (!args.length) { say('Take what? This requires at least a noun.'); return; }
  const name = args.join(' ');
  const itemId = findItem(state, name, { inv: false, room: true });
  if (!itemId) { say(`You don't see any '${name}' here worth taking.`); return; }
  const item = ITEMS[itemId];
  if (!item.portable) { say(`The ${item.name} cannot be carried. It declines to be moved.`); return; }
  state.takeItem(itemId);
  say('Taken.');
  if (['fondue_torch', 'parmesan_shard'].includes(itemId)) state.addScore(5);
}

function cmdDrop(state, args) {
  if (!args.length) { say('Drop what?'); return; }
  const name = args.join(' ');
  const itemId = findItem(state, name, { inv: true, room: false });
  if (!itemId) { say(`You're not carrying any '${name}'.`); return; }

  if (state.currentRoom === 'cracker_causeway') {
    const item = ITEMS[itemId];
    const remaining = state.carryWeight() - (item.weight || 0);
    state.dropToRoom(itemId);
    say(`You drop the ${item.name}.`);
    if (remaining > 1) {
      say(`(Still carrying ${remaining} cheese unit(s). You need to be at 1 or below to cross safely.)`);
    }
    return;
  }

  state.dropToRoom(itemId);
  say('Dropped.');
}

function cmdInventory(state) {
  if (!state.inventory.length) {
    say('You carry nothing. You are an empty vessel, ready to be filled with cheese.');
    return;
  }
  say('You are carrying:');
  for (const id of state.inventory) say(`  - ${ITEMS[id].name}`);
  say(`Total weight: ${state.carryWeight()} cheese unit(s).`);
}

function cmdExamine(state, args) {
  if (!args.length) { look(state); return; }
  const name = args.join(' ').toLowerCase();

  const npcId = state.rooms[state.currentRoom].npc;
  if (npcId && state.npcs[npcId]) {
    const npc = state.npcs[npcId];
    if (npc.name.toLowerCase().includes(name) || name.includes('npc') || name === npcId) {
      say(npc.desc);
      return;
    }
  }

  if (['room', 'area', 'around', 'here', 'surroundings'].includes(name)) {
    look(state);
    return;
  }

  const itemId = findItem(state, name);
  if (!itemId) { say(`You see no '${name}' worth examining here.`); return; }
  say(ITEMS[itemId].desc);
}

function cmdEat(state, args) {
  if (!args.length) { say('Eat what? The air? It does smell edible, but no.'); return; }
  const name = args.join(' ');
  const itemId = findItem(state, name);
  if (!itemId) { say(`You don't see any '${name}' to eat.`); return; }
  const item = ITEMS[itemId];
  if (!item.edible) { say(`You attempt to eat the ${item.name}. Your body firmly refuses to cooperate.`); return; }
  say(item.eatText || `You eat the ${item.name}. It is cheese. You feel appropriately.`);
  state.removeItem(itemId);
  state.addScore(2);
}

// ============================================================
// USE / PUZZLES
// ============================================================

function cmdUse(state, args) {
  if (!args.length) { say('Use what? On what?'); return; }
  const argsStr = args.join(' ').toLowerCase();
  let itemName, targetName;

  if (argsStr.includes(' on ')) {
    const parts = argsStr.split(' on ');
    itemName = parts[0].trim();
    targetName = parts[1].trim();
  } else {
    itemName = argsStr;
    targetName = null;
  }

  const itemId = findItem(state, itemName);
  if (!itemId) { say(`You don't have or see any '${itemName}' here.`); return; }

  // --- PUZZLE 1: Plank on Brie Bog ---
  if (itemId === 'rotting_plank' && state.currentRoom === 'brie_bog') {
    if (state.flags.plankPlaced) { say('The plank bridge is already in place.'); return; }
    state.flags.plankPlaced = true;
    state.removeItem('rotting_plank');
    state.rooms.brie_bog.exits.south = 'bog_south';
    say('You lay the plank across the narrowest point of the brie bog. It bends alarmingly but holds. A path south is now passable.');
    state.addScore(15);
    return;
  }

  // --- PUZZLE 2: Knife on wax wheel ---
  if (itemId === 'old_knife' && targetName && targetName.includes('wax')) {
    const waxId = findItem(state, 'wax wheel');
    if (!waxId) { say("There's no wax wheel to cut here."); return; }
    if (state.flags.waxClueFound) { say("You already cut it open. There's nothing left inside."); return; }
    state.flags.waxClueFound = true;
    state.removeItem('wax_wheel');
    state.addScore(10);
    say("You slice through the wax wheel's coating. Inside is a hidden compartment. Within it: a folded scrap of cheese-cloth. On it is written:\n\n  'Sun = Gouda (warm, golden). Moon = Brie (pale, crescent). Star = Crystal.'\n\nThe vault chest symbols suddenly make more sense.");
    state.placeItem('sun_cheese', 'fondue_caverns');
    state.placeItem('star_cheese', 'blue_vein_grotto');
    return;
  }

  // --- PUZZLE 3: Fondue torch in Fondue Caverns ---
  if (itemId === 'fondue_torch' && state.currentRoom === 'fondue_caverns') {
    if (!state.flags.fondueRevealed) {
      state.flags.fondueRevealed = true;
      state.addScore(5);
      const sunHere = state.itemLocs['sun_cheese'] === 'fondue_caverns';
      if (sunHere) {
        say("You hold up the fondue torch. The warm light reveals a previously shadowed alcove in the eastern wall. A glowing golden chunk of cheese sits within, radiating warmth like a small sun.");
      } else {
        say('You hold up the torch. The caverns glow warmly.');
      }
    } else {
      say(ITEMS.fondue_torch.useText);
    }
    return;
  }

  // --- PUZZLE 4: Nose plug ---
  if (itemId === 'nose_plug') {
    if (!state.flags.wearingNosePlug) {
      state.flags.wearingNosePlug = true;
      say('You insert the nose plug. The world becomes blessedly odorless. You can now enter areas of intense smell.');
    } else {
      say("You try removing the nose plug. The smell hits you immediately. You put it back.");
    }
    return;
  }

  // --- PUZZLE 5: Place vault cheeses in iron chest ---
  const vaultSlots = { sun_cheese: 'sun', crescent_cheese: 'moon', star_cheese: 'star' };
  if (itemId in vaultSlots && state.currentRoom === 'waxworks_vault') {
    const slot = vaultSlots[itemId];
    if (state.flags.vaultPlaced[slot]) { say(`The ${slot} slot is already filled.`); return; }
    if (!state.inInv(itemId)) { say(`You need to be carrying the ${ITEMS[itemId].name} to place it.`); return; }
    state.flags.vaultPlaced[slot] = true;
    state.removeItem(itemId);
    say(`You place the ${ITEMS[itemId].name} in the ${slot} indentation. It fits perfectly. The chest hums.`);
    state.addScore(10);
    if (Object.values(state.flags.vaultPlaced).every(Boolean)) {
      state.flags.chestOpen = true;
      state.placeItem('wheel_of_ascension', 'ascension_platter');
      state.addScore(25);
      sayArt(SPECIAL_ART.wheel_reveal, 'art-gold');
      say("All three slots are filled. The iron chest shudders, glows faintly, and with a sound like the last note of a very aged symphony — unlocks.\n\nThe northern wall parts. Through it, golden light. And on a silver platter beyond... the Wheel of Ascension.", 'win-line');
    }
    return;
  }

  say(ITEMS[itemId].useText || `You use the ${ITEMS[itemId].name}. Something may or may not have happened.`);
}

function cmdPut(state, args) {
  const argsStr = args.join(' ').toLowerCase();
  for (const prep of [' in ', ' on ', ' into ', ' onto ']) {
    if (argsStr.includes(prep)) {
      const parts = argsStr.split(prep);
      return cmdUse(state, (parts[0].trim() + ' on ' + parts[1].trim()).split(' '));
    }
  }
  say("Put what where? Try: PUT <item> ON <target>");
}

// ============================================================
// BELLS PUZZLE
// ============================================================

function cmdRing(state, args) {
  if (state.currentRoom !== 'cathedral_nave') {
    say("There's nothing to ring here. Unless you mean yourself.");
    return;
  }
  const name = args.join(' ').toLowerCase();
  const ringMap = { gouda: 'bell_rope_gouda', brie: 'bell_rope_brie', emmental: 'bell_rope_emmental' };
  let bellId = null;
  for (const [key, rid] of Object.entries(ringMap)) {
    if (name.includes(key)) { bellId = rid; break; }
  }
  if (!bellId) { say('Ring which rope? The gouda rope, the brie rope, or the emmental rope?'); return; }
  if (state.flags.bellsRung.includes(bellId)) { say("That bell has already rung. It does not appreciate repetition."); return; }

  const bellName = bellId.replace('bell_rope_', '').toUpperCase();
  state.flags.bellsRung.push(bellId);
  say(`DONG! The ${bellName} bell rings out with a rich, slightly cheese-scented timbre.`);

  const correct = ['bell_rope_brie', 'bell_rope_emmental', 'bell_rope_gouda'];
  if (state.flags.bellsRung.length === 3) {
    if (JSON.stringify(state.flags.bellsRung) === JSON.stringify(correct)) {
      state.flags.libraryDoorOpen = true;
      state.addScore(20);
      say("Three perfect notes: BRIE, EMMENTAL, GOUDA. A magnificent resonance builds, then — CLUNK. The western door unlocks.\n\nThe way to the Rind Library is open.", 'win-line');
    } else {
      say("Three notes ring out in the wrong order. A horrible discordant clang. Then silence. Then something that sounds very much like ecclesiastical disappointment.\n\nThe bells reset. You'll need to try again.");
      state.flags.bellsRung = [];
    }
  }
}

// ============================================================
// NPC COMMANDS
// ============================================================

function cmdTalk(state, args) {
  const npcId = state.rooms[state.currentRoom].npc;
  if (!npcId || !state.npcs[npcId]) {
    say("There's no one here worth talking to. The cheese remains mute.");
    return;
  }
  const npc = state.npcs[npcId];

  // Advance monk if bells rung
  if (npcId === 'monk' && state.flags.libraryDoorOpen && npc.state === 0) npc.state = 1;
  // Advance merchant if rat paid
  if (npcId === 'merchant' && state.flags.ratPaid && npc.state === 1) npc.state = 2;

  say(`${npc.name} says: ${npc.lines[npc.state]}`);

  // Monk gives medallion at state 1
  if (npcId === 'monk' && npc.state === 1 && !state.flags.gotMedallion) {
    state.flags.gotMedallion = true;
    state.placeItem('monks_medallion', state.currentRoom);
    state.addScore(10);
    say("Brother Caillé sets the medallion on the shrine. You may take it.");
  }

  // Merchant gives crescent cheese at state 2
  if (npcId === 'merchant' && npc.state === 2 && state.itemLocs['crescent_cheese'] === 'gone') {
    state.placeItem('crescent_cheese', state.currentRoom);
    state.addScore(15);
    say("Frombert produces a crescent-shaped cheese from beneath the counter and sets it down.");
  }
}

function cmdGive(state, args) {
  const argsStr = args.join(' ').toLowerCase();
  if (!argsStr.includes(' to ')) { say("Give what to whom? Try: GIVE <item> TO <name>"); return; }
  const parts = argsStr.split(' to ');
  const itemName = parts[0].trim();

  const itemId = findItem(state, itemName, { inv: true, room: false });
  if (!itemId) { say(`You don't have any '${itemName}'.`); return; }

  const npcId = state.rooms[state.currentRoom].npc;
  if (!npcId || !state.npcs[npcId]) { say("There's no one here to give things to."); return; }
  const npc = state.npcs[npcId];

  // Merchant: show medallion
  if (npcId === 'merchant' && itemId === 'monks_medallion' && npc.state === 0) {
    say("Frombert examines the medallion with trembling hands. 'Genuine Cathedral seal! You ARE the inspector!' He begins preparing immediately.");
    npc.state = 1;
    state.addScore(10);
    return;
  }

  // Rat Barrister: accept dairy or medallion
  if (npcId === 'rat_barrister' && npc.state === 0) {
    const dairyItems = new Set(['gouda_chunk', 'monks_medallion', 'parmesan_shard', 'brie_wedge']);
    if (dairyItems.has(itemId)) {
      say(`You offer the ${ITEMS[itemId].name} to Reginald Whisklaw III. He examines it with legal precision, then accepts it with both paws.`);
      npc.state = 1;
      state.flags.vaultPassageOpen = true;
      state.flags.ratPaid = true;
      state.removeItem(itemId);
      state.addScore(20);
      say("A tiny gavel bangs. 'The court finds in your favor. The Vault is open to you.'\nThe gallery applauds with their tails.", 'win-line');
      return;
    } else {
      say(`Whisklaw examines the ${ITEMS[itemId].name} with one eye. 'This is not dairy.' He sets it aside.`);
      return;
    }
  }

  say(`${npc.name} looks at the ${ITEMS[itemId].name} politely but does not take it.`);
}

// ============================================================
// SEARCH (Secret Room)
// ============================================================

function cmdSearch(state) {
  if (state.currentRoom === 'rind_library' && !state.flags.secretFound) {
    say("You run your hand along the shelves. Most hold only scrolls. But one shelf — labeled 'EXPERIMENTAL PROCESSES' — wobbles slightly. You push it, and it swings inward, revealing a hidden room beyond!");
    state.rooms.rind_library.exits['in'] = 'secret_nook';
    state.addScore(5);
    return;
  }
  say("You search carefully. You find nothing new, which is itself a kind of information.");
}

// ============================================================
// SCORE / HELP / HINTS
// ============================================================

const HINTS = [
  "The Brie Bog is impassable on foot. Something plank-like near the bog's edge might help.",
  "The Cathedral bells must be rung in a specific order. The Rind Lexicon in the Library holds the sequence.",
  "The Blue Vein Grotto's smell is overwhelming. Something in the Grotto itself might help you survive it.",
  "The Rat Barrister will accept a fine aged cheese — or an official medallion — as payment for passage.",
  "The Waxworks Vault chest needs three special cheeses placed in three slots: Sun, Moon, and Star.",
  "Cutting the wax wheel in the Cellar with the knife reveals a clue about which cheeses are which.",
  "The Sun Cheese is golden and warm — check the Fondue Caverns with the torch.",
  "The Moon (Crescent) Cheese can be obtained from Merchant Frombert — help him with his rat problem first.",
  "The Star Cheese glitters in the Blue Vein Grotto, once you can survive the smell.",
  "The secret room in the Rind Library is found by searching the shelves.",
];

function cmdHint(state) {
  const idx = Math.min(state.flags.hintsUsed, HINTS.length - 1);
  say(`Hint ${idx + 1}: ${HINTS[idx]}`, 'hint-line');
  state.flags.hintsUsed++;
  if (state.flags.hintsUsed >= HINTS.length) {
    say("(You have heard all available hints. You are now on your own, as cheese intended.)", 'system-line');
  }
}

function cmdScore(state) {
  say(`Score: ${state.score}/180  |  Turns: ${state.turns}  |  Deaths: ${state.flags.deathCount}`, 'score-line');
  const milestones = [];
  if (state.flags.plankPlaced)        milestones.push('Crossed the Brie Bog');
  if (state.flags.libraryDoorOpen)    milestones.push('Unlocked the Cathedral');
  if (state.flags.vaultPassageOpen)   milestones.push('Satisfied the Rat Court');
  if (state.flags.chestOpen)          milestones.push('Opened the Waxworks Vault');
  if (state.flags.secretFound)        milestones.push('Found the Secret Nook');
  if (state.flags.gameWon)            milestones.push('*** RECOVERED THE WHEEL OF ASCENSION ***');
  if (milestones.length) say('Milestones: ' + milestones.join(' | '), 'score-line');
}

function cmdHelp() {
  say(
    'COMMANDS\n' +
    '  LOOK (L)              Describe your surroundings\n' +
    '  EXAMINE <thing> (X)   Look at an item or NPC\n' +
    '  GO <direction>        Move: NORTH/N, SOUTH/S, EAST/E, WEST/W, UP, DOWN, OUT\n' +
    '  TAKE / GET <item>     Pick up an item\n' +
    '  DROP <item>           Drop an item\n' +
    '  INVENTORY (I)         List what you carry\n' +
    '  EAT <item>            Eat something\n' +
    '  USE <item>            Use an item (or: USE X ON Y)\n' +
    '  PUT <item> ON <thing> Place an item\n' +
    '  GIVE <item> TO <name> Give an item to someone\n' +
    '  TALK TO <name>        Talk to an NPC\n' +
    '  RING/PULL <bell>      Ring a bell (Cathedral Nave only)\n' +
    '  READ <item>           Read a readable item\n' +
    '  SEARCH                Search the area carefully\n' +
    '  SMELL                 Smell your surroundings\n' +
    '  SCORE                 Show score and milestones\n' +
    '  HINT                  Get a hint (limited supply)\n' +
    '  SAVE                  Save your game\n' +
    '  LOAD                  Load your last save\n' +
    '  RESTART               Start a new game\n' +
    '  HELP                  Show this list'
  );
}

// ============================================================
// SAVE / LOAD (localStorage + encoded string)
// ============================================================

const SAVE_KEY = 'wheel_of_ascension_save';

function cmdSave(state) {
  try {
    const json = JSON.stringify(state.toJSON());
    localStorage.setItem(SAVE_KEY, json);
    // Also produce a portable code
    const b64 = btoa(encodeURIComponent(json));
    say("Game saved to browser storage.\n\nPortable save code (copy to share or back up):\n" + b64, 'system-line');
  } catch (e) {
    say("Could not save. (" + e.message + ")", 'system-line');
  }
}

function cmdLoad(state, args) {
  try {
    let json;
    if (args.length) {
      json = decodeURIComponent(atob(args[0]));
    } else {
      json = localStorage.getItem(SAVE_KEY);
      if (!json) { say("No saved game found. Use SAVE to save first, or provide a save code: LOAD <code>"); return; }
    }
    const data = JSON.parse(json);
    const loaded = GameState.fromJSON(data);
    // Copy all properties onto the live state object so the closure stays valid
    for (const key of Object.keys(loaded)) {
      state[key] = loaded[key];
    }
    say("Game loaded. Welcome back, Curd Seeker.", 'system-line');
    look(state);
  } catch (e) {
    say("Could not load save. It may be corrupted. (" + e.message + ")", 'system-line');
  }
}

// ============================================================
// WIN CONDITIONS
// ============================================================

function checkWin(state) {
  if (state.inInv('wheel_of_ascension') && state.currentRoom === 'ascension_platter') {
    if (!state.flags.gameWon) {
      state.flags.gameWon = true;
      state.addScore(50);
      if (state.flags.secretFound && state.score >= 140) {
        state.flags.trueEnding = true;
        endingTrue(state);
      } else {
        endingNormal(state);
      }
      return true;
    }
  }
  return false;
}

function endingNormal(state) {
  header('THE WHEEL OF ASCENSION — RECOVERED');
  sayArt(SPECIAL_ART.win_wheel, 'art-gold');
  say(
    "You place the Wheel of Ascension on the silver platter.\n\n" +
    "There is a sound like a thousand cheese caves exhaling simultaneously. The golden light intensifies, then softens into something warm and permanent.\n\n" +
    "A voice — rich as aged cheddar, vast as a mountain of parmesan — says only:\n\n" +
    "  'Well done, Curd Seeker. The snacks are now, and shall always be, perfect.'\n\n" +
    "A small card materializes in your hand:\n\n" +
    "  CERTIFICATE OF ACHIEVEMENT\n" +
    "  For the Recovery of the Wheel of Ascension\n" +
    "  Signed, The Grand Dairy\n" +
    "  P.S. — Perfect snacks. Forever. We meant it.\n\n" +
    "You have won.",
    'win-line'
  );
  say(`Final Score: ${state.score}/180  |  Turns: ${state.turns}`, 'score-line');
  say("(Hint: find the secret room and score higher for the TRUE CHEESE ending!)", 'system-line');
  say("Type RESTART to play again.", 'system-line');
}

function endingTrue(state) {
  header('★ THE TRUE CHEESE ENDING ★');
  sayArt(SPECIAL_ART.true_wheel, 'art-gold');
  say(
    "You place the Wheel of Ascension on the silver platter.\n\n" +
    "But you are not alone. The spirit of the ancient Cheesemaker — M.F., whose note you found in the secret nook — materializes beside you, incorporeal and smelling faintly of aged comté.\n\n" +
    "'You found everything,' she says, with something approaching awe. 'The secret. The clues. Every last crumb. I've been waiting in this place for a very long time.'\n\n" +
    "The Wheel glows. The platter glows. You glow, a little.\n\n" +
    "'It was always meant for someone who CARED,' she continues. 'Not a hero. Not a warrior. A Curd Seeker. Someone who would eat the blue cheese crumb just to see what happened.'\n\n" +
    "The cheese gods appear: enormous, luminous, and dairy-scented. They bestow upon you not just perfect snacks forever, but the title of GRAND CURD MASTER and a modest but sincere stipend.\n\n" +
    "The Cheesemaker smiles and fades, whispering:\n\n" +
    "  'Remember: every rind has a story.'\n\n" +
    "You have achieved the TRUE CHEESE ENDING.\nYou have found everything there is to find.\nYou are, in the truest sense, complete.",
    'win-line'
  );
  say(`Final Score: ${state.score}/180  |  Turns: ${state.turns}`, 'score-line');
  say("Type RESTART to play again.", 'system-line');
}

// ============================================================
// PARSER
// ============================================================

function parse(state, raw) {
  const tokens = raw.trim().toLowerCase().split(/\s+/);
  if (!tokens.length || tokens[0] === '') { say("(Silence is not a command.)"); return; }

  let verb = tokens[0];
  let args = tokens.slice(1).filter(t => !['the', 'a', 'an', 'some', 'at'].includes(t));

  // Direction shortcuts
  const allDirs = new Set([...Object.keys(DIR_ALIASES), 'north', 'south', 'east', 'west', 'up', 'down', 'out', 'northeast', 'northwest', 'southeast', 'southwest']);
  if (allDirs.has(verb)) { go(state, verb); state.turns++; updateStatus(state); return; }

  // Verb aliases
  const aliases = {
    l: 'look', x: 'examine', i: 'inventory', inv: 'inventory',
    get: 'take', pick: 'take', grab: 'take',
    q: 'quit', exit: 'quit',
    pull: 'ring', z: 'wait',
    speak: 'talk', ask: 'talk',
    inspect: 'examine', check: 'examine',
    place: 'use', insert: 'use',
    go: 'go',
  };
  verb = aliases[verb] || verb;

  state.turns++;

  if (verb === 'go') {
    go(state, args[0] || '');
  } else if (verb === 'look') {
    args.length ? cmdExamine(state, args) : look(state);
  } else if (verb === 'examine') {
    cmdExamine(state, args);
  } else if (verb === 'take') {
    if (args[0] === 'up') args = args.slice(1);
    cmdTake(state, args);
  } else if (verb === 'drop') {
    cmdDrop(state, args);
  } else if (verb === 'inventory') {
    cmdInventory(state);
  } else if (verb === 'eat') {
    cmdEat(state, args);
  } else if (verb === 'use') {
    cmdUse(state, args);
  } else if (verb === 'put') {
    cmdPut(state, args);
  } else if (verb === 'give') {
    cmdGive(state, args);
  } else if (verb === 'talk') {
    if (args[0] === 'to') args = args.slice(1);
    cmdTalk(state, args);
  } else if (verb === 'ring') {
    cmdRing(state, args);
  } else if (verb === 'read') {
    const id = findItem(state, args.join(' '));
    if (!id) { say(`You don't see any '${args.join(' ')}' to read.`); }
    else { say(ITEMS[id].desc); }
  } else if (verb === 'search') {
    cmdSearch(state);
  } else if (verb === 'score') {
    cmdScore(state);
  } else if (verb === 'hint') {
    cmdHint(state);
  } else if (verb === 'help') {
    cmdHelp();
  } else if (verb === 'save') {
    cmdSave(state);
  } else if (verb === 'load') {
    cmdLoad(state, args);
  } else if (verb === 'restart') {
    if (confirm('Start a new game? Your current progress will be lost.')) {
      startGame();
    }
  } else if (verb === 'wait') {
    say('Time passes. Cheese ages. Nothing changes.');
  } else if (verb === 'smell') {
    const smells = {
      brie_bog: 'Warm brie and existential softness.',
      fondue_caverns: 'Hot gruyere and geological time.',
      blue_vein_grotto: 'Someone weaponized a cave. You are briefly blind.',
      rat_court: 'Legal proceedings and old cheddar.',
      ascension_platter: 'Every good cheese you have ever eaten, combined into one perfect moment.',
    };
    say(smells[state.currentRoom] || 'It smells of cheese. As expected.');
  } else if (verb === 'taste' || verb === 'lick') {
    say('You taste the air. It tastes of cheese. You are not surprised, and yet — satisfied.');
  } else if (['jump', 'leap', 'hop'].includes(verb)) {
    say('You jump. The cheese does not react. Physics, however, does.');
  } else if (['attack', 'hit', 'kill', 'fight'].includes(verb)) {
    say('Violence against cheese is not condoned. Please try communication, cunning, or snacks.');
  } else if (['cry', 'weep'].includes(verb)) {
    say('You weep softly. The cheese is unmoved, but the fondue seems slightly saltier.');
  } else if (['laugh', 'chuckle'].includes(verb)) {
    say('Your laughter echoes. Somewhere, a rat is unamused.');
  } else if (verb === 'open') {
    if (args.join(' ').includes('chest') && state.currentRoom === 'waxworks_vault') {
      say(state.flags.chestOpen ? 'The chest is already open.' : 'The chest is sealed by three symbol-shaped indentations. You need to fill them.');
    } else {
      say("You try to open it. It is either already open, or stubbornly isn't.");
    }
  } else if (verb === 'climb') {
    if (state.currentRoom === 'cellar') go(state, 'up');
    else say("There's nothing to climb here.");
  } else if (['xyzzy', 'plugh', 'plover'].includes(verb)) {
    say("A hollow voice says: 'That only works in other games. This one is about cheese.'");
  } else if (verb === 'cross') {
    const w = state.carryWeight();
    if (state.currentRoom === 'cracker_causeway') {
      if (w > 1) {
        say(`You step onto the causeway. The crackers crack. Then crumble. You fall through a chasm of cracker dust.\n\nYou land on a ledge below and climb back up.\n(Current weight: ${w}. Limit: 1. Drop something heavy.)`);
        state.flags.deathCount++;
      } else {
        say('You cross the causeway carefully. The crackers creak but hold. The Grotto lies ahead.');
        go(state, 'east');
      }
    } else {
      say("There's nothing to cross here.");
    }
  } else if (['yes', 'no', 'maybe'].includes(verb)) {
    say('A bold stance. The cheese notes this.');
  } else if (verb === 'version') {
    say('The Wheel of Ascension, v1.0 — a cheese adventure.');
  } else {
    say(FALLBACKS[Math.floor(Math.random() * FALLBACKS.length)]);
  }

  updateStatus(state);
  checkWin(state);
  scrollDown();

  // Auto-save every 10 turns
  if (state.turns % 10 === 0) {
    try { localStorage.setItem(SAVE_KEY, JSON.stringify(state.toJSON())); } catch (_) {}
  }
}

// ============================================================
// COMMAND HISTORY & INPUT
// ============================================================

let history = [];
let historyIdx = -1;
// currentState is the single source of truth — updated by startGame() and cmdLoad()
let currentState = null;

function initInputHandlers() {
  const input = document.getElementById('cmd-input');
  const sendBtn = document.getElementById('send-btn');

  function submit() {
    const raw = input.value.trim();
    if (!raw) return;
    history.unshift(raw);
    if (history.length > 50) history.pop();
    historyIdx = -1;
    input.value = '';
    hr();
    appendLine('> ' + raw, 'echo-line');
    appendBlank();
    parse(currentState, raw);
    scrollDown();
  }

  input.addEventListener('keydown', e => {
    if (e.key === 'Enter') {
      submit();
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      historyIdx = Math.min(historyIdx + 1, history.length - 1);
      if (history[historyIdx] !== undefined) input.value = history[historyIdx];
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      historyIdx = Math.max(historyIdx - 1, -1);
      input.value = historyIdx >= 0 ? history[historyIdx] : '';
    }
  });

  sendBtn.addEventListener('click', submit);
  screen.addEventListener('click', () => input.focus());
}

// ============================================================
// INIT
// ============================================================

function startGame() {
  screen.innerHTML = '';
  history = [];
  historyIdx = -1;

  currentState = new GameState();

  sayArt(SPECIAL_ART.title_cheese, 'art-gold');
  say(TITLE, 'header-line');
  say(INTRO);
  look(currentState);
  updateStatus(currentState);
  scrollDown();

  // Offer to resume auto-save if present
  try {
    const saved = localStorage.getItem(SAVE_KEY);
    if (saved) {
      const data = JSON.parse(saved);
      if (data && data.turns > 0 && !data.flags?.gameWon) {
        appendLine('─'.repeat(66), 'hr-line');
        say("A previous game was found. Type LOAD to resume it, or keep playing a new game.", 'system-line');
      }
    }
  } catch (_) {}
}

// Also fix cmdLoad to update currentState in place rather than Object.assign
// (handled below — cmdLoad mutates currentState directly)

// Bootstrap on page load — init handlers once, startGame handles state
window.addEventListener('DOMContentLoaded', () => {
  initInputHandlers();
  startGame();
  document.getElementById('cmd-input').focus();
});
