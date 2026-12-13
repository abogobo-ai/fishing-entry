import { SPECIES, ZONES, ORDERS, UPGRADES } from "./data.js";

const cv = document.getElementById("cv"), ctx = cv.getContext("2d");
const W = cv.width, H = cv.height, ICE_Y = 150;
const $ = id => document.getElementById(id);
const SHOT = location.hash.replace("#", "");
let seed = SHOT ? 1234567 : (Date.now() % 2147483647);
const rnd = () => (seed = (seed * 48271) % 2147483647) / 2147483647;
const pick = a => a[Math.floor(rnd() * a.length)];

const S = {
  t: 180, coins: 0, caught: 0, kg: 0, ledger: [], orders: structuredClone(ORDERS),
  up: {}, holeX: W / 2, lureY: ICE_Y + 90, line: "idle", // idle|down|fight
  fish: [], hooked: null, tension: 0, fightDist: 0, msg: "", over: false, won: false,
  keys: {}, mouse: false, tick: 0, splash: [],
};
UPGRADES.forEach(u => S.up[u.id] = 0);
const zoneY = z => ICE_Y + (H - ICE_Y) * z;
function spawnFish(forceZone = -1, forceSp = -1) {
  const pool = SPECIES.filter(s => s.rarity < 4 && (forceZone < 0 || s.zone === forceZone));
  const weighted = pool.filter(s => rnd() < [1, .8, .5, .32][s.rarity] + .25);
  const sp = forceSp >= 0 ? SPECIES[forceSp] : pick(weighted.length ? weighted : pool);
  const z = ZONES[sp.zone];
  return { sp, x: 40 + rnd() * (W - 80), y: zoneY(z.top + rnd() * (z.bottom - z.top)),
    dir: rnd() < .5 ? -1 : 1, speed: .3 + rnd() * .7, wob: rnd() * 9, size: 14 + Math.min(46, sp.kg * 4) };
}
for (let i = 0; i < 16; i++) S.fish.push(spawnFish(i % 4));
S.fish.push(spawnFish(3, 17)); // the leviathan always patrols the trench

function say(m) { S.msg = m; $("msg").textContent = m; }
say("Drill is ready. Click the ice to drop your line — deeper zones, richer fish.");

function hud() {
  const mm = Math.max(0, Math.floor(S.t / 60)), ss = String(Math.max(0, Math.floor(S.t % 60))).padStart(2, "0");
  $("hud").innerHTML =
    `<span class="chip"><small>DAYLIGHT</small>☀️ ${mm}:${ss}</span>` +
    `<span class="chip"><small>CAUGHT</small>🎣 ${S.caught} fish</span>` +
    `<span class="chip"><small>WEIGHT</small>⚖️ ${S.kg.toFixed(1)} kg</span>` +
    `<span class="chip"><small>COINS</small>🪙 ${S.coins}</span>` +
    `<span class="chip"><small>ORDERS</small>🧾 ${S.orders.filter(o => o.done).length}/12</span>`;
  $("ordbadge").textContent = `(${S.orders.filter(o => o.done).length}/12)`;
}
function renderTabs() {
  const rows = S.ledger.slice(-14).reverse().map(l =>
    `<div class="row"><span>${l.icon} <b>${l.name}</b> ${l.kg.toFixed(1)}kg</span><span>+${l.price} 🪙</span></div>`).join("");
  $("tab-ledger").innerHTML = (rows || "<p>No fish yet. The ledger is blank, the ice is patient.</p>") +
    `<div class="total">Day's worth so far: ${S.caught} fish · ${S.kg.toFixed(1)} kg · ${S.coins} 🪙</div>` +
    `<p>Species logged: ${new Set(S.ledger.map(l => l.name)).size} / 18</p>`;
  $("tab-orders").innerHTML = S.orders.map(o => {
    const sp = SPECIES[o.sp];
    return `<div class="order ${o.done ? "done" : ""}"><b>#${o.id} ${sp.name}</b> ×${o.need}` +
      ` <span style="float:right">${o.done ? "✅ paid" : `bonus +${o.bonus} 🪙`}</span>` +
      `<div class="bar"><i style="width:${100 * Math.min(1, o.got / o.need)}%"></i></div>${o.got}/${o.need} delivered</div>`;
  }).join("");
  $("tab-shop").innerHTML = UPGRADES.map(u => {
    const lvl = S.up[u.id], cost = u.cost * (lvl + 1), maxed = lvl >= u.max;
    return `<div class="shopitem"><button data-buy="${u.id}" ${maxed || S.coins < cost ? "disabled" : ""}>` +
      `${maxed ? "MAX" : cost + " 🪙"}</button><b>${u.name}</b> ${"★".repeat(lvl)}${"☆".repeat(u.max - lvl)}<br>${u.desc}</div>`;
  }).join("");
  document.querySelectorAll("[data-buy]").forEach(b => b.onclick = () => buy(b.dataset.buy));
}
function buy(id) {
  const u = UPGRADES.find(x => x.id === id), cost = u.cost * (S.up[id] + 1);
  if (S.coins < cost || S.up[id] >= u.max) return;
  S.coins -= cost; S.up[id]++;
  if (id === "lamp") S.t += 45;
  say(`Bought ${u.name} ★${S.up[id]}. The ledger approves.`);
  hud(); renderTabs();
}
document.querySelectorAll(".tabs button").forEach(b => b.onclick = () => {
  document.querySelectorAll(".tabs button").forEach(x => x.classList.toggle("on", x === b));
  ["ledger", "orders", "shop"].forEach(t => $("tab-" + t).classList.toggle("hidden", t !== b.dataset.tab));
});

function landFish(f) {
  const kg = f.sp.kg * (0.8 + rnd() * 0.5), price = Math.round(f.sp.price * kg / f.sp.kg);
  S.caught++; S.kg += kg; S.coins += price;
  S.ledger.push({ name: f.sp.name, kg, price, icon: f.sp.rarity >= 4 ? "🐉" : f.sp.rarity >= 3 ? "✨" : "🐟" });
  for (const o of S.orders) if (!o.done && SPECIES[o.sp] === f.sp) {
    o.got++;
    if (o.got >= o.need) { o.done = true; S.coins += o.bonus; say(`Order #${o.id} complete: ${f.sp.name} delivered, bonus +${o.bonus} 🪙!`); }
  }
  if (f.sp.rarity >= 4) { S.won = true; say("🐉 THE GLACIER LEVIATHAN IS IN THE LEDGER! +900 🪙 — legend of the bright ice!"); }
  else if (!S.msg.includes("Order")) say(`Landed ${f.sp.name} — ${kg.toFixed(1)} kg, sold for ${price} 🪙.`);
  for (let i = 0; i < 22; i++) S.splash.push({ x: S.holeX, y: ICE_Y, vx: (rnd() - .5) * 5, vy: -rnd() * 5, life: 30 });
  S.fish = S.fish.filter(x => x !== f);
  if (f.sp.rarity < 4) S.fish.push(spawnFish(f.sp.zone));
  S.hooked = null; S.line = "idle"; S.tension = 0;
  hud(); renderTabs();
}
function snapLine() {
  say(`💥 Line snapped! The ${S.hooked.sp.name} keeps the lure. Ease off in the red.`);
  S.hooked.dir *= -1; S.hooked = null; S.line = "idle"; S.tension = 0;
}

function step() {
  if (S.over) return;
  S.tick++;
  if (!SHOT) { S.t -= 1 / 60; if (S.t <= 0) { S.t = 0; S.over = true;
    say(`🌇 Day over. Final ledger: ${S.caught} fish, ${S.kg.toFixed(1)} kg, ${S.coins} 🪙, ${S.orders.filter(o => o.done).length}/12 orders. Reload to fish again.`); } }
  const move = (S.keys.ArrowRight || S.keys.d ? 4 : 0) - (S.keys.ArrowLeft || S.keys.a ? 4 : 0);
  if (S.line !== "fight") S.holeX = Math.max(50, Math.min(W - 50, S.holeX + move));
  if (S.line === "down") {
    if (S.keys.w || S.keys.ArrowUp) S.lureY -= 3.2;
    if (S.keys.s || S.keys.ArrowDown) S.lureY += 3.2;
    S.lureY = Math.max(ICE_Y + 26, Math.min(H - 18, S.lureY));
    const biteR = 34 + S.up.auger * 12;
    for (const f of S.fish) {
      if (S.up.bait && f.sp.rarity >= 2 && Math.abs(f.y - S.lureY) < 90)
        f.x += Math.sign(S.holeX - f.x) * .12 * S.up.bait;
      if (Math.hypot(f.x - S.holeX, f.y - S.lureY) < biteR && rnd() < .012 + f.sp.rarity * .002) {
        S.hooked = f; S.line = "fight"; S.fightDist = f.y - ICE_Y; S.tension = 30;
        say(`🎣 Hooked: ${f.sp.name} (${f.sp.kg} kg)! HOLD Space/mouse to reel, release when tension hits red.`);
        break;
      }
    }
  }
  if (S.line === "fight" && S.hooked && !SHOT) {
    const f = S.hooked, reeling = S.keys[" "] || S.mouse;
    const surge = Math.sin(S.tick / 26 + f.wob) > .55 ? 1 : 0;
    S.tension += (reeling ? 1.15 + f.sp.kg * .12 : -1.7) + surge * (reeling ? 1.5 : .35);
    S.tension = Math.max(0, S.tension);
    if (reeling && S.tension < 92) S.fightDist -= (1.5 + S.up.winch * .7) * (12 / (12 + f.sp.kg));
    else S.fightDist += .35 + f.sp.kg * .03;
    f.x = S.holeX + Math.sin(S.tick / 7) * (10 + f.sp.kg * 2);
    f.y = ICE_Y + Math.max(14, S.fightDist);
    if (S.tension >= 100 + S.up.rod * 18) snapLine();
    else if (S.fightDist <= 16) landFish(f);
  }
  for (const f of S.fish) {
    if (f === S.hooked) continue;
    f.x += f.dir * f.speed; f.y += Math.sin(S.tick / 30 + f.wob) * .25;
    if (f.x < 36 || f.x > W - 36) f.dir *= -1;
  }
  S.splash = S.splash.filter(p => --p.life > 0);
  S.splash.forEach(p => { p.x += p.vx; p.y += p.vy; p.vy += .3; });
  if (S.tick % 20 === 0) hud();
}
function drawFish(f) {
  const s = f.size, flip = f === S.hooked ? 1 : f.dir;
  ctx.save(); ctx.translate(f.x, f.y); ctx.scale(flip, 1);
  ctx.fillStyle = f.sp.color;
  ctx.beginPath(); ctx.ellipse(0, 0, s, s * .42, 0, 0, 7); ctx.fill();
  ctx.beginPath(); ctx.moveTo(-s * .9, 0); ctx.lineTo(-s * 1.45, -s * .5); ctx.lineTo(-s * 1.45, s * .5); ctx.closePath(); ctx.fill();
  ctx.fillStyle = "rgba(255,255,255,.55)";
  ctx.beginPath(); ctx.ellipse(s * .15, -s * .14, s * .55, s * .2, -.3, 0, 7); ctx.fill();
  ctx.fillStyle = "#0b3a52"; ctx.beginPath(); ctx.arc(s * .62, -s * .1, Math.max(2, s * .09), 0, 7); ctx.fill();
  if (f.sp.rarity >= 4) { ctx.fillStyle = "#0e86b8";
    for (let i = 0; i < 5; i++) { ctx.beginPath(); ctx.moveTo(-s * .6 + i * s * .3, -s * .38);
      ctx.lineTo(-s * .45 + i * s * .3, -s * .85); ctx.lineTo(-s * .3 + i * s * .3, -s * .38); ctx.fill(); } }
  ctx.restore();
  if (S.up.sonar || f === S.hooked) {
    ctx.font = "bold 11px Verdana"; ctx.textAlign = "center";
    ctx.fillStyle = "rgba(255,255,255,.85)"; const label = `${f.sp.name} ${f.sp.price}🪙`;
    ctx.fillRect(f.x - ctx.measureText(label).width / 2 - 4, f.y - s - 20, ctx.measureText(label).width + 8, 15);
    ctx.fillStyle = "#075e86"; ctx.fillText(label, f.x, f.y - s - 8);
  }
}
function draw() {
  const sky = ctx.createLinearGradient(0, 0, 0, ICE_Y);
  sky.addColorStop(0, "#8fd8f7"); sky.addColorStop(1, "#eaf9ff");
  ctx.fillStyle = sky; ctx.fillRect(0, 0, W, ICE_Y);
  ctx.fillStyle = "#fff3b0"; ctx.beginPath(); ctx.arc(W - 90, 52, 30, 0, 7); ctx.fill();
  ctx.strokeStyle = "#ffd94d"; ctx.lineWidth = 4;
  for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4 + S.tick / 300;
    ctx.beginPath(); ctx.moveTo(W - 90 + Math.cos(a) * 38, 52 + Math.sin(a) * 38);
    ctx.lineTo(W - 90 + Math.cos(a) * 50, 52 + Math.sin(a) * 50); ctx.stroke(); }
  ctx.fillStyle = "#ffffff";
  for (const [mx, mw, mh] of [[60, 300, 95], [330, 380, 120], [640, 300, 88]]) {
    ctx.beginPath(); ctx.moveTo(mx, ICE_Y); ctx.lineTo(mx + mw / 2, ICE_Y - mh); ctx.lineTo(mx + mw, ICE_Y); ctx.fill();
    ctx.fillStyle = "#cfeefb"; ctx.beginPath(); ctx.moveTo(mx + mw / 2, ICE_Y - mh);
    ctx.lineTo(mx + mw * .68, ICE_Y); ctx.lineTo(mx + mw / 2, ICE_Y); ctx.fill(); ctx.fillStyle = "#fff";
  }
  const water = ctx.createLinearGradient(0, ICE_Y, 0, H);
  water.addColorStop(0, "#bdeefb"); water.addColorStop(.5, "#5fc3e8"); water.addColorStop(1, "#1668a8");
  ctx.fillStyle = water; ctx.fillRect(0, ICE_Y, W, H - ICE_Y);
  ZONES.forEach((z, i) => {
    ctx.fillStyle = z.tint; ctx.fillRect(0, zoneY(z.top), W, zoneY(z.bottom) - zoneY(z.top));
    ctx.fillStyle = "rgba(255,255,255,.9)"; ctx.font = "bold 12px Verdana"; ctx.textAlign = "left";
    ctx.fillText(`${i + 1} · ${z.name}`, 10, zoneY(z.top) + 17);
    ctx.strokeStyle = "rgba(255,255,255,.5)"; ctx.setLineDash([6, 6]);
    ctx.beginPath(); ctx.moveTo(0, zoneY(z.bottom)); ctx.lineTo(W, zoneY(z.bottom)); ctx.stroke(); ctx.setLineDash([]);
  });
  ctx.fillStyle = "rgba(255,255,255,.35)";
  for (let i = 0; i < 26; i++) { const bx = (i * 173 + S.tick * (1 + i % 3)) % W, by = H - ((i * 97 + S.tick * 2) % (H - ICE_Y));
    ctx.beginPath(); ctx.arc(bx, by, 2 + i % 4, 0, 7); ctx.fill(); }
  S.fish.forEach(drawFish);
  // ice sheet with drilled hole
  ctx.fillStyle = "#f4fcff"; ctx.fillRect(0, ICE_Y - 16, W, 20);
  ctx.fillStyle = "#cdeffb"; ctx.fillRect(0, ICE_Y + 2, W, 5);
  const holeR = 26 + S.up.auger * 7;
  ctx.fillStyle = "#39b6dd"; ctx.beginPath(); ctx.ellipse(S.holeX, ICE_Y - 6, holeR, 11, 0, 0, 7); ctx.fill();
  ctx.strokeStyle = "#8fd2ea"; ctx.lineWidth = 3; ctx.stroke();
  // fisher + auger + rod
  const fx = S.holeX - 58;
  // parka fisher, drawn: orange coat, fur hood, seated on a crate
  ctx.fillStyle = "#8a5a2b"; ctx.fillRect(fx - 16, ICE_Y - 22, 34, 14);
  ctx.fillStyle = "#f2762e"; ctx.beginPath(); ctx.ellipse(fx, ICE_Y - 42, 17, 22, 0, 0, 7); ctx.fill();
  ctx.fillStyle = "#ffe0bd"; ctx.beginPath(); ctx.arc(fx + 3, ICE_Y - 66, 11, 0, 7); ctx.fill();
  ctx.strokeStyle = "#fff"; ctx.lineWidth = 6; ctx.beginPath(); ctx.arc(fx + 3, ICE_Y - 66, 13, Math.PI * .8, Math.PI * 2.05); ctx.stroke();
  ctx.strokeStyle = "#f2762e"; ctx.lineWidth = 8; ctx.beginPath(); ctx.moveTo(fx + 10, ICE_Y - 48); ctx.lineTo(fx + 26, ICE_Y - 38); ctx.stroke();
  ctx.font = "30px serif"; ctx.textAlign = "center"; ctx.fillText("🪣", fx - 42, ICE_Y - 8);
  ctx.strokeStyle = "#7a4a21"; ctx.lineWidth = 4; ctx.beginPath();
  ctx.moveTo(fx + 16, ICE_Y - 52); ctx.lineTo(S.holeX + 6, ICE_Y - 88); ctx.stroke();
  if (S.line !== "idle") {
    const ly = S.line === "fight" && S.hooked ? S.hooked.y : S.lureY;
    ctx.strokeStyle = S.line === "fight" && S.tension > 78 ? "#e33" : "#ffffff"; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(S.holeX + 6, ICE_Y - 88); ctx.lineTo(S.holeX, ly); ctx.stroke();
    ctx.font = "18px serif"; ctx.fillText("🪝", S.holeX, ly + 6);
  }
  ctx.fillStyle = "#fff";
  S.splash.forEach(p => { ctx.beginPath(); ctx.arc(p.x, p.y, 3, 0, 7); ctx.fill(); });
  // tension meter
  if (S.line === "fight") {
    const x = W - 46, y = 190, h = 330;
    ctx.fillStyle = "rgba(255,255,255,.92)"; ctx.fillRect(x - 8, y - 30, 44, h + 62);
    ctx.fillStyle = "#57c785"; ctx.fillRect(x, y + h * .25, 26, h * .55);
    ctx.fillStyle = "#f2cf7a"; ctx.fillRect(x, y + h * .1, 26, h * .15);
    ctx.fillStyle = "#e33"; ctx.fillRect(x, y, 26, h * .1);
    const ty = y + h - Math.min(1, S.tension / 100) * h;
    ctx.fillStyle = "#0b3a52"; ctx.fillRect(x - 4, ty - 3, 34, 6);
    ctx.font = "bold 11px Verdana"; ctx.textAlign = "center"; ctx.fillText("TENSION", x + 13, y - 12);
    ctx.fillText(Math.round(S.tension) + "%", x + 13, y + h + 20);
  }
  if (S.over) { ctx.fillStyle = "rgba(11,58,82,.55)"; ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = "#fff"; ctx.font = "bold 40px Verdana"; ctx.textAlign = "center";
    ctx.fillText("🌇 DAY'S LEDGER CLOSED", W / 2, H / 2 - 20);
    ctx.font = "bold 24px Verdana";
    ctx.fillText(`${S.caught} fish · ${S.kg.toFixed(1)} kg · ${S.coins} 🪙 · ${S.orders.filter(o => o.done).length}/12 orders`, W / 2, H / 2 + 24); }
}
function frame() { step(); draw(); requestAnimationFrame(frame); }

function press() {
  if (S.over) return;
  if (S.line === "idle") { S.line = "down"; S.lureY = ICE_Y + 70; say("Line down. W/S sets depth — watch the fish under the ice, deeper pays more."); }
  else if (S.line === "down") { S.line = "idle"; say("Line lifted. Move the hole, drop again."); }
}
cv.addEventListener("mousemove", e => { const r = cv.getBoundingClientRect();
  if (S.line !== "fight") S.holeX = Math.max(50, Math.min(W - 50, (e.clientX - r.left) * W / r.width)); });
cv.addEventListener("mousedown", () => { S.mouse = true; if (S.line !== "fight") press(); });
addEventListener("mouseup", () => S.mouse = false);
addEventListener("keydown", e => { if (e.key === " ") { e.preventDefault();
    if (!S.keys[" "] && S.line !== "fight") press(); } S.keys[e.key.length === 1 ? e.key.toLowerCase() : e.key] = true; });
addEventListener("keyup", e => S.keys[e.key.length === 1 ? e.key.toLowerCase() : e.key] = false);

// deterministic screenshot scenes: #shot1 fight, #shot2 ledger+orders, #shot3 leviathan, #shot4 shop
if (SHOT.startsWith("shot")) {
  S.up.sonar = 1; S.coins = 214; S.caught = 9; S.kg = 18.4; S.t = 96;
  [["Crystal Trout", 1.7, 28], ["Winter Pike", 2.6, 24], ["Aurora Salmon", 3.5, 45],
   ["Glacier Cod", 4.8, 54], ["Glass Perch", .5, 6], ["Deep Lanternfish", 1.3, 41]]
   .forEach(([name, kg, price]) => S.ledger.push({ name, kg, price, icon: "🐟" }));
  S.orders[0].got = 3; S.orders[0].done = true; S.orders[2].got = 1;
  S.orders[5].got = 1; S.orders[5].done = true;
  if (SHOT === "shot1" || SHOT === "shot3") {
    const f = S.fish.find(x => x.sp.rarity >= (SHOT === "shot3" ? 4 : 2) && x.sp.rarity < (SHOT === "shot3" ? 5 : 4)) || S.fish[0];
    S.hooked = f; S.line = "fight"; S.fightDist = SHOT === "shot3" ? 300 : 170; S.tension = SHOT === "shot3" ? 71 : 58;
    f.x = S.holeX; f.y = ICE_Y + S.fightDist;
    say(SHOT === "shot3" ? "🐉 THE GLACIER LEVIATHAN IS ON! 48 kg of living glacier — hold, release, hold!"
                         : `🎣 Hooked: ${f.sp.name}! Keep the tension needle in the green.`);
  }
  if (SHOT === "shot2") document.querySelector('[data-tab="orders"]').click();
  if (SHOT === "shot4") { S.up.auger = 1; S.up.rod = 2; document.querySelector('[data-tab="shop"]').click();
    say("Shop: spend the morning's coins before the light goes."); }
  if (SHOT === "shot2") say("Ledger + market orders: the day so far is worth 214 🪙 and climbing.");
  // freeze one bright noon frame for screenshots: fish hold their seeded places
  S.fish.forEach((f, i) => { f.speed = 0; f.x = 130 + (i * 61) % (W - 260); });
  if (S.hooked) { S.hooked.x = S.holeX; S.hooked.y = ICE_Y + S.fightDist; }
}
hud(); renderTabs(); frame();
