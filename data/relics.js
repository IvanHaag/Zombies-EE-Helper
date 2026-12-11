/* Cursed Relics. Sources: AllThings.how (AT), GameRant (GR + Wrestling Belt guide), Gamer.org (GO), MitchCactus (MC, Ashes only). */
window.RELIC_RULES = {
  rules: [
    "30 relics in 3 tiers: Grim (trial from round 20), Sinister (round 40), Wicked (round 60).",
    "Each relic has a setup. Finishing it opens a portal near a key spot. Clear the trial (usually 4 waves, alternating regular zombies and HVTs; Paradox Junction uses a 5-wave timed version) and the relic is added to your loadout.",
    "Equipped relics are Cursed-mode handicaps chosen in the pre-game lobby. They can't be changed once the match starts. The more you equip, the bigger the tier rewards.",
    "Finish each setup in one sitting. Save-and-quit mid-setup often wipes progress, and some pickups despawn when the round rolls over.",
    "Rex Infernus has no relics."
  ],
  tierRewards: [
    ["Tier 1 (Grim)", "Golden Armor wall buy (45,000 points after Level 3 armor)"],
    ["Tier 2 (Sinister)", "Ultra weapon rarity (17,500 salvage from Common)"],
    ["Tier 3 (Wicked)", "Pack-a-Punch Level 4 (100,000 Essence after PaP 3)"]
  ],
  verify: "AllThings.how says Sinister trials only show up once every Grim relic is equipped, and Wicked needs a Tier 2 setup. MitchCactus says only Bus and Dragon need Tier II. If a trial doesn't spawn, equip more relics."
};

window.RELICS = {
  ashes: [
    { name: "Lawyer's Pen", tier: "Grim", round: 20, prereq: "Napalm Burst or Molotovs", effect: "Shock Mimic props appear on the map",
      steps: ["Light 3 red candles with fire: Ashwood (Ruby Rabbit), Lost Cabins, Vandorn Farm.", "Do the portal trial at Vandorn Farm (Shock Mimic waves)."] },
    { name: "Dragon Wings", tier: "Grim", round: 20, prereq: "—", effect: "Normal power-up drops disabled",
      steps: ["Take the Vandorn Farm jump pad to Janus Towers Plaza and shoot the 3 purple targets mid-flight (left pylon, right tower, above Janus Tower).", "Trial at the Farmhouse portal: dodge explosive power-ups."],
      verify: "Guides call the targets purple targets, portals or orbs. Probably the same objects." },
    { name: "Teddy Bear", tier: "Grim", round: 20, prereq: "Aether Shroud + Necrofluid Gauntlet", effect: "Round start delay cut by 75%",
      steps: ["Find all 10 hidden Mister Peeks bears (between the Vandorn silo and Exit 115).", "Trial portal near the Farm armor wall buy (bullets cost 100 Essence during it)."],
      verify: "MitchCactus says you shoot the dolls and that the effect is a higher spawn rate. The others say collect them, and a 75% shorter round delay." },
    { name: "Vril Sphere", tier: "Sinister", round: 40, prereq: "—", effect: "You can only carry 4 Perk-a-Colas",
      steps: ["Lure a Doppelghast onto a jump pad and kill it with the pad.", "Portal trial (Zarya Cosmodrome per MitchCactus)."] },
    { name: "Samantha's Drawing", tier: "Sinister", round: 40, prereq: "Weapons of every rarity", effect: "Every weapon swaps each round (keeps PaP and rarity)",
      steps: ["Feed Chompy (the garbage can) one weapon of each rarity in order: Common (gray), Uncommon, Rare, Epic, Legendary.", "Portal trial."],
      verify: "MitchCactus adds a Wonder Weapon as the last item." },
    { name: "Focusing Stone", tier: "Sinister", round: 40, prereq: "—", effect: "No Self-Revive Kits",
      steps: ["Melee a Zursa for a wine bottle.", "Finish a Legendary T.E.D.D. Task.", "Shoot the bottles in the Blackwater Lake cabin in the order they exploded.", "Portal trial."] },
    { name: "Bus", tier: "Wicked", round: 60, prereq: "Traps", effect: "Enemy health regenerates",
      steps: ["At round 60+, survive a full round killing zombies ONLY with traps.", "Portal trial (Blackwater Lake per MitchCactus)."],
      verify: "MitchCactus says instead: a full round without taking damage, in a Tier II+ run, then a 6-wave trial where weapon damage can't finish enemies." },
    { name: "Dragon", tier: "Wicked", round: 60, prereq: "Main quest in the same match", effect: "All Ammo Crates removed",
      steps: ["Finish the Ashes main quest on round 60 or later.", "Use the red portal outside the Blackwater Lake house. Only explosive damage works in the trial (6 waves per MitchCactus)."] },
    { name: "Blood Vials", tier: "Wicked", round: 60, prereq: "Start early", effect: "All augments disabled",
      steps: ["Every 10 rounds the red telephone rings. Answer it 5 times between rounds 10 and 60.", "Portal trial at round 60."],
      tip: "Start answering at round 10. Missing one ring means you can't reach 5 before round 60." }
  ],
  astra: [
    { name: "Gong", tier: "Grim", round: 20, prereq: "Tesla Storm field upgrade + Dead Wire", effect: "Field upgrade starts charged but only refills from Full Power",
      steps: ["Electrify a zombie carrying a lightning rod near each of the 3 lightbulbs, using Tesla Storm + Dead Wire.", "Portal trial."] },
    { name: "Seed", tier: "Grim", round: 20, prereq: "A gray (Common) pistol", effect: "Mystery Box disabled",
      steps: ["With a gray pistol, kill exactly as many zombies as the current round number. Don't use that weapon again after hitting the target.", "Portal trial."] },
    { name: "Spider Fang", tier: "Sinister", round: 40, prereq: "Wisp Tea", effect: "Perk prices never drop",
      steps: ["Melee-kill O.S.C.A.R. while your Wisp is targeting him.", "Portal trial."],
      tip: "O.S.C.A.R.'s health is set when he spawns. Leave an early one alive for an easier melee kill." },
    { name: "Matryoshka Doll", tier: "Sinister", round: 40, prereq: "Mars open (inferred: main quest up to the teleport) + C4", effect: "Salvage drops halved",
      steps: ["On Mars, kill zombies standing on the central circle with C4.", "Portal trial."] },
    { name: "Golden Spork", tier: "Wicked", round: 60, prereq: "Mars open (inferred) + Mangler Cannon", effect: "Enemies deal double damage",
      steps: ["At round 60+, fire a Mangler Cannon through the Mars portal and kill 10+ zombies in the Machina Astralis room.", "Portal trial."] },
    { name: "Civil Protector Head", tier: "Wicked", round: 60, prereq: "PhD Flopper", effect: "You lose a perk every 100 kills",
      steps: ["At round 60+, solve the chandelier candle puzzle with PhD Flopper, using the blinking lights on Ol' Tessie as the code.", "Portal trial."] }
  ],
  paradox: [
    { name: "Rocket", tier: "Grim", round: 20, prereq: "Brain Rot", effect: "No scorestreaks",
      steps: ["Pet a Brain Rot dog (a Rad-Hound turned by Brain Rot) on a dog round.", "Pet a D.A.W.G. at round 20.", "Portal trial (5-wave timed)."],
      verify: "AllThings.how says pet the Rad-Hound BEFORE round 20; GameRant and Gamer.org say at round 20." },
    { name: "Summoning Key", tier: "Sinister", round: 40, prereq: "—", effect: "Zombies explode on death, hurting nearby players",
      steps: ["Find the dog collar and the tennis ball.", "Place them at the dog grave (you reach it by going down) at round 40+.", "Portal trial."] },
    { name: "Mangler Helmet", tier: "Wicked", round: 60, prereq: "Mister Peeks field upgrade", effect: "No Arsenal machine",
      steps: ["Use the Mister Peeks field upgrade on the Mystery Box and grab Mister Peeks.", "Place him on the mailboxes and claim the Ultra knife at round 60.", "Portal trial."] }
  ],
  totenreich: [
    { name: "Power Switch", tier: "Grim", round: 20, prereq: "Combat Axes", effect: "Tactical and lethal equipment randomize each round",
      steps: ["Throw Combat Axes at the 4 bear belts in Blodheim Hall in the correct order.", "Portal trial."],
      verify: "No guide gives the belt order. Try the orders until it triggers." },
    { name: "Wrestling Belt", tier: "Grim", round: 20, prereq: "Jötunn Star quest in progress", effect: "Wall buys randomize each round",
      steps: ["BEFORE taking the Jötunn Star at the top of the lighthouse, grab the Mr. Peeks ammo magazine from the weapon crate left of it.",
              "Get 50 kills with EVERY Totenreich wall buy (14 normal + 3 in the secret room you reach by teleporting from Tyr's Head) plus the Jötunn Star. No underbarrel or ammo-mod kills; PaP is fine. The 50th kill triggers a Mr. Peeks laugh.",
              "Portal on the wall by the Arsenal in Eidskallen Square. 4 waves; your weapons are taken at the end of each wave, so bank Essence."],
      verify: "AllThings.how and Gamer.org still list it as unsolved. The method is from GameRant's dedicated guide (Oct 2026)." },
    { name: "Stuffed Elephant", tier: "Sinister", round: 40, prereq: "No perks", effect: "Longer delay before health regen",
      steps: ["Survive 40 rounds without buying or acquiring a single perk.", "Portal trial."],
      tip: "Plan it as a dedicated run. It clashes with the free perks from side EEs." },
    { name: "Dancing Arnie", tier: "Sinister", round: 40, prereq: "Jötunn Star", effect: "Perk machines give random perks",
      steps: ["Cook the chili with unique ingredients (not documented).", "Feed Mister Peeks 75 souls with the Jötunn Star at Blodheim Hall.", "Portal trial."] },
    { name: "Agarthan Device", tier: "Wicked", round: 60, prereq: "Richtofen side quest (round 15+)", effect: "Zombie type randomizes each round",
      steps: ["During Richtofen's side quest, collect the 3 Mister Peeks parts and place them on the throne.", "Portal trial."] },
    { name: "Music Box", tier: "Wicked", round: 60, prereq: "Sniper rifle", effect: "Enemies only take critical damage",
      steps: ["At round 60+, get 5 sniper-rifle headshot kills from inside Tyr's Head.", "Portal trial."] }
  ],
  kowakujo: [
    { name: "Gramophone", tier: "Grim", round: 20, prereq: "—", effect: "Bullets hit harder, but each shot uses 2 rounds",
      steps: ["Pick up the drumsticks and repeat the drum sequence in the Kitchens.", "Portal trial."] },
    { name: "Druid Stone", tier: "Grim", round: 20, prereq: "Take no damage", effect: "No bleed-out bar; Self-Revive Kits revive instantly",
      steps: ["Reach round 20 without taking any damage.", "Portal trial."] },
    { name: "Valkyrie Helmet", tier: "Sinister", round: 40, prereq: "—", effect: "Lingering in one area spawns damaging electric fields",
      steps: ["Assemble the 4 ceramic shards.", "Activate the Cat Café and feed 50 zombie souls to the catnip.", "Portal trial."] },
    { name: "Film Reel", tier: "Sinister", round: 40, prereq: "Essence for 10 PaPs", effect: "You can only carry one Pack-a-Punched weapon",
      steps: ["Pack-a-Punch 10 different weapons.", "Portal trial."] },
    { name: "Dragon Egg", tier: "Wicked", round: 60, prereq: "Murder board solved on the FIRST try", effect: "Elites and specials in normal spawns randomize",
      steps: ["Solve the murder mystery correctly on your first submission to earn the Path of Sorrows.", "Strike the Japanese symbols around the map with the sword.", "Portal trial."],
      tip: "Use the Murder Board solver and double-check every painting before you light the incense." },
    { name: "Mannequin Turret", tier: "Wicked", round: 60, prereq: "Never fail an Assault Wave", effect: "No starting armor; only gold wall-buy armor",
      steps: ["Reach round 60 without failing a single Assault Wave.", "Portal trial."] }
  ],
  rex: []
};
window.RELIC_SOURCES = [
  "https://allthings.how/all-30-cursed-relics-in-black-ops-7-zombies-effects-and-unlock-conditions/",
  "https://gamerant.com/black-ops-7-zombies-all-relics-effects-locations/",
  "https://gamerant.com/black-ops-7-zombies-wrestling-belt-relic-guide/",
  "https://www.gamer.org/black-ops-7-zombies-all-cursed-relics/",
  "https://mitchcactus.co/blog/call-of-duty/all-relics-in-bo7-zombies-and-how-to-unlock-them/"
];
