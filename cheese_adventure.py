#!/usr/bin/env python3
"""
THE WHEEL OF ASCENSION
A Text Adventure of Cheese and Consequence

Run: python3 cheese_adventure.py
"""

import sys
import json
import random
import textwrap
import base64
import zlib

# ============================================================
# TITLE & INTRO
# ============================================================

TITLE = r"""
 _____ _  _ ___    _      _ _  _ ___ ___ _
|_   _| || | __|  \ \    / / || | __| __| |
  | | | __ | _|    \ \/\/ /| __ | _|| _|| |__
  |_| |_||_|___|    \_/\_/ |_||_|___|___|____|

      O F   A S C E N S I O N

  A Text Adventure of Cheese and Consequence
  ~~~ Type HELP for commands ~~~
"""

INTRO = """
You are a Curd Seeker.

Not a warrior. Not a wizard. Just someone who really, really cares about
cheese. The legendary WHEEL OF ASCENSION — a mythical artifact said to
grant perfect snacks forever — has vanished from the Grand Dairy and been
hidden somewhere in the Fromage Depths.

You have been dispatched to recover it. Your qualifications are unclear.
Your commitment is absolute.

Your quest begins in a damp cellar that smells like someone aged hope in
it and then forgot to come back.

Type HELP for commands. Type LOOK to see where you are.
"""

AMBIENT_LINES = [
    "Somewhere in the distance, a wheel rolls.",
    "You hear the faint sound of something being grated.",
    "A whiff of aged cheese drifts past.",
    "The humidity is, somehow, cheesy.",
    "You briefly wonder what 'pasteurized' really means.",
    "A drop of something yellow falls from the ceiling.",
    "In the distance, a rat laughs knowingly.",
    "You feel watched by something dairy.",
]

WIDTH = 72

# ============================================================
# ROOMS
# ============================================================
# To add a room: add an entry here and add its id to the exits
# of adjacent rooms. Keys: name, desc, exits, items, npc (opt),
# dark (opt), secret (opt).

ROOMS = {
    "cellar": {
        "name": "The Cellar Entrance",
        "desc": (
            "A damp stone cellar that smells of brine and ambition. Wooden "
            "shelves line the walls, mostly empty except for dust and a small "
            "wheel of wax. A heavy oak door stands to the north. To the east, "
            "a passage descends into soggy darkness. A rickety ladder leads up "
            "to a trapdoor in the ceiling."
        ),
        "exits": {"north": "cathedral_foyer", "east": "brie_bog", "up": "merchant_stall"},
        "items": ["wax_wheel", "old_knife"],
    },
    "merchant_stall": {
        "name": "The Merchant's Stall",
        "desc": (
            "You emerge through a trapdoor into a cramped market stall that "
            "smells of commerce and low-level anxiety. A nervous man in a "
            "cheese-stained apron paces behind a wooden counter. Various "
            "wedges sit under glass, beneath a sign reading 'NO SAMPLES. "
            "YES I MEAN YOU.' A ladder leads back down."
        ),
        "exits": {"down": "cellar"},
        "items": ["glass_case"],
        "npc": "merchant",
    },
    "cathedral_foyer": {
        "name": "Cathedral of Aged Wheels — Foyer",
        "desc": (
            "Soaring arches of yellowed stone rise above you, carved to "
            "resemble stacked wheels of cheese. The air is reverent and "
            "faintly moldy. Brass plaques name great cheeses of history. "
            "A corridor leads west into the nave. South returns to the "
            "cellar. A cheese monk kneels at a small shrine in the corner."
        ),
        "exits": {"south": "cellar", "west": "cathedral_nave"},
        "items": ["brass_plaque"],
        "npc": "monk",
    },
    "cathedral_nave": {
        "name": "Cathedral of Aged Wheels — Nave",
        "desc": (
            "The nave stretches before you, paved in alternating white and "
            "yellow stone. Three enormous brass bells hang from the vaulted "
            "ceiling, each engraved with a name: GOUDA, BRIE, and EMMENTAL. "
            "A rope hangs from each. The foyer lies east. A locked door to "
            "the west bears the inscription: 'Only those who ring in order "
            "shall pass.'"
        ),
        "exits": {"east": "cathedral_foyer", "west": "rind_library"},
        "items": ["bell_rope_gouda", "bell_rope_brie", "bell_rope_emmental"],
    },
    "rind_library": {
        "name": "The Rind Library",
        "desc": (
            "Floor-to-ceiling shelves hold thousands of wax-sealed scrolls, "
            "each labeled with a cheese variety. Reading lamps cast a warm "
            "amber glow. A large reference desk holds an enormous open book: "
            "'The Compleat Lexicon of Rinds.' The nave is to the east, and a "
            "narrow gap in the shelves leads south."
        ),
        "exits": {"east": "cathedral_nave", "south": "cracker_causeway"},
        "items": ["rind_lexicon", "parmesan_shard"],
    },
    "cracker_causeway": {
        "name": "The Cracker Causeway",
        "desc": (
            "A long bridge made entirely of giant crackers spans a deep "
            "chasm. They creak ominously underfoot. A sign reads: 'WEIGHT "
            "LIMIT: 1 CHEESE UNIT. Violators will be crumbled.' The library "
            "is to the north. The far side leads east."
        ),
        "exits": {"north": "rind_library", "east": "blue_vein_grotto"},
        "items": [],
    },
    "brie_bog": {
        "name": "The Brie Bog",
        "desc": (
            "A wide, soft swamp of warm brie stretches before you, gurgling "
            "pleasantly but looking absolutely impassable. The surface "
            "ripples with a gentle dairy current. A rotting plank lies "
            "half-submerged at the edge. The cellar is back to the west."
        ),
        "exits": {"west": "cellar"},
        "items": ["rotting_plank", "brie_wedge"],
    },
    "bog_south": {
        "name": "Brie Bog — Southern Shore",
        "desc": (
            "The southern shore of the Brie Bog. The soft cheese bogs "
            "stretch back north. The warm glow of the Fondue Caverns lies "
            "to the south. The makeshift plank bridge sags gently behind you."
        ),
        "exits": {"south": "fondue_caverns", "north": "brie_bog"},
        "items": [],
    },
    "fondue_caverns": {
        "name": "The Fondue Caverns",
        "desc": (
            "A vast underground cavern lit by rivers of slowly flowing "
            "fondue. The walls glisten with condensed dairy. It is warm — "
            "uncomfortably warm. Passages lead west to the Blue Vein Grotto "
            "and north back toward the bog. An iron door to the east bears "
            "a melted-cheese keyhole."
        ),
        "exits": {"north": "bog_south", "west": "blue_vein_grotto", "east": "waxworks_vault"},
        "items": ["fondue_torch", "gouda_chunk"],
    },
    "blue_vein_grotto": {
        "name": "The Blue Vein Grotto",
        "desc": (
            "Walls of blue-veined stone pulse with a faint, spore-like glow. "
            "The air is thick with the sharp, eye-watering smell of very aged "
            "blue cheese. It is beautiful and horrible simultaneously. "
            "Passages lead east to the Fondue Caverns and west to the Cracker "
            "Causeway. A tunnel winds north."
        ),
        "exits": {"east": "fondue_caverns", "west": "cracker_causeway", "north": "rat_court"},
        "items": ["blue_cheese_crumb", "nose_plug"],
    },
    "rat_court": {
        "name": "The Rat Court",
        "desc": (
            "A grand subterranean courtroom built to a scale that assumes you "
            "are much smaller. Hundreds of rats sit in gallery pews, "
            "chittering with legal interest. At the front, an enormous rat "
            "in a tiny powdered wig sits behind a bench. A sign reads: "
            "'RAT COURT. All cheese disputes heard. Fees negotiable.' "
            "The grotto is south."
        ),
        "exits": {"south": "blue_vein_grotto", "north": "waxworks_vault"},
        "items": ["rat_scroll"],
        "npc": "rat_barrister",
    },
    "waxworks_vault": {
        "name": "The Waxworks Vault",
        "desc": (
            "A circular chamber whose walls are embedded with thousands of "
            "wax seals from cheeses throughout history. In the center stands "
            "a plinth bearing a locked iron chest. The chest has three "
            "indentations on its lid: a sun, a moon, and a star. The vault "
            "connects south to the Rat Court and west to the Fondue Caverns."
        ),
        "exits": {"south": "rat_court", "west": "fondue_caverns", "north": "ascension_platter"},
        "items": ["iron_chest"],
    },
    "ascension_platter": {
        "name": "The Ascension Platter",
        "desc": (
            "A perfectly circular chamber with walls of pure white marble, "
            "lit by an unknown golden light. In the center, on a raised "
            "platter of hammered silver, sits a space where something "
            "magnificent once rested — and could again. The air smells of "
            "every good cheese you have ever encountered, combined into "
            "something transcendent. The vault is to the south."
        ),
        "exits": {"south": "waxworks_vault"},
        "items": [],
    },
    # SECRET ROOM — unlocked by searching shelves in the Rind Library
    "secret_nook": {
        "name": "The Cheesemaker's Nook",
        "desc": (
            "A tiny hidden room behind a false shelf. Dusty tools line the "
            "walls — cheese molds, brine vats, aging hooks. A faded portrait "
            "shows a stern person holding a wheel of cheese like a sacred "
            "relic. On a small table sits a linen-wrapped parcel and a "
            "handwritten note."
        ),
        "exits": {"out": "rind_library"},
        "items": ["ancient_parcel", "cheesemaker_note"],
        "secret": True,
    },
}

# ============================================================
# ITEMS
# ============================================================
# To add an item: add entry here, then place it in a room's
# "items" list. Keys: name, desc, portable, edible, weight,
# eat_text (opt), use_text (opt), hidden (opt).

ITEMS = {
    # --- Cellar ---
    "wax_wheel": {
        "name": "wax wheel",
        "desc": "A small wheel of cheese encased in red wax. Decorative more than edible, though you've eaten worse.",
        "portable": True, "edible": False, "weight": 1,
        "use_text": "You rub the wax wheel. Nothing happens, but it feels satisfying.",
    },
    "old_knife": {
        "name": "old knife",
        "desc": "A short, slightly rusty cheese knife. It's seen better wheels. Still sharp enough to cut through wax.",
        "portable": True, "edible": False, "weight": 0,
        "use_text": "You brandish the knife. Very dramatic. Try using it ON something.",
    },
    # --- Merchant Stall ---
    "glass_case": {
        "name": "glass case",
        "desc": "A locked glass case containing an assortment of fine cheeses. The merchant hovers nearby.",
        "portable": False, "edible": False, "weight": 10,
    },
    # --- Cathedral ---
    "brass_plaque": {
        "name": "brass plaque",
        "desc": "The plaque reads: 'In memoriam: The Great Stinking Bishop Incident of 1887. We do not speak of it.'",
        "portable": False, "edible": False, "weight": 10,
    },
    "bell_rope_gouda": {
        "name": "gouda rope",
        "desc": "A thick rope hanging from the GOUDA bell.",
        "portable": False, "edible": False, "weight": 0,
    },
    "bell_rope_brie": {
        "name": "brie rope",
        "desc": "A velvet rope hanging from the BRIE bell.",
        "portable": False, "edible": False, "weight": 0,
    },
    "bell_rope_emmental": {
        "name": "emmental rope",
        "desc": "A braided rope hanging from the EMMENTAL bell.",
        "portable": False, "edible": False, "weight": 0,
    },
    # --- Library ---
    "rind_lexicon": {
        "name": "Rind Lexicon",
        "desc": (
            "The Compleat Lexicon of Rinds. Enormous. You find the entry for "
            "Cathedral Bells: 'The correct order of pealing, as established "
            "by the First Council of Fromage: BRIE, then EMMENTAL, then "
            "GOUDA. Any other order is heresy and probably sticky.'"
        ),
        "portable": False, "edible": False, "weight": 10,
    },
    "parmesan_shard": {
        "name": "parmesan shard",
        "desc": "A sharp shard of aged parmesan. Dense as a rock, twice as hard. Could break or pry things.",
        "portable": True, "edible": True, "weight": 0,
        "eat_text": "You eat the parmesan shard. Intensely savory. It takes fifteen minutes to fully chew. Your jaw is tired but your soul is nourished.",
    },
    # --- Brie Bog ---
    "rotting_plank": {
        "name": "rotting plank",
        "desc": "A long, slightly soggy wooden plank. Not glamorous, but it could bridge a small gap.",
        "portable": True, "edible": False, "weight": 2,
    },
    "brie_wedge": {
        "name": "brie wedge",
        "desc": "A generous wedge of ripe brie. Creamy, pungent, inexplicably warm. The white rind is impeccable.",
        "portable": True, "edible": True, "weight": 0,
        "eat_text": "You eat the brie wedge. It is transcendently delicious. You stand there feeling briefly validated as a person.",
    },
    # --- Fondue Caverns ---
    "fondue_torch": {
        "name": "fondue torch",
        "desc": "A torch whose flame smells faintly of gruyere. Provides light and enough heat to melt most wax.",
        "portable": True, "edible": False, "weight": 1,
        "use_text": "You hold the torch aloft. The warm light reveals all that the shadows were hiding.",
    },
    "gouda_chunk": {
        "name": "gouda chunk",
        "desc": "A hefty chunk of aged gouda with a thick wax rind. Heavy and satisfying.",
        "portable": True, "edible": True, "weight": 2,
        "eat_text": "You eat the gouda chunk. Nutty, caramelly, deeply correct. You feel heavier in the best way.",
    },
    "sun_cheese": {
        "name": "sun cheese",
        "desc": "A golden, rounded chunk of cheese that radiates warmth. Unmistakably solar in character.",
        "portable": True, "edible": True, "weight": 1,
        "eat_text": "You eat the sun cheese. You feel warm all over and faintly luminous. This was probably not meant to be eaten.",
    },
    # --- Blue Vein Grotto ---
    "blue_cheese_crumb": {
        "name": "blue cheese crumb",
        "desc": "A crumble of intensely pungent blue cheese. The smell alone could clear a room — or unblock a puzzle.",
        "portable": True, "edible": True, "weight": 0,
        "eat_text": "You eat the blue cheese crumb. Your sinuses immediately attempt to leave your body. You are fine. Mostly.",
    },
    "nose_plug": {
        "name": "nose plug",
        "desc": "A small cork nose plug on a string. Perfect for navigating environments of intense odor.",
        "portable": True, "edible": False, "weight": 0,
        "use_text": "You insert the nose plug. The world becomes blessedly odorless.",
    },
    "star_cheese": {
        "name": "star cheese",
        "desc": "A small, crystalline wedge of hard cheese with a sharp, astral smell. It sparkles faintly in low light.",
        "portable": True, "edible": True, "weight": 0,
        "eat_text": "You eat the star cheese. Sharp and startling, like eating ambition. You briefly see the cosmos. Then it passes.",
    },
    # --- Rat Court ---
    "rat_scroll": {
        "name": "rat scroll",
        "desc": (
            "A tiny scroll on the bench: 'THE COURT OF CHEESE acknowledges "
            "that passage through the Vault requires proof of cheese lineage "
            "OR one item of significant dairy value. The Barrister will "
            "accept a fine aged specimen in lieu of credentials.'"
        ),
        "portable": True, "edible": False, "weight": 0,
    },
    # --- Waxworks Vault ---
    "iron_chest": {
        "name": "iron chest",
        "desc": "A heavy iron chest on a plinth. Three symbols: a sun, a moon, and a star. Each has a small indentation.",
        "portable": False, "edible": False, "weight": 10,
    },
    # --- Ascension Platter ---
    "wheel_of_ascension": {
        "name": "Wheel of Ascension",
        "desc": (
            "The legendary Wheel of Ascension. Perfectly round, perfectly "
            "aged, radiating a golden warmth that makes you feel impossibly "
            "at home. The rind is inscribed with the names of every great "
            "cheese that ever lived."
        ),
        "portable": True, "edible": False, "weight": 1,
        "use_text": "You hold the Wheel of Ascension aloft. Golden light pours from it. This is what you came for.",
    },
    # --- Secret Nook ---
    "ancient_parcel": {
        "name": "ancient parcel",
        "desc": "A linen-wrapped parcel tied with twine. Very old. Smells extraordinary.",
        "portable": True, "edible": False, "weight": 1,
    },
    "cheesemaker_note": {
        "name": "cheesemaker's note",
        "desc": (
            "A handwritten note: 'To whoever finds this — the chest in the "
            "Vault opens when you place the Sun Cheese, Moon Cheese, and Star "
            "Cheese in their proper positions. The Sun Cheese is golden and "
            "warm. The Moon Cheese is pale and crescent-shaped. The Star "
            "Cheese is crystalline and sharp. I hid them across the Depths. "
            "Good luck. You will need it.' — M.F."
        ),
        "portable": True, "edible": False, "weight": 0,
    },
    # --- NPC-given items (start as "gone", placed during gameplay) ---
    "monks_medallion": {
        "name": "monk's medallion",
        "desc": "A brass medallion bearing the Cathedral seal. Smells faintly of incense and aged gouda. Official-looking.",
        "portable": True, "edible": False, "weight": 0,
    },
    "crescent_cheese": {
        "name": "crescent cheese",
        "desc": "A pale, crescent-shaped wedge of soft white cheese. It has a cool, luminous quality — like moonlight if moonlight were delicious.",
        "portable": True, "edible": True, "weight": 0,
        "eat_text": "You eat the crescent cheese. You feel contemplative and slightly romantic. Also still hungry.",
    },
}

# ============================================================
# NPCs
# ============================================================
# To add an NPC: add entry here, add "npc": "<id>" to a room.

NPCS = {
    "merchant": {
        "name": "Merchant Frombert",
        "desc": "A nervous man in a cheese-stained apron who eyes your hands suspiciously.",
        "talk_states": {
            0: ("'Welcome,' he says, not sounding welcoming. 'I have fine cheeses. "
                "You can't have any. Unless...' He eyes you. 'You wouldn't happen to "
                "have something official? A medallion perhaps? I've been expecting an "
                "inspector from the Cathedral.'"),
            1: ("Frombert leans in. 'Between us — the Rat Court has been pressuring "
                "me for a bribe. I can't pay. If you sorted them out... I'd have "
                "something for you. Something rare. Moon cheese.'"),
            2: ("'You've been a great help,' Frombert says, marginally less nervous. "
                "'Here.' He produces a crescent-shaped cheese from beneath the counter. "
                "'Moon cheese. Very rare. Try not to eat it — though honestly, I "
                "don't know what you're doing down there.'"),
        },
        "state": 0,
    },
    "monk": {
        "name": "Brother Caillé",
        "desc": "A serene cheese monk in a saffron robe, kneeling at a shrine.",
        "talk_states": {
            0: ("Brother Caillé opens one eye. 'Seeker. You have the look of one "
                "who has not yet tasted the deeper rinds.' He rises. 'The Cathedral "
                "bells must be rung in the ancient order. The Lexicon in the Library "
                "holds the sequence. Ring correctly, and the western door opens.' "
                "He closes his eye."),
            1: ("'The bells have spoken truly,' he says without opening his eyes. "
                "'You may proceed.' A pause. 'Take this. It belonged to my predecessor, "
                "who ventured into the Depths and came back smelling entirely of "
                "fondue. He said it might be useful.' He holds out a medallion."),
        },
        "state": 0,
    },
    "rat_barrister": {
        "name": "Reginald Whisklaw III, Barrister-at-Rind",
        "desc": "An enormous rat in a powdered wig and tiny robes. Enormously self-important.",
        "talk_states": {
            0: ("'HARRUMPH,' says Whisklaw. 'This court is in session! You wish to "
                "pass to the Vault? Then present credentials: a Cathedral medallion, "
                "OR a specimen of aged dairy deemed acceptable by this court.' He "
                "adjusts his wig. 'We also accept bribes. Officially, we do not.'"),
            1: ("'Very well,' says Whisklaw, accepting the offering. 'The court finds "
                "in your favor. Passage is granted.' He bangs a tiny gavel. The gallery "
                "applauds with their tails. 'Personal note: excellent choice of dairy.'"),
        },
        "state": 0,
    },
}

# ============================================================
# GAME STATE
# ============================================================

class GameState:
    def __init__(self):
        self.current_room = "cellar"
        self.inventory = []
        self.score = 0
        self.turns = 0
        self.visited = set(["cellar"])
        self.flags = {
            "plank_placed": False,
            "bells_rung": [],
            "library_door_open": False,
            "vault_passage_open": False,
            "chest_open": False,
            "game_won": False,
            "true_ending": False,
            "got_medallion": False,
            "rat_paid": False,
            "wearing_nose_plug": False,
            "fondue_revealed": False,
            "grotto_star_revealed": False,
            "secret_found": False,
            "wax_clue_found": False,
            "vault_placed": {"sun": False, "moon": False, "star": False},
            "death_count": 0,
            "hints_used": 0,
        }
        # item_id -> room_id | "inventory" | "gone"
        self.item_locations = {}
        self._init_item_locations()

    def _init_item_locations(self):
        for room_id, room in ROOMS.items():
            for item_id in room.get("items", []):
                self.item_locations[item_id] = room_id
        for item_id in ITEMS:
            if item_id not in self.item_locations:
                self.item_locations[item_id] = "gone"

    def room_items(self):
        return [i for i, loc in self.item_locations.items() if loc == self.current_room]

    def in_room(self, item_id):
        return self.item_locations.get(item_id) == self.current_room

    def in_inv(self, item_id):
        return item_id in self.inventory

    def accessible(self, item_id):
        return self.in_inv(item_id) or self.in_room(item_id)

    def take(self, item_id):
        self.item_locations[item_id] = "inventory"
        self.inventory.append(item_id)

    def drop_to_room(self, item_id):
        self.inventory.remove(item_id)
        self.item_locations[item_id] = self.current_room

    def remove(self, item_id):
        if item_id in self.inventory:
            self.inventory.remove(item_id)
        self.item_locations[item_id] = "gone"

    def place(self, item_id, room_id):
        self.item_locations[item_id] = room_id

    def add_score(self, pts):
        self.score += pts

# ============================================================
# OUTPUT HELPERS
# ============================================================

def wrap(text):
    paras = text.strip().split('\n')
    out = []
    for p in paras:
        p = p.strip()
        out.append(textwrap.fill(p, WIDTH) if p else '')
    return '\n'.join(out)

def say(text):
    print(wrap(text))
    print()

def header(text):
    print(f"\n{'=' * WIDTH}")
    print(f"  {text}")
    print(f"{'=' * WIDTH}\n")

def hr():
    print('-' * WIDTH)

# ============================================================
# LOOK / DESCRIBE
# ============================================================

def look(state):
    room = ROOMS[state.current_room]
    header(room["name"])
    say(room["desc"])

    visible = [ITEMS[i]["name"] for i in state.room_items()
               if not ITEMS[i].get("hidden", False)]
    if visible:
        say("You can see: " + ", ".join(visible) + ".")

    npc_id = room.get("npc")
    if npc_id:
        npc = NPCS[npc_id]
        say(f"{npc['name']} is here. {npc['desc']}")

    exits = list(room["exits"].keys())
    say("Exits: " + ", ".join(e.upper() for e in exits) + ".")

    if state.turns % 6 == 0 and state.turns > 0:
        say(f"[{random.choice(AMBIENT_LINES)}]")

# ============================================================
# MOVEMENT
# ============================================================

DIR_ALIASES = {
    "n": "north", "s": "south", "e": "east", "w": "west",
    "u": "up", "d": "down",
    "ne": "northeast", "nw": "northwest", "se": "southeast", "sw": "southwest",
}

def go(state, direction):
    direction = DIR_ALIASES.get(direction, direction)
    room = ROOMS[state.current_room]

    if direction not in room["exits"]:
        say("You can't go that way. There is only cheese — and not in that direction.")
        return

    target = room["exits"][direction]

    # --- Gate: Cathedral nave west door ---
    if state.current_room == "cathedral_nave" and direction == "west":
        if not state.flags["library_door_open"]:
            say("The western door is firmly locked. The inscription reads: 'Only those "
                "who ring in order shall pass.' You hear a faint ecclesiastical judgment.")
            return

    # --- Gate: Brie Bog south (plank needed) ---
    if state.current_room == "brie_bog" and direction == "south":
        if not state.flags["plank_placed"]:
            say("You step toward the bog and immediately sink to your knees in warm, "
                "creamy cheese. You extract yourself with great dignity (none). You need "
                "something to bridge this.")
            return
        say("You walk carefully across the plank you laid earlier, stepping over "
            "the gently gurgling brie.")

    # --- Gate: Blue Vein Grotto entry (nose plug needed) ---
    if target == "blue_vein_grotto" and not state.flags["wearing_nose_plug"]:
        say("You approach the Blue Vein Grotto and are immediately flattened by the "
            "smell. It is like being punched in the face by a very elegant fist made "
            "entirely of cheese. You stagger back.\n\nYou need something to protect your nose.")
        return

    # --- Gate: Waxworks Vault (rat court clearance) ---
    if state.current_room == "rat_court" and direction == "north":
        if not state.flags["vault_passage_open"]:
            say("Whisklaw raises a tiny paw. 'Not. Yet.' The gallery murmurs in legal "
                "agreement. You must satisfy the court first.")
            return

    # --- Gate: Ascension Platter (chest must be open) ---
    if target == "ascension_platter":
        if not state.flags["chest_open"]:
            say("The northern passage is sealed by hardened wax. Very solid. The vault "
                "chest must hold the key somehow.")
            return

    # Move
    state.current_room = target
    if target not in state.visited:
        state.visited.add(target)
        state.add_score(5)
        if ROOMS[target].get("secret"):
            state.flags["secret_found"] = True
            state.add_score(20)
            say("*** You've discovered a secret area! Score bonus awarded! ***")
    look(state)

# ============================================================
# FIND ITEM HELPER
# ============================================================

def find_item(state, name, inv=True, room=True):
    """Find item_id by name fragment."""
    name = name.lower().strip()
    pool = []
    if inv:
        pool += state.inventory
    if room:
        pool += state.room_items()
    for item_id in pool:
        item_name = ITEMS[item_id]["name"].lower()
        if name == item_id or name in item_name or item_name in name:
            return item_id
    return None

# ============================================================
# ITEM COMMANDS
# ============================================================

def cmd_take(state, args):
    if not args:
        say("Take what? This requires at least a noun.")
        return
    name = " ".join(args)
    item_id = find_item(state, name, inv=False, room=True)
    if not item_id:
        say(f"You don't see any '{name}' here worth taking.")
        return
    item = ITEMS[item_id]
    if not item.get("portable", True):
        say(f"The {item['name']} cannot be carried. It declines to be moved.")
        return
    state.take(item_id)
    say(f"Taken.")
    if item_id in ("fondue_torch", "parmesan_shard"):
        state.add_score(5)

def cmd_drop(state, args):
    if not args:
        say("Drop what?")
        return
    name = " ".join(args)
    item_id = find_item(state, name, inv=True, room=False)
    if not item_id:
        say(f"You're not carrying any '{name}'.")
        return
    # Cracker Causeway weight check
    if state.current_room == "cracker_causeway":
        item = ITEMS[item_id]
        remaining = sum(ITEMS[i].get("weight", 0) for i in state.inventory) - item.get("weight", 0)
        if remaining > 1:
            say("Even after dropping that, you'd still be too heavy for the causeway.")
            state.drop_to_room(item_id)
            say(f"You drop the {item['name']} anyway.")
            return
    state.drop_to_room(item_id)
    say(f"Dropped.")

def cmd_inventory(state):
    if not state.inventory:
        say("You carry nothing. You are an empty vessel, ready to be filled with cheese.")
        return
    say("You are carrying:")
    for item_id in state.inventory:
        say(f"  - {ITEMS[item_id]['name']}")
    total = sum(ITEMS[i].get("weight", 0) for i in state.inventory)
    say(f"Total weight: {total} cheese unit(s).")

def cmd_examine(state, args):
    if not args:
        look(state)
        return
    name = " ".join(args).lower()
    # Check NPC first
    npc_id = ROOMS[state.current_room].get("npc")
    if npc_id and name in NPCS[npc_id]["name"].lower():
        say(NPCS[npc_id]["desc"])
        return
    # Check room itself
    if name in ("room", "area", "around", "here"):
        look(state)
        return
    item_id = find_item(state, name)
    if not item_id:
        say(f"You see no '{name}' worth examining here.")
        return
    say(ITEMS[item_id]["desc"])

def cmd_eat(state, args):
    if not args:
        say("Eat what? The air? It does smell edible, but no.")
        return
    name = " ".join(args)
    item_id = find_item(state, name)
    if not item_id:
        say(f"You don't see any '{name}' to eat.")
        return
    item = ITEMS[item_id]
    if not item.get("edible", False):
        say(f"You attempt to eat the {item['name']}. Your body firmly refuses to cooperate.")
        return
    say(item.get("eat_text", f"You eat the {item['name']}. It is cheese. You feel appropriately."))
    state.remove(item_id)
    state.add_score(2)

# ============================================================
# USE / PUZZLES
# ============================================================

def cmd_use(state, args):
    if not args:
        say("Use what? On what?")
        return
    args_str = " ".join(args).lower()
    if " on " in args_str:
        parts = args_str.split(" on ", 1)
        item_name, target_name = parts[0].strip(), parts[1].strip()
    else:
        item_name, target_name = args_str, None

    item_id = find_item(state, item_name)
    if not item_id:
        say(f"You don't have or see any '{item_name}' here.")
        return

    # --- PUZZLE 1: Plank on Brie Bog ---
    if item_id == "rotting_plank" and state.current_room == "brie_bog":
        if state.flags["plank_placed"]:
            say("The plank bridge is already in place.")
            return
        state.flags["plank_placed"] = True
        state.remove("rotting_plank")
        ROOMS["brie_bog"]["exits"]["south"] = "bog_south"
        say("You lay the plank across the narrowest point of the brie bog. It bends "
            "alarmingly but holds. A path south is now passable.")
        state.add_score(15)
        return

    # --- PUZZLE 2: Knife on wax wheel ---
    if item_id == "old_knife" and target_name and "wax" in target_name:
        wax_id = find_item(state, "wax wheel")
        if not wax_id:
            say("There's no wax wheel to cut here.")
            return
        if state.flags["wax_clue_found"]:
            say("You already cut it open. There's nothing left inside.")
            return
        state.flags["wax_clue_found"] = True
        state.remove("wax_wheel")
        state.add_score(10)
        say("You slice through the wax wheel's coating. Inside is a hidden compartment. "
            "Within it: a folded scrap of cheese-cloth. On it is written:\n\n"
            "  'Sun = Gouda (warm, golden). Moon = Brie (pale, crescent). Star = Crystal.'\n\n"
            "Interesting. The vault chest symbols suddenly make more sense.")
        # Reveal sun and star cheese in the world
        state.place("sun_cheese", "fondue_caverns")
        state.place("star_cheese", "blue_vein_grotto")
        return

    # --- PUZZLE 3: Fondue torch (reveals sun cheese) ---
    if item_id == "fondue_torch" and state.current_room == "fondue_caverns":
        if not state.flags["fondue_revealed"]:
            state.flags["fondue_revealed"] = True
            state.add_score(5)
            if state.item_locations.get("sun_cheese") == "fondue_caverns":
                say("You hold up the fondue torch. The warm light reveals a previously "
                    "shadowed alcove in the eastern wall. A glowing golden chunk of cheese "
                    "sits within, radiating warmth like a small sun.")
            else:
                say("You hold up the torch. The caverns glow warmly. Nothing new to reveal.")
        else:
            say(ITEMS[item_id].get("use_text", "You hold the torch aloft."))
        return

    # --- PUZZLE 4: Nose plug ---
    if item_id == "nose_plug":
        if not state.flags["wearing_nose_plug"]:
            state.flags["wearing_nose_plug"] = True
            say("You insert the nose plug. The world becomes blessedly odorless. "
                "You can now enter areas of intense smell.")
        else:
            state.flags["wearing_nose_plug"] = False
            say("You remove the nose plug. The world's smells return immediately. "
                "You quickly put it back.")
            state.flags["wearing_nose_plug"] = True
        return

    # --- PUZZLE 5: Place vault cheeses in iron chest ---
    if item_id in ("sun_cheese", "crescent_cheese", "star_cheese") and state.current_room == "waxworks_vault":
        slot_map = {"sun_cheese": "sun", "crescent_cheese": "moon", "star_cheese": "star"}
        slot = slot_map[item_id]
        if state.flags["vault_placed"][slot]:
            say(f"The {slot} slot is already filled.")
            return
        if not state.in_inv(item_id):
            say(f"You need to be carrying the {ITEMS[item_id]['name']} to place it.")
            return
        state.flags["vault_placed"][slot] = True
        state.remove(item_id)
        say(f"You place the {ITEMS[item_id]['name']} in the {slot} indentation. It fits perfectly. The chest hums.")
        state.add_score(10)
        if all(state.flags["vault_placed"].values()):
            state.flags["chest_open"] = True
            state.place("wheel_of_ascension", "ascension_platter")
            state.add_score(25)
            say("All three slots are filled. The iron chest shudders, glows faintly, and with "
                "a sound like the last note of a very aged symphony — unlocks.\n\n"
                "The northern wall parts. Through it, golden light. And on a silver platter "
                "beyond... the Wheel of Ascension.")
        return

    # Generic use
    say(ITEMS[item_id].get("use_text", f"You use the {ITEMS[item_id]['name']}. Something may or may not have happened."))

def cmd_put(state, args):
    args_str = " ".join(args).lower()
    for prep in (" in ", " on ", " into ", " onto "):
        if prep in args_str:
            parts = args_str.split(prep, 1)
            return cmd_use(state, (parts[0].strip() + " on " + parts[1].strip()).split())
    say("Put what where? Try: PUT <item> ON <target>")

# ============================================================
# BELLS PUZZLE
# ============================================================

def cmd_ring(state, args):
    if state.current_room != "cathedral_nave":
        say("There's nothing to ring here. Unless you mean yourself.")
        return
    name = " ".join(args).lower()
    ring_map = {"gouda": "bell_rope_gouda", "brie": "bell_rope_brie", "emmental": "bell_rope_emmental"}
    bell_id = None
    for key, rid in ring_map.items():
        if key in name:
            bell_id = rid
            break
    if not bell_id:
        say("Ring which rope? The gouda rope, the brie rope, or the emmental rope?")
        return
    if bell_id in state.flags["bells_rung"]:
        say(f"That bell has already rung. It does not appreciate repetition.")
        return
    bell_name = bell_id.replace("bell_rope_", "").upper()
    state.flags["bells_rung"].append(bell_id)
    say(f"DONG! The {bell_name} bell rings out with a rich, slightly cheese-scented timbre.")

    correct = ["bell_rope_brie", "bell_rope_emmental", "bell_rope_gouda"]
    if len(state.flags["bells_rung"]) == 3:
        if state.flags["bells_rung"] == correct:
            state.flags["library_door_open"] = True
            state.add_score(20)
            say("Three perfect notes: BRIE, EMMENTAL, GOUDA. A magnificent resonance builds, "
                "then — CLUNK. The western door unlocks.\n\nThe way to the Rind Library is open.")
        else:
            say("Three notes ring out in the wrong order. A horrible discordant clang. "
                "Then silence. Then something that sounds very much like ecclesiastical disappointment.\n\n"
                "The bells reset. You'll need to try again.")
            state.flags["bells_rung"] = []

# ============================================================
# NPC COMMANDS
# ============================================================

def cmd_talk(state, args):
    npc_id = ROOMS[state.current_room].get("npc")
    if not npc_id:
        say("There's no one here worth talking to. The cheese remains mute.")
        return
    npc = NPCS[npc_id]

    # Advance monk state if bells have been rung
    if npc_id == "monk" and state.flags["library_door_open"] and npc["state"] == 0:
        npc["state"] = 1

    # Advance merchant state
    if npc_id == "merchant":
        if state.flags["rat_paid"] and npc["state"] == 1:
            npc["state"] = 2

    msg = npc["talk_states"][npc["state"]]
    say(f'{npc["name"]} says: {msg}')

    # Monk gives medallion on state 1
    if npc_id == "monk" and npc["state"] == 1 and not state.flags["got_medallion"]:
        state.flags["got_medallion"] = True
        state.place("monks_medallion", state.current_room)
        state.add_score(10)
        say("Brother Caillé sets the medallion on the shrine. You may take it.")

    # Merchant gives crescent cheese on state 2
    if npc_id == "merchant" and npc["state"] == 2 and state.item_locations.get("crescent_cheese") == "gone":
        state.place("crescent_cheese", state.current_room)
        state.add_score(15)
        say("Frombert produces a crescent-shaped cheese from beneath the counter and sets it down.")

def cmd_give(state, args):
    args_str = " ".join(args).lower()
    if " to " not in args_str:
        say("Give what to whom? Try: GIVE <item> TO <name>")
        return
    parts = args_str.split(" to ", 1)
    item_name, target_name = parts[0].strip(), parts[1].strip()

    item_id = find_item(state, item_name, inv=True, room=False)
    if not item_id:
        say(f"You don't have any '{item_name}'.")
        return

    npc_id = ROOMS[state.current_room].get("npc")
    if not npc_id:
        say("There's no one here to give things to.")
        return
    npc = NPCS[npc_id]

    # Merchant: show medallion to unlock state 1
    if npc_id == "merchant" and item_id == "monks_medallion" and npc["state"] == 0:
        say("Frombert examines the medallion with trembling hands. 'Genuine Cathedral seal! "
            "You ARE the inspector!' He begins preparing immediately.")
        npc["state"] = 1
        state.add_score(10)
        return

    # Rat Barrister: accept dairy or medallion for vault passage
    if npc_id == "rat_barrister" and npc["state"] == 0:
        dairy_items = {"gouda_chunk", "monks_medallion", "parmesan_shard", "brie_wedge", "brie_wedge"}
        if item_id in dairy_items:
            say(f"You offer the {ITEMS[item_id]['name']} to Reginald Whisklaw III. He examines it "
                "with legal precision, then accepts it with both paws.")
            npc["state"] = 1
            state.flags["vault_passage_open"] = True
            state.flags["rat_paid"] = True
            state.remove(item_id)
            state.add_score(20)
            say("A tiny gavel bangs. 'The court finds in your favor. The Vault is open to you.'\n"
                "The gallery applauds with their tails.")
            return
        else:
            say(f"Whisklaw examines the {ITEMS[item_id]['name']} with one eye. 'This is not dairy.' "
                "He sets it aside.")
            return

    say(f"{npc['name']} looks at the {ITEMS[item_id]['name']} politely but does not take it.")

# ============================================================
# SEARCH (Secret Room)
# ============================================================

def cmd_search(state, args):
    if state.current_room == "rind_library" and not state.flags["secret_found"]:
        say("You run your hand along the shelves. Most hold only scrolls. But one shelf — "
            "labeled 'EXPERIMENTAL PROCESSES' — wobbles slightly. You push it, and it "
            "swings inward, revealing a hidden room beyond!")
        ROOMS["rind_library"]["exits"]["in"] = "secret_nook"
        state.add_score(5)
        return
    say("You search carefully. You find nothing new, which is itself a kind of information.")

# ============================================================
# READ
# ============================================================

def cmd_read(state, args):
    name = " ".join(args)
    item_id = find_item(state, name)
    if not item_id:
        say(f"You don't see any '{name}' to read.")
        return
    say(ITEMS[item_id]["desc"])

# ============================================================
# CRACKER CAUSEWAY PUZZLE
# ============================================================

def cmd_cross(state, args):
    if state.current_room == "cracker_causeway":
        total = sum(ITEMS[i].get("weight", 0) for i in state.inventory)
        if total > 1:
            say(f"You step onto the causeway. The crackers crack. Then crumble. Then you are "
                "falling through a chasm of cracker dust, which would be funny if you weren't "
                "in it.\n\nYou land on a ledge below, bruised but alive. You climb back up.\n"
                f"(Current carry weight: {total}. Limit: 1. You'll need to drop something.)")
            state.flags["death_count"] = state.flags.get("death_count", 0) + 1
        else:
            say("You cross the causeway carefully, weight perfectly balanced. The crackers "
                "creak but hold. The Blue Vein Grotto lies ahead.")
            go(state, "east")
    else:
        say("There's nothing to cross here.")

# ============================================================
# SCORE / HELP / HINTS
# ============================================================

HINTS = [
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
]

def cmd_hint(state):
    idx = min(state.flags["hints_used"], len(HINTS) - 1)
    say(f"Hint {idx + 1}: {HINTS[idx]}")
    state.flags["hints_used"] += 1
    if state.flags["hints_used"] >= len(HINTS):
        say("(You have heard all available hints. You are now on your own, as cheese intended.)")

def cmd_score(state):
    total = 180
    say(f"Score: {state.score}/{total} | Turns: {state.turns} | Deaths: {state.flags.get('death_count', 0)}")
    milestones = []
    if state.flags["plank_placed"]:       milestones.append("Crossed the Brie Bog")
    if state.flags["library_door_open"]:  milestones.append("Unlocked the Cathedral")
    if state.flags["vault_passage_open"]: milestones.append("Satisfied the Rat Court")
    if state.flags["chest_open"]:         milestones.append("Opened the Waxworks Vault")
    if state.flags["secret_found"]:       milestones.append("Found the Secret Nook")
    if state.flags["game_won"]:           milestones.append("*** RECOVERED THE WHEEL OF ASCENSION ***")
    if milestones:
        say("Milestones: " + " | ".join(milestones))

def cmd_help():
    say(
        "COMMANDS\n"
        "  LOOK (L)              Describe your surroundings\n"
        "  EXAMINE <thing> (X)   Look at an item, NPC, or feature\n"
        "  GO <direction>        Move: NORTH/N, SOUTH/S, EAST/E, WEST/W, UP, DOWN, OUT\n"
        "  TAKE / GET <item>     Pick up an item\n"
        "  DROP <item>           Drop an item\n"
        "  INVENTORY (I)         List what you're carrying\n"
        "  EAT <item>            Eat something\n"
        "  USE <item>            Use an item (or: USE X ON Y)\n"
        "  PUT <item> ON <thing> Place an item on/in something\n"
        "  GIVE <item> TO <name> Give an item to someone\n"
        "  TALK TO <name>        Talk to an NPC\n"
        "  RING/PULL <bell>      Ring a bell (Cathedral Nave only)\n"
        "  READ <item>           Read a readable item\n"
        "  SEARCH                Search the area carefully\n"
        "  CROSS                 Cross an obstacle (Cracker Causeway)\n"
        "  SMELL                 Smell your surroundings\n"
        "  SCORE                 Show score and milestones\n"
        "  HINT                  Get a hint (limited supply)\n"
        "  SAVE                  Save your game (generates a code)\n"
        "  LOAD <code>           Load a saved game\n"
        "  QUIT                  Exit the game\n"
        "  HELP                  Show this list"
    )

# ============================================================
# SAVE / LOAD
# ============================================================

def cmd_save(state):
    data = {
        "room": state.current_room,
        "inv": state.inventory,
        "score": state.score,
        "turns": state.turns,
        "visited": list(state.visited),
        "flags": state.flags,
        "locs": state.item_locations,
        "npc_states": {k: v["state"] for k, v in NPCS.items()},
        "room_exits": {r: dict(ROOMS[r]["exits"]) for r in ROOMS},
    }
    code = base64.b64encode(zlib.compress(json.dumps(data).encode())).decode()
    say(f"SAVE CODE (copy this entire line):\n{code}")

def cmd_load(state, args):
    if not args:
        say("Provide a save code: LOAD <code>")
        return
    try:
        raw = zlib.decompress(base64.b64decode(args[0])).decode()
        data = json.loads(raw)
        state.current_room = data["room"]
        state.inventory = data["inv"]
        state.score = data["score"]
        state.turns = data["turns"]
        state.visited = set(data["visited"])
        state.flags = data["flags"]
        state.item_locations = data["locs"]
        for k, v in data["npc_states"].items():
            if k in NPCS:
                NPCS[k]["state"] = v
        for r, exits in data["room_exits"].items():
            if r in ROOMS:
                ROOMS[r]["exits"] = exits
        say("Game loaded. Welcome back, Curd Seeker.")
        look(state)
    except Exception as e:
        say(f"Could not load that save code. It may be corrupted. ({e})")

# ============================================================
# WIN CONDITIONS
# ============================================================

def check_win(state):
    if state.in_inv("wheel_of_ascension") and state.current_room == "ascension_platter":
        if not state.flags["game_won"]:
            state.flags["game_won"] = True
            state.add_score(50)
            if state.flags["secret_found"] and state.score >= 140:
                state.flags["true_ending"] = True
                ending_true()
            else:
                ending_normal(state)
            return True
    return False

def ending_normal(state):
    header("THE WHEEL OF ASCENSION — RECOVERED")
    say(
        "You place the Wheel of Ascension on the silver platter.\n\n"
        "There is a sound like a thousand cheese caves exhaling simultaneously. "
        "The golden light intensifies, then softens into something warm and permanent.\n\n"
        "A voice — rich as aged cheddar, vast as a mountain of parmesan — says only:\n\n"
        "  'Well done, Curd Seeker. The snacks are now, and shall always be, perfect.'\n\n"
        "A small card materializes in your hand:\n\n"
        "  CERTIFICATE OF ACHIEVEMENT\n"
        "  For the Recovery of the Wheel of Ascension\n"
        "  Signed, The Grand Dairy\n"
        "  P.S. — Perfect snacks. Forever. We meant it.\n\n"
        "You have won."
    )
    say(f"FINAL SCORE: {state.score} | TURNS: {state.turns}")
    say("(Hint: find the secret room and score higher for the TRUE CHEESE ending!)")

def ending_true():
    header("*** THE TRUE CHEESE ENDING ***")
    say(
        "You place the Wheel of Ascension on the silver platter.\n\n"
        "But you are not alone. The spirit of the ancient Cheesemaker — M.F., whose "
        "note you found hidden in the secret nook — materializes beside you, "
        "incorporeal and smelling faintly of aged comté.\n\n"
        "'You found everything,' she says, with something approaching awe. 'The secret. "
        "The clues. Every last crumb. I've been waiting in this place for a very long time.'\n\n"
        "The Wheel glows. The platter glows. You glow, a little.\n\n"
        "'It was always meant for someone who CARED,' she continues. 'Not a hero. Not a "
        "warrior. A Curd Seeker. Someone who would eat the blue cheese crumb just to see "
        "what happened.'\n\n"
        "The cheese gods appear: enormous, luminous, and dairy-scented. They bestow upon "
        "you not just perfect snacks forever, but the title of GRAND CURD MASTER and a "
        "modest but sincere stipend.\n\n"
        "The Cheesemaker smiles and fades, whispering:\n\n"
        "  'Remember: every rind has a story.'\n\n"
        "You have achieved the TRUE CHEESE ENDING.\n"
        "You have found everything there is to find.\n"
        "You are, in the truest sense, complete."
    )

# ============================================================
# PARSER
# ============================================================

FALLBACKS = [
    "That is not a good idea, even by cheese standards.",
    "The Depths of Fromage do not respond to that command.",
    "You attempt this with great conviction. Nothing happens.",
    "The cheese regards your input with polite incomprehension.",
    "A hollow sound echoes. Nothing changes.",
    "That's not something a Curd Seeker does. (Or: not here, anyway.)",
    "A faint creak suggests the universe found that mildly amusing.",
]

def parse(state, raw):
    tokens = raw.strip().lower().split()
    if not tokens:
        say("(Silence is not a command.)")
        return

    verb = tokens[0]
    args = [t for t in tokens[1:] if t not in ("the", "a", "an", "some", "at")]

    # Direction shortcuts
    if verb in DIR_ALIASES or verb in ("north", "south", "east", "west", "up", "down", "out",
                                        "northeast", "northwest", "southeast", "southwest"):
        go(state, verb)
        state.turns += 1
        return

    # Verb aliases
    aliases = {
        "l": "look", "x": "examine", "i": "inventory", "inv": "inventory",
        "get": "take", "pick": "take", "grab": "take",
        "q": "quit", "exit": "quit", "bye": "quit",
        "pull": "ring", "z": "wait", "wait": "wait",
        "speak": "talk", "ask": "talk",
        "inspect": "examine", "check": "examine",
        "place": "use", "insert": "use",
    }
    verb = aliases.get(verb, verb)

    state.turns += 1

    if verb == "look":
        if args:
            cmd_examine(state, args)
        else:
            look(state)
    elif verb == "go":
        go(state, " ".join(args))
    elif verb == "examine":
        cmd_examine(state, args)
    elif verb == "take":
        if args and args[0] == "up":
            args = args[1:]
        cmd_take(state, args)
    elif verb == "drop":
        cmd_drop(state, args)
    elif verb == "inventory":
        cmd_inventory(state)
    elif verb == "eat":
        cmd_eat(state, args)
    elif verb == "use":
        cmd_use(state, args)
    elif verb == "put":
        cmd_put(state, args)
    elif verb == "give":
        cmd_give(state, args)
    elif verb == "talk":
        if args and args[0] == "to":
            args = args[1:]
        cmd_talk(state, args)
    elif verb == "ring":
        cmd_ring(state, args)
    elif verb == "read":
        cmd_read(state, args)
    elif verb == "search":
        cmd_search(state, args)
    elif verb == "cross":
        cmd_cross(state, args)
    elif verb == "score":
        cmd_score(state)
    elif verb == "hint":
        cmd_hint(state)
    elif verb == "help":
        cmd_help()
    elif verb == "save":
        cmd_save(state)
    elif verb == "load":
        cmd_load(state, args)
    elif verb == "quit":
        say("Farewell, Curd Seeker. May your snacks always be perfect.")
        sys.exit(0)
    elif verb == "wait":
        say("Time passes. Cheese ages. Nothing changes.")
    elif verb == "smell":
        smells = {
            "brie_bog": "Warm brie and existential softness.",
            "fondue_caverns": "Hot gruyere and geological time.",
            "blue_vein_grotto": "Someone weaponized a cave. You are briefly blind.",
            "rat_court": "Legal proceedings and old cheddar.",
            "ascension_platter": "Every good cheese you've ever eaten, combined into one perfect moment.",
        }
        say(smells.get(state.current_room, "It smells of cheese. As expected."))
    elif verb in ("taste", "lick"):
        say("You taste the air. It tastes of cheese. You are not surprised, and yet — satisfied.")
    elif verb in ("jump", "leap", "hop"):
        say("You jump. The cheese does not react. Physics, however, does.")
    elif verb in ("attack", "hit", "kill", "fight"):
        say("Violence against cheese is not condoned. Please try communication, cunning, or snacks.")
    elif verb in ("cry", "weep"):
        say("You weep softly. The cheese is unmoved, but the fondue seems slightly saltier.")
    elif verb in ("laugh", "chuckle"):
        say("Your laughter echoes. Somewhere, a rat is unamused.")
    elif verb == "open":
        if "chest" in " ".join(args) and state.current_room == "waxworks_vault":
            if state.flags["chest_open"]:
                say("The chest is already open.")
            else:
                say("The chest is sealed by three symbol-shaped indentations. You'll need to fill them.")
        else:
            say("You try to open it. It is either already open, or it is not openable.")
    elif verb in ("climb", "ascend"):
        if state.current_room == "cellar":
            go(state, "up")
        else:
            say("There's nothing to climb here.")
    elif verb in ("xyzzy", "plugh", "plover", "abracadabra"):
        say("A hollow voice says: 'That only works in other games. This one is about cheese.'")
    elif verb in ("diagnose", "status"):
        cmd_score(state)
    elif verb in ("yes", "no", "maybe"):
        say("A bold stance. The cheese notes this.")
    elif verb == "version":
        say("The Wheel of Ascension, v1.0 — a cheese adventure.")
    else:
        say(random.choice(FALLBACKS))

    check_win(state)

# ============================================================
# MAIN LOOP
# ============================================================

def main():
    print(TITLE)
    say(INTRO)
    state = GameState()
    look(state)

    while True:
        try:
            hr()
            raw = input("> ").strip()
            if not raw:
                continue
            parse(state, raw)
            if state.flags.get("game_won"):
                break
        except KeyboardInterrupt:
            print()
            say("Farewell, Curd Seeker. May your snacks always be perfect.")
            break
        except EOFError:
            break

if __name__ == "__main__":
    main()
