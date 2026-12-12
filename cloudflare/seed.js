const randomUUID = () => crypto.randomUUID();

const record = (data, sort) => ({ id: randomUUID(), data, sort });

export function createInitialDatabase() {
  const addons = [
    {
      slug: 'cubanes-java-pvp', name: "Cubane's Java PvP",
      summary: 'The most accurate recreation of Java PvP in Bedrock Edition.',
      description: 'Java Edition combat, rebuilt on Bedrock: damage, knockback, cooldowns, shields, maces, offhand and crystal/cart PvP.\n\nRecreates Java-style attack cooldowns and indicators, critical hits, sprint hits, sweeping attacks, damage and armor formulas, attribute swapping, mace and spear mechanics, Java-like shields, and offhand support for many items.\n\nAlso includes crystal, anchor and cart PvP mechanics, effect timers, armor HUD, saturation display, a debug screen and hitboxes. Configure the addon with /cubane:javapvpconfigs.',
      features: ['Java attack cooldowns and attack indicator', 'Java-style damage, armor and knockback', 'Critical, sprint and sweeping hits', 'Mace and spear mechanics', 'Java-style shields and axe disabling', 'Offhand support for many items', 'Crystal, anchor and cart PvP', 'Armor HUD, effect timers and debug tools'],
      tags: ['Java PvP', 'Combat', 'Bedrock', 'PvP Mechanics'], categories: ['PvP', 'Combat'],
      curseforgeUrl: 'https://www.curseforge.com/minecraft-bedrock/addons/cubanes-java-pvp',
      thumbnail: '/assets/javapvp-cover.jpg', gallery: [], compatibility: '', featured: true,
    },
    {
      slug: 'altar-smp', name: 'Altar SMP',
      summary: 'Forge legends. Rule the SMP. 26 legendary weapons with unique abilities.',
      description: 'Altar SMP Revamped brings 26 legendary weapons to your world. Each one is crafted at its own altar from rare materials and has unique abilities, a custom 3D model, particles and sounds. Each altar can only be crafted from once and legendaries cannot be stashed in chests, so the whole server fights over who gets to hold them.\n\nIncludes floating altar labels, customizable ability controls, a cooldown bar, teammate trust system, safe zones, an in-game recipe book and editor, weapon configuration, copper armor and a Copper Pickaxe.',
      features: ['26 legendary weapons', 'Custom 3D models, particles and sounds', 'Unique altar recipes', 'Customizable ability controls', 'Ability cooldown bar', 'Team trust system and safe zones', 'Recipe book and admin recipe editor', 'Weapon configuration menu', 'Copper armor and Copper Pickaxe'],
      tags: ['SMP', 'Legendary Weapons', 'Abilities', 'Survival'], categories: ['SMP', 'Weapons'],
      curseforgeUrl: 'https://www.curseforge.com/minecraft-bedrock/addons/altar-smp',
      thumbnail: '/assets/altar-thumb.jpg', gallery: ['/assets/altar-cover.png'], compatibility: "Works with Blurry's and Cubane's Java PvP.", featured: true,
    },
    {
      slug: 'glitch-smp', name: 'Glitch SMP',
      summary: '36 glitch items that give players unique powers and abilities.',
      description: 'Glitch SMP brings the Glitch SMP experience to Minecraft Bedrock Edition. It adds 36 glitch items, each with a special power. Players can hold two glitches at once, activate them with sneak controls, and each ability has a cooldown. When a player dies, their glitches can drop for others to take.\n\nAbilities include Dash, Teleport, Glide, Freeze, Virus, Inventory, Telekinesis, Raycast, Immunity, Invis, Morph, Herobrine, X-Ray, Enchanter and more. Special items include the Mace of Malfunction and Corrupted Chestplate.',
      features: ['36 unique glitches', 'Movement and teleport abilities', 'Combat and player-interaction powers', 'Transformations such as Morph and Herobrine', 'Utility abilities such as X-Ray and Shulker', 'Individual cooldowns', 'Glitches can drop when players die', 'Mace of Malfunction and Corrupted Chestplate'],
      tags: ['SMP', 'Glitches', 'Abilities', 'Survival', 'Powers'], categories: ['SMP', 'Abilities'],
      curseforgeUrl: 'https://www.curseforge.com/minecraft-bedrock/addons/glitch-smp',
      thumbnail: '/assets/glitch-cover.jpg', gallery: [], compatibility: '', featured: true,
    },
    {
      slug: 'mace-cooldown', name: 'Mace Cooldown',
      summary: 'A customizable cooldown system for the Mace to improve PvP balance.',
      description: 'A lightweight Minecraft Bedrock utility that introduces a global cooldown period for the Mace. Right-click while holding the Mace to check its status. Chat notifications show when the Mace is ready or how much time remains. The cooldown only triggers when the Mace is used on players.\n\nAdministrators with the Admin tag can configure the cooldown duration. The default is 180 seconds, and settings persist in the world.',
      features: ['Global mace cooldown', 'Customizable cooldown duration', 'In-game status and countdown notifications', 'Admin permission tag', 'Persistent world settings', 'Cooldown triggers when used on players'],
      tags: ['PvP', 'Mace', 'Cooldown', 'Utility'], categories: ['PvP', 'Utility'],
      curseforgeUrl: 'https://www.curseforge.com/minecraft-bedrock/addons/mace-cooldown',
      thumbnail: '/assets/mace-cover.jpg', gallery: [], compatibility: '', featured: false,
    },
    {
      slug: 'orbital-strikes', name: 'Orbital Strike Cannons',
      summary: 'Orbital strikes and custom fishing rod abilities inspired by Unstable SMP.',
      description: 'This addon brings three custom fishing rod abilities inspired by Unstable SMP to Minecraft Bedrock: Nuke Shot, Stab Shot and Wolf Rod. Server administrators can configure strike strength, concentration, distance, trigger names and which abilities are enabled.\n\nSupports custom rods created with /spawnrods or renamed fishing rods when custom rods are disabled. An item-clear option helps clean up leftover items after strikes.',
      features: ['Nuke Shot, Stab Shot and Wolf Rod', 'Configurable strike behavior', 'Customizable strength, concentration and distance', 'Custom trigger names', 'Custom or renamed fishing rods', 'Admin configuration commands', 'Optional item cleanup'],
      tags: ['Unstable SMP', 'Orbital Strikes', 'PvP', 'Custom Items'], categories: ['PvP', 'SMP'],
      curseforgeUrl: 'https://www.curseforge.com/minecraft-bedrock/addons/orbital-strikes',
      thumbnail: '/assets/orbital-cover.jpg', gallery: [], compatibility: '', featured: false,
    },
  ].map((item, index) => record(item, index));

  const weaponFiles = [
    'ancient-blade', 'bloodlust', 'bone-blade', 'copper-boots', 'copper-chestplate',
    'copper-helmet', 'copper-leggings', 'copper-pickaxe', 'crazy-slots', 'cutlass',
    'dragonrend', 'earth-gauntlet', 'echo', 'eclipse', 'frost-scythe', 'hyperion',
    'knightfall', 'nightpiercer', 'nuke-remote', 'omen', 'paladins-battle-axe',
    'pale-cannon', 'pure-blade', 'shadow-blade', 'striker', 'tidebreaker',
    'vulcans-crossbow', 'wand-of-illusion', 'windweaver', 'wither-symbiote', 'withered-bone',
  ];
  const weapons = weaponFiles.map((slug, index) => {
    const name = slug.split('-').map((part) => part[0].toUpperCase() + part.slice(1)).join(' ');
    const isCopperItem = slug.startsWith('copper-');
    return record({
      name, addon: 'altar-smp', kind: isCopperItem ? 'Copper Set' : 'Legendary', image: `/assets/weapons/${slug}.png`,
      description: '', ability: '', cooldown: '', rarity: '',
      details: '', passive: '', enchantments: [], abilities: [], recipe: [],
    }, index);
  });

  const kits = Array.from({ length: 13 }, (_, index) => {
    const filename = `assets/kits/${5582 + index}.webp`;
    return record({
      name: `Kit ${index + 1}`, category: 'Unsorted', description: '', equipment: [],
      images: [`/${filename}`],
    }, index);
  });

  return {
    settings: {
      serverIp: 'de-fr2.purpify.host',
      serverPort: '19145',
      discordInvite: 'https://discord.gg/mptzJfQBpx',
      discordGuildId: '',
      discordBotToken: '',
      heroImage: '/assets/server-lobby.jpg',
      featuredAddon: 'altar-smp',
      featuredWeapon: '',
      aboutTitle: 'Building new experiences for Bedrock',
      aboutText: 'I create Minecraft Bedrock addons focused on PvP mechanics, custom abilities and unique SMP experiences.',
      aboutImage: '',
      serverIntro: 'A Minecraft Bedrock PvP server. Join with the address and port below.',
      pvpExperience: '',
      joinSteps: ['Open Minecraft Bedrock Edition.', 'Go to Servers and add a server.', 'Enter the IP and port shown on this page.'],
      serverScreenshots: [],
      kitCategories: ['Unsorted'],
      updateCategories: ['Addon Updates', 'Server Updates', 'Announcements'],
    },
    content: {
      addon: addons,
      kit: kits,
      weapon: weapons,
      update: [],
      guide: [],
      gamemode: [],
    },
    auth: { passwordSalt: '', passwordHash: '' },
  };
}
