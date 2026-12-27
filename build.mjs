// node build.mjs: writes the SVGs in assets/ for the profile README, one house cut open like a doll's house.
// Each project is a room (its own image, so it can be its own link); the pieces join because every image
// shares the same slab and wall sizes. Only the sky (hero) has a day and a night version.
// GitHub shows SVGs as images, which can't load web fonts, so Google Fonts subsets are embedded: needs network.
import { mkdirSync, readdirSync, rmSync, writeFileSync } from "node:fs";

const here = (p) => new URL(p, import.meta.url);
const UA = "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124 Safari/537.36";
const INK = "#141a45", COBALT = "#283db7", SLAB = "#3a50cf", SUN = "#ffbf08", CYAN = "#29cdff", CREAM = "#fff6e0", CORAL = "#ff6f52";
const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;");

async function font(name, family, text) {
  const chars = [...new Set(text)].join("");
  const css = await (await fetch(`https://fonts.googleapis.com/css2?family=${family}&text=${encodeURIComponent(chars)}`, { headers: { "user-agent": UA } })).text();
  const src = css.match(/url\((https:[^)]+)\)/)?.[1];
  if (!src) throw new Error(`No font for ${family}: ${css.slice(0, 200)}`);
  return `@font-face{font-family:${name};src:url(data:font/woff2;base64,${Buffer.from(await (await fetch(src)).arrayBuffer()).toString("base64")}) format("woff2")}`;
}

async function svg({ w, h, title, big = "", small = "", css = "", body }) {
  const fonts = (big ? await font("big", "Baloo+2:wght@800", big) : "") + (small ? await font("small", "Baloo+2:wght@600", small) : "");
  return `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" role="img" aria-labelledby="t">
<title id="t">${esc(title)}</title>
<style>${fonts}.b{font-family:big,sans-serif;font-weight:800}.s{font-family:small,sans-serif;font-weight:600}
${css}
@media (prefers-reduced-motion:reduce){*{animation:none!important}}</style>
${body}
</svg>`;
}

/* Roof and sky */
function hero(night) {
  const c = night
    ? { top: "#0b1146", low: "#4a56c9", cloud: "#5f6bd6", text: "#fff", soft: "#d5dbff", sign: SUN, off: "#3a45a8", post: "#8b96ea" }
    : { top: "#63c5ff", low: "#dff4ff", cloud: "#fff", text: INK, soft: "#24306f", sign: COBALT, off: "#9fcdf3", post: "#24306f" };
  const role = "I build web and mobile apps", study = "Final-year Computing student, University of Greenwich (Vietnam)";
  const tiles = [0, 1, 2, 3].map((r) => {
    const y = 484 + r * 24, inset = 62 - r * 17;
    return Array.from({ length: Math.ceil((1280 - inset * 2) / 40) }, (_, i) => `<circle cx="${inset + 20 + i * 40}" cy="${y}" r="20" fill="${(i + r) % 2 ? "#f0603f" : CORAL}"/>`).join("");
  }).reverse().join("");
  const sky = night
    ? `<path d="M1112 62A48 48 0 1 0 1166 118A40 40 0 0 1 1112 62Z" fill="#fff3c4"/>` +
      [[90, 60], [330, 40], [560, 36], [760, 50], [900, 130], [1010, 60], [1220, 200], [700, 210], [980, 240]].map(([x, y], i) => `<circle class="star" style="animation-delay:${i * 0.5}s" cx="${x}" cy="${y}" r="${3 + (i % 3)}" fill="#fff"/>`).join("")
    : `<circle cx="1120" cy="110" r="52" fill="${SUN}"/>`;
  const cloud = (x, y, k, d) => `<g class="cloud" style="animation-duration:${d}s"><g transform="translate(${x} ${y}) scale(${k})" fill="${c.cloud}"><circle cx="40" cy="40" r="28"/><circle cx="78" cy="28" r="36"/><circle cx="120" cy="42" r="26"/><rect x="24" y="40" width="112" height="28" rx="14"/></g></g>`;
  // Hugo: sunglasses, striped tee, white trousers, sitting on the ridge.
  const hugo = `<g transform="translate(1096 330)">
  <g class="leg"><path d="M-14 128 L-24 190" stroke="#fff" stroke-width="26" stroke-linecap="round"/><rect x="-48" y="190" width="38" height="18" rx="9" fill="${INK}"/></g>
  <g class="leg two"><path d="M18 128 L24 190" stroke="#e8ecfa" stroke-width="26" stroke-linecap="round"/><rect x="8" y="190" width="38" height="18" rx="9" fill="${INK}"/></g>
  <path d="M-38 142 V74 Q-38 48 0 48 Q38 48 38 74 V142 Z" fill="${INK}"/>
  ${[66, 84, 102, 120].map((y) => `<rect x="-38" y="${y}" width="76" height="6" fill="#fff"/>`).join("")}
  <path d="M34 70 Q62 96 52 136" stroke="#f2b98f" stroke-width="16" fill="none" stroke-linecap="round"/>
  <g class="wave"><path d="M-32 72 Q-66 58 -72 16" stroke="#f2b98f" stroke-width="16" fill="none" stroke-linecap="round"/><circle cx="-73" cy="10" r="12" fill="#f2b98f"/></g>
  <rect x="-10" y="34" width="20" height="22" fill="#e3a577"/><circle cy="12" r="34" fill="#f2b98f"/>
  <path d="M-36 10 Q-40 -30 0 -32 Q42 -30 36 10 Q30 -8 8 -10 Q-20 -10 -36 10Z" fill="#1c1d2b"/>
  <rect x="-28" y="6" width="25" height="16" rx="7" fill="${INK}"/><rect x="3" y="6" width="25" height="16" rx="7" fill="${INK}"/><rect x="-6" y="10" width="12" height="4" fill="${INK}"/>
  <path d="M-10 30 Q0 39 11 30" stroke="#a8573a" stroke-width="4" fill="none" stroke-linecap="round"/></g>`;
  let n = 0;
  const name = [..."Lê Gia Huy"].map((ch) => `<tspan${ch === " " ? "" : ` class="on" style="animation-delay:${0.4 + n++ * 0.16}s"`}>${ch}</tspan>`).join("");
  return svg({
    w: 1280, h: 600, title: `Lê Gia Huy. ${role}. ${study}`, big: "Lê Gia Huy" + role, small: study,
    css: `.on{fill:${c.sign};animation:on .5s steps(3) both}@keyframes on{from{fill:${c.off}}}
.cloud{animation:drift 40s ease-in-out infinite alternate}@keyframes drift{from{transform:translateX(-50px)}to{transform:translateX(70px)}}
.star{animation:blink 4s ease-in-out infinite alternate}@keyframes blink{to{opacity:.25}}
.wave{transform-origin:-32px 72px;animation:wave 1.1s ease-in-out 2.2s infinite alternate}@keyframes wave{to{transform:rotate(-18deg)}}
.leg{transform-origin:0 128px;animation:swing 1.8s ease-in-out infinite alternate}.two{animation-direction:alternate-reverse}@keyframes swing{from{transform:rotate(-5deg)}to{transform:rotate(7deg)}}`,
    body: `<defs><linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${c.top}"/><stop offset="1" stop-color="${c.low}"/></linearGradient>
<clipPath id="f"><path d="M0 600V36Q0 0 36 0H1244Q1280 0 1280 36V600Z"/></clipPath><clipPath id="roof"><path d="M70 470H1210L1280 578H0Z"/></clipPath></defs>
<g clip-path="url(#f)"><rect width="1280" height="600" fill="url(#sky)"/>${sky}
${cloud(890, 50, 0.9, 34)}${cloud(760, 196, 0.6, 46)}
<text class="b" x="80" y="118" font-size="54" fill="${c.text}">${role}</text>
<text class="s" x="82" y="162" font-size="27" fill="${c.soft}">${study}</text>
${[100, 450, 638, 708].map((x) => `<rect x="${x}" y="400" width="10" height="66" fill="${c.post}"/>`).join("")}
<text class="b" x="76" y="408" font-size="190" letter-spacing="-3">${name}</text>
<g clip-path="url(#roof)"><rect y="460" width="1280" height="130" fill="${CORAL}"/>${tiles}</g>
<rect x="66" y="462" width="1148" height="14" rx="7" fill="#c9452b"/>${hugo}
<rect y="578" width="1280" height="22" fill="${COBALT}"/></g>`,
  });
}

/* Rooms: props are drawn in a 607 x 398 space; words stay above y=122, props below it or to the right. */
const drop = "M47.43 8.25 A3 3 0 0 1 52.57 8.25 L75.68 46.48 A30 30 0 1 1 24.32 46.48 Z";
const heart = (x, y, k, f) => `<path transform="translate(${x} ${y}) scale(${k})" d="M0 6C-10-10-30-2-22 14C-16 24-6 30 0 36C6 30 16 24 22 14C30-2 10-10 0 6Z" fill="${f}"/>`;
const pine = (x, y, k) => `<g transform="translate(${x} ${y}) scale(${k})"><rect x="-4" y="-8" width="8" height="10" fill="#7a4a2a"/><path d="M0-62 L24-28H-24Z M0-42 L30-6H-30Z" fill="#1f9d6b"/></g>`;
const house = (x, y, f) => `<g transform="translate(${x} ${y})"><rect x="-20" y="-28" width="40" height="28" fill="${f}"/><path d="M-27-26L0-52L27-26Z" fill="#fff"/><rect class="lit" x="-7" y="-20" width="14" height="13" fill="${SUN}"/></g>`;

const QR = ["111111100101111111", "100000101001000001", "101110100101011101", "101110101101011101", "101110100001011101", "100000101101000001", "111111101011111111", "000000000100000000", "101101110010110101"];
const rooms = [
  { id: "hugo-studio", name: "Hugo Studio", line: "A 3D village to wander through", wall: "#5b43c4", floor: "#43309b", text: "#fff",
    alt: "Hugo Studio: a snow globe with a small village inside",
    css: `.fl{animation:fall 5s linear infinite}@keyframes fall{from{transform:translateY(-40px);opacity:0}15%{opacity:1}85%{opacity:1}to{transform:translateY(150px);opacity:0}}.lit{animation:lit 3s ease-in-out infinite alternate}@keyframes lit{to{opacity:.45}}`,
    art: `<defs><clipPath id="g"><circle cx="420" cy="230" r="106"/></clipPath></defs><circle cx="420" cy="230" r="112" fill="#cfe9ff"/><g clip-path="url(#g)"><rect x="300" y="110" width="240" height="240" fill="#1d2b86"/><ellipse cx="420" cy="334" rx="140" ry="52" fill="#fff"/>${pine(352, 300, 0.9)}${house(398, 304, CORAL)}${house(456, 298, CYAN)}${pine(500, 304, 0.7)}${[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((i) => `<circle class="fl" style="animation-delay:${-i * 0.5}s" cx="${330 + ((i * 67) % 180)}" cy="${160 + ((i * 31) % 50)}" r="4" fill="#fff"/>`).join("")}</g><path d="M350 326H490L506 362H334Z" fill="${SUN}"/><path d="M350 176Q366 146 396 138" stroke="#fff" stroke-width="9" stroke-linecap="round" fill="none" opacity=".7"/>
<g transform="translate(96 232) scale(1.25)"><path d="${drop}" fill="${CYAN}"/><circle cx="40" cy="60" r="5" fill="${INK}"/><circle cx="60" cy="60" r="5" fill="${INK}"/><path d="M42 72Q50 80 58 72" stroke="${INK}" stroke-width="4" fill="none" stroke-linecap="round"/></g>` },
  { id: "kairo", name: "Kairo", line: "A calm planner for busy days", wall: "#ffcf4a", floor: "#e0a51d", text: INK,
    alt: "Kairo: a wall clock next to a list ticking itself off",
    css: `.m{transform-origin:432px 226px;animation:turn 12s linear infinite}.h{transform-origin:432px 226px;animation:turn 144s linear infinite}@keyframes turn{to{transform:rotate(360deg)}}.tick{stroke-dasharray:40;animation:tick 6s ease-out infinite}@keyframes tick{0%,8%{stroke-dashoffset:40}18%,92%{stroke-dashoffset:0}100%{stroke-dashoffset:40}}`,
    art: `<circle cx="432" cy="226" r="106" fill="${INK}"/><circle cx="432" cy="226" r="90" fill="#fff"/>${Array.from({ length: 12 }, (_, i) => `<rect x="429" y="144" width="6" height="${i % 3 ? 9 : 18}" rx="3" fill="${COBALT}" transform="rotate(${i * 30} 432 226)"/>`).join("")}<path class="h" d="M432 226V178" stroke="${INK}" stroke-width="12" stroke-linecap="round"/><path class="m" d="M432 226V160" stroke="${CORAL}" stroke-width="8" stroke-linecap="round"/><circle cx="432" cy="226" r="9" fill="${INK}"/>
<rect x="66" y="152" width="188" height="178" rx="14" fill="#fff"/><path d="M66 184V166Q66 152 80 152H240Q254 152 254 166V184Z" fill="${CORAL}"/>${[0, 1, 2].map((i) => `<rect x="86" y="${204 + i * 40}" width="26" height="26" rx="7" fill="#e6ebff"/><path class="tick" style="animation-delay:${i * 0.7}s" d="M91 ${217 + i * 40}l7 8 14-17" stroke="${COBALT}" stroke-width="6" fill="none" stroke-linecap="round" stroke-linejoin="round"/><rect x="126" y="${212 + i * 40}" width="${[100, 74, 90][i]}" height="10" rx="5" fill="#c4ccf0"/>`).join("")}` },
  { id: "hugo-lab", name: "Hugo Lab", line: "I share how the web is built", wall: "#a9ecd6", floor: "#6fcdb0", text: INK,
    alt: "Hugo Lab: a flask bubbling beside a computer",
    css: `.bub{animation:bub 3.2s ease-in infinite}@keyframes bub{from{transform:translateY(0);opacity:1}to{transform:translateY(-130px);opacity:0}}.cur{animation:cur 1s steps(2) infinite}@keyframes cur{to{opacity:0}}`,
    art: `<rect x="50" y="322" width="507" height="18" rx="9" fill="#7a4a2a"/><rect x="78" y="340" width="14" height="58" fill="#5f3820"/><rect x="515" y="340" width="14" height="58" fill="#5f3820"/>
<rect x="84" y="156" width="222" height="142" rx="14" fill="${INK}"/><rect x="180" y="298" width="30" height="24" fill="${INK}"/>${[[106, 178, 60, CYAN], [126, 202, 96, SUN], [126, 226, 70, "#fff"], [106, 250, 46, CYAN]].map(([x, y, w, f]) => `<rect x="${x}" y="${y}" width="${w}" height="12" rx="6" fill="${f}"/>`).join("")}<rect class="cur" x="162" y="246" width="8" height="20" fill="#fff"/>
${[0, 1, 2, 3].map((i) => `<circle class="bub" style="animation-delay:${i * 0.8}s" cx="${428 + (i % 2) * 18}" cy="236" r="${7 + (i % 3) * 3}" fill="#c653d6"/>`).join("")}
<path d="M414 194H460V240L508 306Q514 322 496 322H378Q360 322 366 306L414 240Z" fill="#fff" opacity=".85"/><path d="M396 266H478L506 306Q512 320 496 320H378Q362 320 368 306Z" fill="#c653d6"/><rect x="406" y="184" width="62" height="14" rx="7" fill="#fff"/>` },
  { id: "qr-hugo", name: "QR Hugo", line: "QR codes in your own colours", wall: "#eef1ff", floor: "#c9d1fb", text: INK,
    alt: "QR Hugo: a tiled wall that changes colour like a QR code",
    css: `.q{animation:hue 6s ease-in-out infinite}@keyframes hue{0%,30%{fill:${COBALT}}45%,65%{fill:${CORAL}}80%,95%{fill:#12a37a}}`,
    art: QR.map((r, y) => [...r].map((v, x) => (v === "1" ? `<rect class="q" style="animation-delay:${((x + y) * 0.05).toFixed(2)}s" x="${70 + x * 26}" y="${142 + y * 22}" width="24" height="20" rx="5" fill="${COBALT}"/>` : "")).join("")).join("") },
  { id: "chanh-toa", name: "Chánh Tòa Mỹ Tho", line: "A parish portal in daily use", wall: "#24489e", floor: "#193478", text: "#fff",
    alt: "Xứ Đoàn Chánh Tòa Mỹ Tho: a bell swinging beside a stained-glass window",
    css: `.bell{transform-origin:178px 140px;animation:bell 1.6s ease-in-out infinite alternate}@keyframes bell{from{transform:rotate(-13deg)}to{transform:rotate(13deg)}}.ray{animation:ray 5s ease-in-out infinite alternate}@keyframes ray{from{opacity:.1}to{opacity:.32}}`,
    art: `<defs><clipPath id="w"><path d="M360 340V218Q360 138 432 138Q504 138 504 218V340Z"/></clipPath></defs><path class="ray" d="M360 340L250 398H470L504 340Z" fill="${SUN}"/><path d="M350 350V218Q350 128 432 128Q514 128 514 218V350Z" fill="#fff"/><g clip-path="url(#w)">${[CYAN, SUN, CORAL, "#2fb58c", "#c653d6", "#fff0b8", SUN, CYAN, "#2fb58c", CORAL, CYAN, "#c653d6"].map((f, i) => `<rect x="${360 + (i % 3) * 48}" y="${138 + Math.floor(i / 3) * 51}" width="48" height="51" fill="${f}"/>`).join("")}<path d="M432 138V340M360 222H504" stroke="#fff" stroke-width="12"/></g>
<rect x="88" y="132" width="180" height="14" rx="7" fill="#7a4a2a"/><g class="bell"><circle cx="178" cy="262" r="15" fill="#c98a00"/><path d="M168 146H188V160Q226 168 228 214Q230 240 244 252H112Q126 240 128 214Q130 168 168 160Z" fill="${SUN}"/></g>` },
  { id: "hwj", name: "HWJ Atelier", line: "A jewellery shop, checkout included", wall: "#ffc2d1", floor: "#ee98ae", text: INK,
    alt: "HWJ Atelier Heritage: a diamond ring in a display case",
    css: `.sp{transform-box:fill-box;transform-origin:center;animation:sp 2.8s ease-in-out infinite}@keyframes sp{0%,100%{transform:scale(0)}50%{transform:scale(1) rotate(45deg)}}.ring{animation:fl 3s ease-in-out infinite alternate}@keyframes fl{to{transform:translateY(-10px)}}`,
    art: `<rect x="190" y="332" width="230" height="66" fill="#8c2f4b"/><rect x="176" y="318" width="258" height="18" rx="9" fill="#b34467"/><rect x="204" y="136" width="202" height="182" rx="16" fill="#fff" opacity=".55"/><g class="ring"><circle cx="305" cy="256" r="38" fill="none" stroke="${SUN}" stroke-width="13"/><path d="M279 176H331L349 196L305 232L261 196Z" fill="${CYAN}"/><path d="M279 176L289 196L305 232L321 196L331 176Z" fill="#a5edff"/><path d="M261 196H349" stroke="#fff" stroke-width="4"/></g>${[[236, 170, 0], [378, 188, 0.9], [366, 280, 1.8], [96, 236, 0.5], [508, 220, 1.4]].map(([x, y, d]) => `<path class="sp" style="animation-delay:${d}s" d="M${x} ${y - 18}L${x + 5} ${y - 5}L${x + 18} ${y}L${x + 5} ${y + 5}L${x} ${y + 18}L${x - 5} ${y + 5}L${x - 18} ${y}L${x - 5} ${y - 5}Z" fill="#fff"/>`).join("")}` },
  { id: "mhike", name: "M-Hike", line: "Best Student award, Mobile Apps", wall: "#8fd6ff", floor: "#58b0e4", text: INK,
    alt: "M-Hike: a trail climbing a mountain, and a trophy for best student",
    css: `.trail{stroke-dasharray:4 14}.flag{transform-origin:330px 146px;animation:flag 1.4s ease-in-out infinite alternate}@keyframes flag{to{transform:skewY(9deg)}}`,
    art: `<path d="M150 398L330 176L510 398Z" fill="#2f7d5b"/><path d="M330 176L376 233L352 224L330 246L308 226L285 232Z" fill="#fff"/><path d="M20 398L130 268L240 398Z" fill="#3f9a71"/><path class="trail" d="M214 392Q300 372 372 352Q300 326 292 300Q352 282 330 200" stroke="${CREAM}" stroke-width="6" stroke-linecap="round" fill="none"/><path d="M330 180V136" stroke="${INK}" stroke-width="6"/><path class="flag" d="M330 134L372 148L330 162Z" fill="${CORAL}"/>
<g><animateMotion dur="9s" repeatCount="indefinite" path="M214 392Q300 372 372 352Q300 326 292 300Q352 282 330 200" keyPoints="0;1;1" keyTimes="0;.85;1" calcMode="linear"/><circle r="13" fill="${CORAL}" stroke="#fff" stroke-width="4"/></g>
<g transform="translate(520 236)"><path d="M-34-52H34V-20Q34 20 0 24Q-34 20-34-20Z" fill="${SUN}"/><path d="M-34-42H-52Q-52-6-28-4M34-42H52Q52-6 28-4" stroke="${SUN}" stroke-width="9" fill="none"/><rect x="-7" y="22" width="14" height="26" fill="#d99a00"/><rect x="-30" y="46" width="60" height="16" rx="5" fill="${INK}"/><rect x="-66" y="62" width="132" height="12" rx="6" fill="#7a4a2a"/></g>` },
  { id: "minh-oi-media", name: "Mình Ơi Media", line: "A site for a wedding film studio", wall: "#ff9d7d", floor: "#e67a58", text: INK,
    alt: "Mình Ơi Media: a camera flashing beside a line of photos",
    css: `.flash{transform-box:fill-box;transform-origin:center;animation:flash 4s ease-out infinite}@keyframes flash{0%,86%{opacity:0;transform:scale(.3)}90%{opacity:1;transform:scale(1)}100%{opacity:0;transform:scale(1.2)}}.ph{animation:sway 2.4s ease-in-out infinite alternate}@keyframes sway{from{transform:rotate(-4deg)}to{transform:rotate(4deg)}}`,
    art: `<path d="M20 150Q170 184 330 150" stroke="${INK}" stroke-width="4" fill="none"/>${[[74, 159, CYAN], [174, 167, SUN], [274, 160, "#c653d6"]].map(([x, y, f], i) => `<g class="ph" style="transform-origin:${x}px ${y}px;animation-delay:${-i * 0.8}s"><rect x="${x - 38}" y="${y}" width="76" height="92" rx="5" fill="#fff"/><rect x="${x - 30}" y="${y + 9}" width="60" height="56" fill="${f}"/>${heart(x, y + 24, 0.8, "#fff")}<rect x="${x - 5}" y="${y - 9}" width="10" height="20" rx="3" fill="${INK}"/></g>`).join("")}
<path d="M462 268L416 392M462 268L508 392M462 268V392" stroke="${INK}" stroke-width="10" stroke-linecap="round"/><rect x="392" y="182" width="140" height="90" rx="16" fill="${INK}"/><rect x="424" y="166" width="46" height="22" rx="6" fill="${INK}"/><circle cx="462" cy="228" r="33" fill="#fff"/><circle cx="462" cy="228" r="22" fill="${COBALT}"/><circle cx="454" cy="220" r="6" fill="#fff"/><path class="flash" d="M520 118L530 154L566 164L530 174L520 210L510 174L474 164L510 154Z" fill="#fff"/>` },
];

const room = (r, i) => svg({
  w: 640, h: 420, title: r.alt, big: r.name + "Visit", small: r.line, css: r.css + `.go{animation:go 1.6s ease-in-out ${(i % 4) * 0.4}s infinite alternate}@keyframes go{to{transform:translateX(6px)}}`,
  body: `<rect width="640" height="420" fill="${COBALT}"/><g transform="translate(${i % 2 ? 11 : 22} 0)"><svg width="607" height="398"><rect width="607" height="398" fill="${r.wall}"/><rect y="350" width="607" height="48" fill="${r.floor}"/>${r.art}
<text class="b" x="28" y="66" font-size="${r.name.length > 14 ? 47 : 54}" letter-spacing="-.5" fill="${r.text}">${esc(r.name)}</text><text class="s" x="29" y="102" font-size="28" fill="${r.text}">${esc(r.line)}</text>
<rect x="470" y="28" width="116" height="46" rx="23" fill="${r.text}"/><text class="b" x="488" y="60" font-size="27" fill="${r.wall}">Visit</text><path class="go" d="M556 42l9 9-9 9" stroke="${r.wall}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round" fill="none"/></svg></g><rect y="398" width="640" height="4" fill="${SLAB}"/>`,
});

/* Trophy room: facts that can be checked on GitHub or the portfolio. Update the numbers here when they grow. */
const TROPHIES = [["8", "projects live"], ["Best Student", "Mobile Apps, Greenwich, Summer 2026"], ["1,100+", "contributions in 2026"]];
function trophies() {
  const star = (x, y, k, d) => `<path class="sp" style="animation-delay:${d}s" transform="translate(${x} ${y}) scale(${k})" d="M0-18L5-5L18 0L5 5L0 18L-5 5L-18 0L-5-5Z" fill="#fff"/>`;
  const [live, best, contrib] = TROPHIES, G = "#e0a000";
  return svg({
    w: 1280, h: 420, title: `Trophy room. ${best.join(", ")}. ${live.join(" ")}. ${contrib.join(" ")}.`, big: TROPHIES.map((t) => t[0]).join(""), small: TROPHIES.map((t) => t[1]).join(""),
    css: `.sp{animation:sp 2.8s ease-in-out infinite}@keyframes sp{0%,100%{opacity:0}50%{opacity:1}}.beam{animation:beam 4s ease-in-out infinite alternate}@keyframes beam{from{opacity:.16}to{opacity:.34}}
.rk{animation:rk 2s ease-in-out infinite alternate}@keyframes rk{to{transform:translateY(-12px)}}.fire{transform-origin:214px 214px;animation:fire .35s ease-in-out infinite alternate}@keyframes fire{to{transform:scaleY(.6)}}
.bar{transform-box:fill-box;transform-origin:bottom;animation:grow .8s cubic-bezier(.3,1.4,.5,1) both}@keyframes grow{from{transform:scaleY(0)}}`,
    body: `<rect width="1280" height="420" fill="${COBALT}"/><rect x="22" width="1236" height="398" fill="#c23a57"/><rect x="22" y="350" width="1236" height="48" fill="#8f2540"/>
<path class="beam" d="M600 0H680L850 398H430Z" fill="#ffe9a8"/>
<g transform="translate(640 0)"><path d="M-62 30H62V84Q62 150 0 158Q-62 150-62 84Z" fill="${SUN}"/><path d="M-62 46H-96Q-96 112-50 116M62 46H96Q96 112 50 116" stroke="${SUN}" stroke-width="15" fill="none"/><path d="M-36 44V84Q-36 112-20 126" stroke="#fff" stroke-width="9" stroke-linecap="round" fill="none" opacity=".75"/><rect x="-12" y="154" width="24" height="36" fill="${G}"/><rect x="-58" y="188" width="116" height="26" rx="8" fill="${INK}"/><path d="M0 56l10 21 23 3-17 16 4 23-20-11-20 11 4-23-17-16 23-3Z" fill="#fff"/></g>
<rect x="420" y="214" width="440" height="136" rx="16" fill="#fff"/><text class="b" x="640" y="280" text-anchor="middle" font-size="60" fill="${INK}">${best[0]}</text><text class="s" x="640" y="322" text-anchor="middle" font-size="24" fill="${INK}">${best[1]}</text>
<g class="rk"><path class="fire" d="M196 214Q214 268 232 214Z" fill="${SUN}"/><path d="M214 66Q258 112 246 214H182Q170 112 214 66Z" fill="#fff"/><path d="M182 160L152 214H183ZM246 160L276 214H245Z" fill="${CORAL}"/><circle cx="214" cy="140" r="17" fill="${CYAN}" stroke="${INK}" stroke-width="6"/></g>
<text class="b" x="214" y="304" text-anchor="middle" font-size="62" fill="#fff">${live[0]}</text><text class="s" x="214" y="336" text-anchor="middle" font-size="26" fill="#fff">${live[1]}</text>
${[34, 58, 46, 84, 70, 112, 136].map((h, i) => `<rect class="bar" style="animation-delay:${0.3 + i * 0.09}s" x="${968 + i * 28}" y="${244 - h}" width="22" height="${h}" rx="6" fill="${["#9be9a8", "#40c463", "#30a14e"][i % 3]}"/>`).join("")}
<text class="b" x="1064" y="304" text-anchor="middle" font-size="58" fill="#fff">${contrib[0]}</text><text class="s" x="1064" y="336" text-anchor="middle" font-size="26" fill="#fff">${contrib[1]}</text>
${star(500, 80, 1, 0)}${star(782, 56, 0.8, 0.9)}${star(800, 170, 1.1, 1.8)}${star(482, 176, 0.7, 1.3)}<rect y="398" width="1280" height="4" fill="${SLAB}"/>`,
  });
}

/* Ground floor: the tools, hanging on a pegboard */
const TOOLS = [["TypeScript", "React", "Next.js", "Three.js", "Node.js"], ["React Native", "Java", "MongoDB", "Firebase", "Vercel"]];
function workshop() {
  const colors = [CYAN, SUN, "#fff", CORAL, "#8df0cf"];
  let n = 0;
  const tags = TOOLS.map((row, r) => {
    const widths = row.map((t) => t.length * 21 + 52), gap = (1236 - 80 - widths.reduce((a, b) => a + b)) / (row.length - 1);
    let x = 62;
    return row.map((t, i) => {
      const w = widths[i], y = 100 + r * 118, g = `<g class="tag" style="transform-origin:${x + w / 2}px ${y - 26}px;animation-delay:${-(n++ * 0.7)}s"><path d="M${x + 24} ${y + 4}L${x + w / 2} ${y - 26}L${x + w - 24} ${y + 4}" stroke="#fff" stroke-width="3" fill="none"/><rect x="${x}" y="${y}" width="${w}" height="62" rx="14" fill="${colors[(i + r * 2) % 5]}"/><text class="b" x="${x + w / 2}" y="${y + 44}" text-anchor="middle" font-size="37" fill="${INK}">${t}</text></g><circle cx="${x + w / 2}" cy="${y - 27}" r="7" fill="${INK}"/>`;
      x += w + gap;
      return g;
    }).join("");
  }).join("");
  return svg({
    w: 1280, h: 340, title: `Tools I use most: ${TOOLS.flat().join(", ")}`, big: TOOLS.flat().join(""),
    css: `.tag{animation:hang 2.8s ease-in-out infinite alternate}@keyframes hang{from{transform:rotate(-1.6deg)}to{transform:rotate(1.6deg)}}`,
    body: `<defs><pattern id="peg" width="34" height="34" patternUnits="userSpaceOnUse"><circle cx="17" cy="17" r="3.5" fill="#1e7a86"/></pattern></defs><rect width="1280" height="340" fill="${COBALT}"/><rect x="22" width="1236" height="318" fill="#2799a6"/><rect x="22" width="1236" height="318" fill="url(#peg)"/>${tags}`,
  });
}

/* The lawn: one letterbox per link */
const boxes = [["portfolio", "Portfolio", CORAL], ["linkedin", "LinkedIn", CYAN], ["instagram", "Instagram", "#ff9ec0"], ["tiktok", "TikTok", "#fff"], ["youtube", "YouTube", SUN]];
const box = ([, label, f], i) => svg({
  w: 256, h: 300, title: label, big: label,
  css: `.let{animation:let 5s ease-in-out ${i * 0.6}s infinite}@keyframes let{0%,55%,100%{transform:translateY(0)}65%,90%{transform:translateY(-34px)}}`,
  body: `<defs><clipPath id="f"><path d="M0 0H256V${i === 4 ? 264 : 300}${i === 4 ? "Q256 300 220 300" : ""}H${i ? 0 : 36}${i ? "" : "Q0 300 0 264"}Z"/></clipPath></defs><g clip-path="url(#f)"><rect width="256" height="300" fill="#38b36f"/>${[0, 1, 2, 3].map((k) => `<circle cx="${32 + k * 64}" cy="0" r="38" fill="#218a55"/>`).join("")}<rect y="256" width="256" height="44" fill="#e9dcc0"/></g>
<rect x="118" y="190" width="20" height="86" fill="#7a4a2a"/><g class="let"><rect x="74" y="84" width="108" height="62" rx="6" fill="#fff"/><path d="M76 88L128 122L180 88" stroke="#c4ccf0" stroke-width="6" fill="none"/></g><rect x="14" y="118" width="228" height="82" rx="20" fill="${f}"/><rect x="66" y="126" width="124" height="7" rx="3.5" fill="${INK}"/><text class="b" x="128" y="180" text-anchor="middle" font-size="42" fill="${INK}">${label}</text>`,
});

mkdirSync(here("assets/"), { recursive: true });
const out = { "roof-day.svg": await hero(false), "roof-night.svg": await hero(true), "trophies.svg": await trophies(), "workshop.svg": await workshop() };
for (const [i, r] of rooms.entries()) out[`room-${r.id}.svg`] = await room(r, i);
for (const [i, b] of boxes.entries()) out[`box-${b[0]}.svg`] = await box(b, i);
for (const old of readdirSync(here("assets/"))) if (old.endsWith(".svg") && !out[old]) rmSync(here(`assets/${old}`));
for (const [name, s] of Object.entries(out)) writeFileSync(here(`assets/${name}`), s);
console.log(`${Object.keys(out).length} files, ${(Object.values(out).reduce((a, s) => a + s.length, 0) / 1024).toFixed(0)} KB`);
