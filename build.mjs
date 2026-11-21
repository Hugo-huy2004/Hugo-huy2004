// node build.mjs — writes the animated SVGs in assets/ for the GitHub profile README.
// Same stage as hugowishpax.studio's hero: giant HUGO letters on a plinth, footlights, Hugo seated on the edge,
// "Wishpax" in Sugar Script. Fonts are embedded (GitHub shows SVGs as images, which can't load web fonts):
// Google Fonts subsets each family to exactly the characters used, so this needs network; Sugar Script is local.
import { readFileSync, writeFileSync } from "node:fs";

const here = (p) => new URL(p, import.meta.url);
const UA = "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124 Safari/537.36";
const C = { night: "#050817", deep: "#0a0f2a", ink: "#f4f1ea", soft: "#9aa3b8", sun: "#ffbf08", cyan: "#29cdff", cobalt: "#283db7" };
const FAMILIES = {
  display: ["Bricolage Grotesque", "opsz,wght@96,800"],
  title: ["Bricolage Grotesque", "opsz,wght@48,700"],
  serif: ["Fraunces", "ital,opsz,wght@1,72,400"],
  body: ["Be Vietnam Pro", "wght@500"],
  strong: ["Be Vietnam Pro", "wght@700"],
};
const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;");
const b64 = (path) => readFileSync(here(path)).toString("base64");

async function googleFont([family, axes], text) {
  const chars = [...new Set(text)].join("");
  const url = `https://fonts.googleapis.com/css2?family=${family.replace(/ /g, "+")}:${axes}&text=${encodeURIComponent(chars)}`;
  const css = await (await fetch(url, { headers: { "user-agent": UA } })).text();
  const src = css.match(/url\((https:[^)]+)\)/)?.[1];
  if (!src) throw new Error(`No font for ${family} ${axes}: ${css.slice(0, 200)}`);
  return Buffer.from(await (await fetch(src)).arrayBuffer()).toString("base64");
}

// texts: { display: "HUGO", body: "…" } → @font-face rules named after the key.
async function faces(texts) {
  const rules = await Promise.all(Object.entries(texts).map(async ([key, text]) =>
    `@font-face{font-family:f-${key};src:url(data:font/woff2;base64,${key === "script" ? b64("src/sugar-script.woff2") : await googleFont(FAMILIES[key], text)}) format("woff2")}`));
  return rules.join("");
}

// One load sequence per image, then only slow loops; reduced motion shows the final frame.
const BASE = `@media (prefers-reduced-motion:reduce){*{animation:none!important}}`;

// ponytail: line wrapping by character count, not glyph metrics — fine for short taglines, re-check if copy grows.
function wrap(text, max) {
  const lines = [""];
  for (const word of text.split(" ")) {
    const line = lines.at(-1);
    if (line && (line + " " + word).length > max) lines.push(word);
    else lines[lines.length - 1] = line ? `${line} ${word}` : word;
  }
  return lines;
}

/* ── Hero ─────────────────────────────────────────────────────────────────────────────────────────────── */
async function hero() {
  const W = 1280, H = 640, TOP = 500; // TOP: plinth top face, where the letters stand
  const kicker = "LÊ GIA HUY · HUGO WISHPAX";
  const line1 = "Full-stack", em = "software engineer", rest = ", web & mobile.";
  const css = await faces({ display: "HUGO", title: line1 + rest, serif: em, strong: kicker, script: "" });
  const beams = [0.1, 0.3, 0.5, 0.7, 0.9].map((f, i) => {
    const x = W * f;
    return `<g class="beam" style="--d:${1.3 + i * 0.12}s"><path d="M${x} ${TOP + 2} L${x - 96} ${TOP - 340} L${x + 96} ${TOP - 340} Z" fill="url(#beam)"/>` +
      `<ellipse cx="${x}" cy="${TOP + 4}" rx="30" ry="7" fill="#fff" filter="url(#glow)"/></g>`;
  }).join("");
  // Extrusion: darker copies stepped towards the centre, so we see the letters' inner sides from chest height.
  const depth = ["#16216a", "#1a2778", "#1e2c84", "#223190", "#26379a", "#2b3ca4", "#3043ad"];
  const side = (dir) => depth.map((c, i) => `<use href="#word" x="${dir * (i + 1) * 2.2}" fill="${c}"/>`).reverse().join("");
  const px = 742, ph = 380, pw = Math.round(ph * 485 / 760); // Hugo: 58% across, feet on the floor, seat on the plinth edge
  const py = 612 - ph;

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-labelledby="t">
<title id="t">Lê Gia Huy (Hugo Wishpax): full-stack software engineer, web &amp; mobile</title>
<style>${css}${BASE}
.word{font:800 400px f-display;letter-spacing:-26px}
.rise{animation:rise 1.1s cubic-bezier(.2,.8,.2,1) .2s both}
.beam{mix-blend-mode:screen;animation:on .7s ease-out var(--d) both,breathe 5s ease-in-out calc(var(--d) + .7s) infinite alternate}
.actor{animation:sit .9s cubic-bezier(.3,1.5,.5,1) 1s both}
.credit{animation:fade .8s ease-out both}
.wipe{transform-box:fill-box;transform-origin:left;animation:wipe 1.5s cubic-bezier(.6,0,.3,1) 1.7s both}
@keyframes rise{from{transform:translateY(330px)}}
@keyframes on{from{opacity:0}}
@keyframes breathe{to{opacity:.72}}
@keyframes sit{from{transform:translateY(-70px);opacity:0}}
@keyframes fade{from{opacity:0;transform:translateY(12px)}}
@keyframes wipe{from{transform:scaleX(0)}}
</style>
<defs>
  <clipPath id="frame"><rect width="${W}" height="${H}" rx="40"/></clipPath>
  <clipPath id="above"><rect width="${W}" height="${TOP + 1}"/></clipPath>
  <clipPath id="left"><rect width="${W / 2}" height="${H}"/></clipPath>
  <clipPath id="right"><rect x="${W / 2}" width="${W / 2}" height="${H}"/></clipPath>
  <radialGradient id="sky" cx=".6" cy=".1" r=".55"><stop offset="0" stop-color="#8db6f2" stop-opacity=".24"/><stop offset="1" stop-color="#8db6f2" stop-opacity="0"/></radialGradient>
  <radialGradient id="haze" cx=".58" cy=".4" r=".6"><stop offset="0" stop-color="${C.cobalt}" stop-opacity=".5"/><stop offset="1" stop-color="${C.cobalt}" stop-opacity="0"/></radialGradient>
  <radialGradient id="wash" cx=".58" cy="1" r=".6"><stop offset="0" stop-color="#fff" stop-opacity=".28"/><stop offset=".55" stop-color="#dce6ff" stop-opacity=".09"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>
  <linearGradient id="face" gradientUnits="userSpaceOnUse" x1="0" y1="${TOP}" x2="0" y2="${TOP - 290}">
    <stop offset="0" stop-color="${C.ink}"/><stop offset=".18" stop-color="#c9d4f5"/><stop offset=".45" stop-color="#4b5fc9"/><stop offset=".72" stop-color="#1a2672"/><stop offset="1" stop-color="#0b1240"/>
  </linearGradient>
  <linearGradient id="plinth" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#3b4fb8"/><stop offset=".12" stop-color="#6b7fe0"/><stop offset=".14" stop-color="#dfe6ff"/><stop offset=".17" stop-color="#2a3ba0"/><stop offset=".55" stop-color="#18246f"/><stop offset="1" stop-color="#0b1240"/>
  </linearGradient>
  <linearGradient id="beam" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#fff" stop-opacity=".34"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>
  <linearGradient id="fadeUp" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#fff"/><stop offset=".25" stop-color="#fff" stop-opacity=".6"/><stop offset=".52" stop-color="#fff" stop-opacity="0"/></linearGradient>
  <mask id="uplitMask"><rect x="${px - pw / 2}" y="${py}" width="${pw}" height="${ph}" fill="url(#fadeUp)"/></mask>
  <filter id="glow" x="-100%" y="-300%" width="300%" height="700%"><feGaussianBlur stdDeviation="5"/></filter>
  <filter id="shadow" x="-30%" y="-30%" width="160%" height="160%"><feColorMatrix values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0.02  0 0 0 1 0"/><feGaussianBlur stdDeviation="10"/></filter>
  <filter id="lit"><feComponentTransfer><feFuncR type="linear" slope="1.5"/><feFuncG type="linear" slope="1.5"/><feFuncB type="linear" slope="1.5"/></feComponentTransfer></filter>
  <filter id="soft" x="-50%" y="-200%" width="200%" height="500%"><feGaussianBlur stdDeviation="8"/></filter>
  <text id="word" class="word" x="${W / 2}" y="${TOP + 4}" text-anchor="middle">HUGO</text>
  <image id="hugo" href="data:image/webp;base64,${b64("src/portrait.webp")}" x="${px - pw / 2}" y="${py}" width="${pw}" height="${ph}"/>
  <mask id="ink"><rect class="wipe" x="${W - 520}" y="40" width="470" height="230" fill="#fff"/></mask>
</defs>
<g clip-path="url(#frame)">
  <rect width="${W}" height="${H}" fill="${C.night}"/>
  <rect width="${W}" height="${H}" fill="url(#haze)"/>
  <rect width="${W}" height="${H}" fill="url(#sky)"/>
  <g clip-path="url(#above)"><g class="rise">
    <g clip-path="url(#left)">${side(1)}</g><g clip-path="url(#right)">${side(-1)}</g>
    <use href="#word" fill="url(#face)"/>
  </g></g>
  <text x="${W - 60}" y="205" text-anchor="end" mask="url(#ink)" style="font:150px f-script" fill="${C.sun}">Wishpax</text>
  <rect y="${TOP}" width="${W}" height="${H - TOP - 30}" fill="url(#plinth)"/>
  <rect y="${H - 30}" width="${W}" height="30" fill="#0b1240" opacity=".6"/>
  ${beams}
  <rect width="${W}" height="${H}" fill="url(#wash)" style="mix-blend-mode:screen"/>
  <g class="actor">
    <use href="#hugo" filter="url(#shadow)" opacity=".4" transform="translate(-14 -18) scale(1.06)" transform-origin="${px} ${py + ph}"/>
    <ellipse cx="${px}" cy="${TOP + 14}" rx="80" ry="10" fill="#02040f" opacity=".7" filter="url(#soft)"/>
    <ellipse cx="${px}" cy="${py + ph - 6}" rx="118" ry="12" fill="#02040f" opacity=".8" filter="url(#soft)"/>
    <use href="#hugo"/>
    <use href="#hugo" filter="url(#lit)" mask="url(#uplitMask)" opacity=".75"/>
  </g>
  <g class="credit" style="animation-delay:1.2s"><text x="80" y="96" fill="${C.sun}" style="font:13px f-strong;letter-spacing:2.9px">${esc(kicker)}</text></g>
  <g class="credit" style="animation-delay:1.35s">
    <text x="78" y="152" fill="${C.ink}" style="font:46px f-title;letter-spacing:-1.6px">${line1}</text>
    <text x="78" y="202" fill="${C.ink}" style="font:46px f-title;letter-spacing:-1.6px"><tspan fill="${C.sun}" style="font:italic 400 48px f-serif;letter-spacing:-1px">${em}</tspan>${esc(rest)}</text>
  </g>
</g>
</svg>`;
}

/* ── Project cards ────────────────────────────────────────────────────────────────────────────────────── */
const projects = [
  { id: "chanh-toa", title: "Xứ Đoàn Chánh Tòa Mỹ Tho", kind: "In real use", period: "08/2026 – now", host: "chanhtoa.tnttgiaophanmytho.online",
    tagline: "A parish portal: mass times across 27 dioceses, the full Bible, and answers on faith.", stack: ["Next.js", "TypeScript", "Firebase", "Graph API"] },
  { id: "hwj", title: "HWJ — Atelier Heritage", kind: "Coursework", period: "01–04/2026", host: "hwj-demo.hugowishpax.studio",
    tagline: "A luxury jewellery e-commerce system on MERN: metal-linked pricing, server-verified PayPal checkout, one admin dashboard.", stack: ["React", "Node.js", "MongoDB", "PayPal", "JWT"] },
  { id: "mhike", title: "M-Hike", kind: "Coursework", period: "07–08/2026", host: "hiking.hugowishpax.studio", award: "Best student award, COMP1786",
    tagline: "A hiking-trip manager built twice: native Android (Java) and cross-platform (React Native).", stack: ["Java", "React Native", "SQLite", "Firebase"] },
  { id: "minh-oi-media", title: "Mình Ơi Media", kind: "Client work", period: "03–04/2026", host: "minhoimedia.digital",
    tagline: "A wedding documentary studio site: pricing, portfolio and the enquiry flow.", stack: ["HTML", "CSS", "JavaScript"] },
];

async function card(p, i) {
  const W = 600, H = 300;
  const lines = wrap(p.tagline, 60).slice(0, 3);
  const chipW = (s) => Math.round(s.length * 7.6 + 26);
  let cx = 36;
  const chips = p.stack.map((s) => { const w = chipW(s); const g = `<g><rect x="${cx}" y="236" width="${w}" height="28" rx="14" fill="none" stroke="${C.cyan}" stroke-opacity=".45"/><text x="${cx + w / 2}" y="255" text-anchor="middle" fill="${C.ink}" style="font:13px f-strong">${esc(s)}</text></g>`; cx += w + 8; return g; }).join("");
  const css = await faces({ title: p.title, body: p.tagline + p.host, strong: p.kind + p.period + p.stack.join("") + (p.award || "") });
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-labelledby="t">
<title id="t">${esc(p.title)}: ${esc(p.tagline)}</title>
<style>${css}${BASE}
.sheen{animation:sweep 7s ease-in-out ${i * 1.2}s infinite}
.lamp{animation:breathe 4s ease-in-out ${i * .5}s infinite alternate}
@keyframes sweep{0%{transform:translateX(-260px)}45%,100%{transform:translateX(${W + 260}px)}}
@keyframes breathe{to{opacity:.55}}
</style>
<defs>
  <clipPath id="c"><rect width="${W}" height="${H}" rx="26"/></clipPath>
  <radialGradient id="lamp" cx=".88" cy="0" r=".7"><stop offset="0" stop-color="${C.cobalt}" stop-opacity=".75"/><stop offset="1" stop-color="${C.cobalt}" stop-opacity="0"/></radialGradient>
  <linearGradient id="sheen" x1="0" x2="1"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset=".5" stop-color="#cfe9ff" stop-opacity=".9"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>
</defs>
<g clip-path="url(#c)">
  <rect width="${W}" height="${H}" fill="${C.deep}"/>
  <rect class="lamp" width="${W}" height="${H}" fill="url(#lamp)"/>
  <rect class="sheen" width="220" height="2" fill="url(#sheen)"/>
</g>
<rect x=".5" y=".5" width="${W - 1}" height="${H - 1}" rx="25.5" fill="none" stroke="#fff" stroke-opacity=".08"/>
<text x="36" y="50" fill="${C.sun}" style="font:13px f-strong;letter-spacing:.4px">${esc(p.kind)}<tspan fill="${C.soft}" dx="10">${esc(p.period)}</tspan></text>
<text x="${W - 36}" y="50" text-anchor="end" fill="${C.cyan}" style="font:13px f-body">${esc(p.host)}</text>
<text x="34" y="98" fill="${C.ink}" style="font:34px f-title;letter-spacing:-1px">${esc(p.title)}</text>
${lines.map((l, n) => `<text x="36" y="${136 + n * 24}" fill="${C.soft}" style="font:16px f-body">${esc(l)}</text>`).join("")}
${p.award ? `<text x="36" y="${136 + lines.length * 24 + 4}" fill="${C.sun}" style="font:13px f-strong">★ ${esc(p.award)}</text>` : ""}
${chips}
</svg>`;
}

/* ── Stack ────────────────────────────────────────────────────────────────────────────────────────────── */
const groups = [
  { color: "#283db7", title: "Languages", items: ["TypeScript", "JavaScript", "Java", "SQL"] },
  { color: "#08a0ef", title: "Web", items: ["React", "Next.js", "Tailwind CSS"] },
  { color: "#4a5bd0", title: "Mobile", items: ["Android (Java)", "React Native", "Expo"] },
  { color: "#3d9fe0", title: "Backend & data", items: ["Node.js", "Express", "MongoDB", "Firebase", "SQLite"] },
  { color: "#1e2f8f", title: "Integrations & delivery", items: ["JWT", "Google OAuth", "PayPal", "Git", "Vercel"] },
  { color: "#7d8cf0", title: "Also studied", items: ["PHP", "Python", "C#", "C++"], studied: true },
];

async function stack() {
  const W = 1280, ROW = 62, H = 56 + groups.length * ROW;
  const all = groups.flatMap((g) => g.items).join("");
  const css = await faces({ title: groups.map((g) => g.title).join(""), strong: all });
  let n = 0;
  const rows = groups.map((g, r) => {
    const y = 48 + r * ROW;
    let x = 380;
    const chips = g.items.map((s) => {
      const w = Math.round(s.length * 9.4 + 36);
      const chip = `<g class="pop" style="animation-delay:${0.2 + n++ * 0.05}s;transform-origin:${x + w / 2}px ${y + 18}px">` +
        `<rect x="${x}" y="${y}" width="${w}" height="38" rx="19" fill="${g.studied ? "none" : g.color}" stroke="${g.color}" stroke-width="1.5"/>` +
        `<text x="${x + w / 2}" y="${y + 25}" text-anchor="middle" fill="${g.studied ? C.soft : "#fff"}" style="font:16px f-strong">${esc(s)}</text></g>`;
      x += w + 10;
      return chip;
    }).join("");
    return `<circle cx="64" cy="${y + 19}" r="6" fill="${g.color}"/><text x="84" y="${y + 27}" fill="${C.ink}" style="font:24px f-title;letter-spacing:-.6px">${esc(g.title)}</text>${chips}`;
  }).join("");
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-labelledby="t">
<title id="t">Tech stack: ${esc(groups.map((g) => `${g.title}: ${g.items.join(", ")}`).join("; "))}</title>
<style>${css}${BASE}
.pop{animation:pop .5s cubic-bezier(.3,1.6,.5,1) both}
@keyframes pop{from{opacity:0;transform:scale(.6)}}
</style>
<defs><radialGradient id="g" cx=".95" cy="0" r=".8"><stop offset="0" stop-color="${C.cobalt}" stop-opacity=".45"/><stop offset="1" stop-color="${C.cobalt}" stop-opacity="0"/></radialGradient></defs>
<rect width="${W}" height="${H}" rx="32" fill="${C.night}"/><rect width="${W}" height="${H}" rx="32" fill="url(#g)"/>
${rows}
</svg>`;
}

/* ── Footer: the Hugo droplet under a footlight ───────────────────────────────────────────────────────── */
async function footer() {
  const W = 1280, H = 220;
  const css = await faces({ title: "Thanks for stopping by.", body: "portfolio.hugowishpax.studio" });
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-labelledby="t">
<title id="t">Thanks for stopping by. portfolio.hugowishpax.studio</title>
<style>${css}${BASE}
.halo{animation:breathe 3.2s ease-in-out infinite alternate}
.drop{animation:drop 1s cubic-bezier(.3,1.5,.5,1) .2s both}
@keyframes breathe{from{opacity:.35}}
@keyframes drop{from{opacity:0;transform:translateY(-40px)}}
</style>
<defs>
  <filter id="glow" x="-60%" y="-40%" width="220%" height="180%"><feGaussianBlur stdDeviation="9"/></filter>
  <radialGradient id="g" cx=".5" cy="1" r=".7"><stop offset="0" stop-color="${C.cobalt}" stop-opacity=".55"/><stop offset="1" stop-color="${C.cobalt}" stop-opacity="0"/></radialGradient>
  <path id="d" d="M47.43 8.25 A3 3 0 0 1 52.57 8.25 L75.68 46.48 A30 30 0 1 1 24.32 46.48 Z"/>
</defs>
<rect width="${W}" height="${H}" rx="32" fill="${C.night}"/><rect width="${W}" height="${H}" rx="32" fill="url(#g)"/>
<g class="drop"><g transform="translate(398 52) scale(1.25)">
  <use href="#d" class="halo" fill="${C.cyan}" filter="url(#glow)"/><use href="#d" fill="${C.cyan}"/>
</g></g>
<text x="510" y="112" fill="${C.ink}" style="font:40px f-title;letter-spacing:-1.2px">Thanks for stopping by.</text>
<text x="512" y="146" fill="${C.soft}" style="font:18px f-body">portfolio.hugowishpax.studio</text>
</svg>`;
}

const out = { "hero.svg": await hero(), "stack.svg": await stack(), "footer.svg": await footer() };
for (const [i, p] of projects.entries()) out[`project-${p.id}.svg`] = await card(p, i);
for (const [name, svg] of Object.entries(out)) {
  writeFileSync(here(`assets/${name}`), svg);
  console.log(`${name.padEnd(28)} ${(svg.length / 1024).toFixed(0)} KB`);
}
