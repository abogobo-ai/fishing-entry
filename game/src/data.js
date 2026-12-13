// ICEHOLE LEDGER data: 18 species across 4 depth zones, 12 market orders,
// 6 shop upgrades, 1 glacier leviathan. Compact rows: name|zone|kg|price|color|rarity
export const SPECIES = ("Frost Minnow|0|0.2|3|#7fd4e8|0;Glass Perch|0|0.5|6|#a8e6f0|0;" +
"Ice Shiner|0|0.4|5|#cfeef7|0;Snow Roach|0|0.7|8|#e8f4f8|1;Bluegill of the Bight|0|0.9|11|#5fb8d8|1;" +
"Winter Pike|1|2.4|22|#3f9db8|1;Crystal Trout|1|1.6|26|#8fe0d8|2;Moraine Char|1|1.9|24|#f0a868|1;" +
"Crevasse Bass|1|2.8|31|#4a90a8|2;Aurora Salmon|1|3.4|44|#f28bb0|2;" +
"Deep Lanternfish|2|1.2|38|#ffe28a|2;Glacier Cod|2|4.6|52|#9fc8d8|2;Subglacial Eel|2|2.2|47|#7a8fd8|3;" +
"Pressure Sturgeon|2|7.5|86|#6888a0|3;Whiteout Walleye|2|3.1|58|#d8ecf4|2;" +
"Abyssal Icefish|3|2.6|95|#bfe8ff|3;Trench Halibut|3|11|140|#8aa8b8|3;GLACIER LEVIATHAN|3|48|900|#2a7aa8|4")
  .split(";").map(r => { const [name, zone, kg, price, color, rarity] = r.split("|");
    return { name, zone: +zone, kg: +kg, price: +price, color, rarity: +rarity }; });

export const ZONES = [
  { name: "Shallows", top: 0.30, bottom: 0.46, tint: "rgba(140,220,240,0.20)" },
  { name: "Blue Shelf", top: 0.46, bottom: 0.62, tint: "rgba(70,170,220,0.20)" },
  { name: "Cold Deep", top: 0.62, bottom: 0.80, tint: "rgba(30,110,190,0.24)" },
  { name: "Leviathan Trench", top: 0.80, bottom: 0.97, tint: "rgba(10,60,140,0.30)" },
];

// 12 market orders: species index, count wanted, bonus coins on completion
export const ORDERS = [[1,3,25],[3,2,30],[5,2,55],[6,2,70],[7,2,60],[9,1,80],
  [10,2,95],[11,1,90],[12,1,120],[13,1,200],[15,1,240],[16,1,320]]
  .map(([sp, need, bonus], i) => ({ id: i + 1, sp, need, bonus, got: 0, done: false }));

export const UPGRADES = [
  { id: "auger", name: "Wide Auger", desc: "Bigger hole: fish bite from farther", cost: 60, max: 3 },
  { id: "rod", name: "Carbon Rod", desc: "Line holds more tension before snapping", cost: 80, max: 3 },
  { id: "sonar", name: "Sonar Ping", desc: "Names + prices of fish under the ice", cost: 70, max: 1 },
  { id: "bait", name: "Glow Bait", desc: "Rare fish drift toward your lure", cost: 90, max: 3 },
  { id: "winch", name: "Hand Winch", desc: "Reel faster against heavy fish", cost: 75, max: 3 },
  { id: "lamp", name: "Day Lamp", desc: "+45s of daylight, once per buy", cost: 50, max: 3 },
];
