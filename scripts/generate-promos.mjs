// Local, vector-native promotional artwork. No screenshots, network or AI assets.
import { execFileSync } from "node:child_process";
import { mkdir, mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "@playwright/test";
import { format } from "prettier";
const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const output = join(root, "marketing/chrome-web-store/promo");
const labels = [
  {
    id: "smallBrand",
    text: "Calendar Checker",
    size: 17,
    weight: "semibold",
    tracking: -0.4,
  },
  {
    id: "smallFirst",
    text: "Make room",
    size: 34,
    weight: "bold",
    tracking: -1.1,
  },
  {
    id: "smallSecond",
    text: "for your day.",
    size: 34,
    weight: "bold",
    tracking: -1.1,
  },
  {
    id: "smallPromise",
    text: "Privacy first. 100% free.",
    size: 14,
    weight: "semibold",
    tracking: -0.15,
  },
  {
    id: "smallCost",
    text: "No subscriptions. No hidden costs.",
    size: 11.5,
    tracking: -0.1,
  },
  { id: "smallTime", text: "10:30", size: 18, weight: "bold", tracking: -0.4 },
  {
    id: "brand",
    text: "Calendar Checker",
    size: 26,
    weight: "semibold",
    tracking: -0.7,
  },
  {
    id: "first",
    text: "Every calendar.",
    size: 76,
    weight: "bold",
    tracking: -3,
  },
  {
    id: "second",
    text: "One clear view.",
    size: 76,
    weight: "bold",
    tracking: -3,
  },
  {
    id: "subline",
    text: "Your Google calendars, together.",
    size: 24,
    tracking: -0.35,
  },
  {
    id: "privacy",
    text: "Privacy first",
    size: 20,
    weight: "semibold",
    tracking: -0.4,
  },
  { id: "free", text: "100% free", size: 22, weight: "bold", tracking: -0.4 },
  {
    id: "cost",
    text: "No subscriptions. No hidden costs.",
    size: 17,
    tracking: -0.15,
  },
  { id: "time", text: "10:30", size: 34, weight: "bold", tracking: -1 },
  {
    id: "artNote",
    text: "A little more room for life.",
    size: 18,
    tracking: -0.2,
  },
];
const escape = (value) =>
  value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll('"', "&quot;");
const temp = await mkdtemp(join(tmpdir(), "calendar-promos-"));
let browser;
try {
  await mkdir(output, { recursive: true });
  execFileSync("swiftc", [
    "-module-cache-path",
    join(tmpdir(), "calendar-checker-swift-cache"),
    join(root, "scripts/promo-outlines.swift"),
    "-o",
    join(temp, "outlines"),
  ]);
  const outlines = JSON.parse(
    execFileSync(join(temp, "outlines"), [], {
      input: JSON.stringify(labels),
      encoding: "utf8",
    }),
  );
  const text = (id, x, y, color = "#f5f4ff") =>
    `<g role="img" aria-label="${escape(labels.find((v) => v.id === id).text)}" transform="translate(${x} ${y}) scale(1 -1)" fill="${color}"><path d="${outlines[id].path}"/></g>`;
  for (const [id, max] of [
    ["smallBrand", 210],
    ["smallFirst", 230],
    ["smallSecond", 235],
    ["smallPromise", 240],
    ["first", 700],
    ["second", 730],
  ]) {
    if (outlines[id].width > max)
      throw new Error(`Text exceeds design bounds: ${id}`);
  }
  const logo = (x, y, size) =>
    `<g transform="translate(${x} ${y}) scale(${size / 100})"><rect x="0" y="10" width="100" height="90" rx="10" fill="#f3f7fd"/><path d="M10 10H90Q100 10 100 20V36H0V20Q0 10 10 10Z" fill="#345f9c"/><g fill="#254779"><rect x="23" y="0" width="11" height="23" rx="4.5"/><rect x="66" y="0" width="11" height="23" rx="4.5"/></g><g fill="#345f9c">${[47, 70].flatMap((y) => [16, 42, 68].map((x) => `<rect x="${x}" y="${y}" width="16" height="14" rx="2.5"/>`)).join("")}</g></g>`;
  const shield = (x, y, scale = 1, color = "#17253a") =>
    `<g transform="translate(${x} ${y}) scale(${scale})" fill="none" stroke="${color}" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"><path d="M0-21 18-14V1C18 13 9 20 0 25-9 20-18 13-18 1V-14Z"/><path d="m-8 1 6 6 11-13"/></g>`;
  const wrap = (w, h, title, body) =>
    `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" role="img" aria-labelledby="title desc"><title id="title">${title}</title><desc id="desc">Calendar Checker. Privacy first. 100% free. No subscriptions. No hidden costs. Original stylized calendar artwork, not an application screenshot.</desc><defs><linearGradient id="bg" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#151d35"/><stop offset="1" stop-color="#312052"/></linearGradient><linearGradient id="violet" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#a18aff"/><stop offset="1" stop-color="#7054c9"/></linearGradient></defs><rect width="${w}" height="${h}" fill="url(#bg)"/>${body}</svg>\n`;
  const small = wrap(
    440,
    280,
    "Calendar Checker — Make room for your day",
    `
 <circle cx="420" cy="249" r="154" fill="#6d4eae" opacity=".2"/>
 <circle cx="390" cy="151" r="103" fill="none" stroke="#bca8ee" stroke-opacity=".13"/>
 <circle cx="390" cy="151" r="124" fill="none" stroke="#bca8ee" stroke-opacity=".08"/>
 ${logo(24, 23, 25)}${text("smallBrand", 59, 43)}
 <circle cx="406" cy="35" r="3" fill="#88e0ce"/>
 ${text("smallFirst", 24, 106)}${text("smallSecond", 24, 148, "#8be2d3")}
 <g transform="rotate(-12 337 152)"><rect x="270" y="99" width="132" height="123" rx="15" fill="#7463ae"/><rect x="285" y="116" width="51" height="7" rx="3.5" fill="#d4c8f9"/><rect x="285" y="138" width="100" height="9" rx="4.5" fill="#b7a6e4"/><rect x="285" y="161" width="76" height="9" rx="4.5" fill="#b7a6e4"/></g>
 <g transform="rotate(9 350 147)"><rect x="283" y="94" width="137" height="127" rx="15" fill="#0b1024" opacity=".2"/><rect x="279" y="87" width="137" height="127" rx="15" fill="#f1f2fc"/><path d="M294 87H401Q416 87 416 102V124H279V102Q279 87 294 87Z" fill="#4862a3"/><rect x="304" y="79" width="9" height="26" rx="4.5" fill="#24344f"/><rect x="379" y="79" width="9" height="26" rx="4.5" fill="#24344f"/>
 <g fill="#d9def2">${[140, 170].flatMap((y) => [294, 332, 370].map((x) => `<rect x="${x}" y="${y}" width="24" height="20" rx="4"/>`)).join("")}</g><rect x="332" y="140" width="24" height="20" rx="4" fill="#8b71d6"/><rect x="294" y="170" width="24" height="20" rx="4" fill="#69bfb3"/>
 </g>
 <rect x="336" y="69" width="83" height="31" rx="10" fill="#8be2d3"/>${text("smallTime", 353, 91, "#1a3440")}
 <circle cx="293" cy="207" r="23" fill="#88e0ce"/>${shield(293, 205, 0.57)}
 ${text("smallPromise", 24, 231, "#f5f4ff")}${text("smallCost", 24, 254, "#b8b7ce")}
 `,
  );
  const marquee = wrap(
    1400,
    560,
    "Calendar Checker — Every calendar. One clear view.",
    `
 <circle cx="1350" cy="520" r="370" fill="#694699" opacity=".24"/>
 <circle cx="1133" cy="270" r="242" fill="none" stroke="#bda8f5" stroke-opacity=".13"/>
 <circle cx="1133" cy="270" r="275" fill="none" stroke="#bda8f5" stroke-opacity=".07"/>
 <path d="M830 418C931 453 1261 514 1392 305" fill="none" stroke="#ad9bd5" stroke-opacity=".15"/>
 ${logo(76, 57, 39)}${text("brand", 132, 87)}
 ${text("first", 76, 214)}${text("second", 76, 296, "#8be2d3")}${text("subline", 80, 350, "#c0bfd4")}
 ${shield(92, 448, 0.57, "#c6c3dd")}${text("privacy", 115, 456)}
 <circle cx="262" cy="449" r="2.5" fill="#6c6589"/>${text("free", 287, 456, "#8be2d3")}${text("cost", 80, 491, "#b9b7ce")}
 <g transform="rotate(-15 963 282)"><rect x="853" y="158" width="206" height="256" rx="23" fill="#7c67b9"/><rect x="876" y="184" width="91" height="11" rx="5.5" fill="#d8cbf5"/><g fill="#ad97d8"><rect x="876" y="222" width="153" height="20" rx="7"/><rect x="876" y="259" width="119" height="20" rx="7"/><rect x="876" y="296" width="142" height="20" rx="7"/><rect x="876" y="333" width="92" height="20" rx="7"/></g></g>
 <g transform="rotate(14 1239 282)"><rect x="1147" y="169" width="193" height="251" rx="23" fill="#5caaa7"/><rect x="1171" y="195" width="91" height="11" rx="5.5" fill="#bce8df"/><g fill="#8dccbf"><rect x="1171" y="233" width="141" height="20" rx="7"/><rect x="1171" y="270" width="107" height="20" rx="7"/><rect x="1171" y="307" width="127" height="20" rx="7"/></g></g>
 <g transform="rotate(-5 1107 270)"><rect x="984" y="123" width="264" height="324" rx="25" fill="#080f26" opacity=".22"/><rect x="975" y="109" width="264" height="324" rx="25" fill="#f1f3fc"/><path d="M1000 109H1214Q1239 109 1239 134V201H975V134Q975 109 1000 109Z" fill="#425d9a"/><rect x="1028" y="91" width="17" height="54" rx="8.5" fill="#203453"/><rect x="1167" y="91" width="17" height="54" rx="8.5" fill="#203453"/>
 <g fill="#d9deef">${[235, 311].flatMap((y) => [1006, 1081, 1156].map((x) => `<rect x="${x}" y="${y}" width="51" height="48" rx="8"/>`)).join("")}</g><rect x="1081" y="235" width="51" height="48" rx="8" fill="#9274d8"/><rect x="1006" y="311" width="51" height="48" rx="8" fill="#72c9bb"/><path d="M1006 393H1163" stroke="#d9deef" stroke-width="9" stroke-linecap="round"/>
 </g>
 <rect x="1158" y="77" width="153" height="60" rx="19" fill="url(#violet)"/>${text("time", 1188, 120)}
 <circle cx="1261" cy="411" r="52" fill="#8be2d3"/>${shield(1261, 406, 1.15)}
 <circle cx="915" cy="435" r="8" fill="#8be2d3"/><circle cx="1368" cy="162" r="5" fill="#ac8eea"/>
 ${text("artNote", 948, 501, "#c4bfd6")}
 `,
  );
  browser = await chromium.launch({
    channel: "chromium",
    headless: true,
    args: ["--disable-gpu"],
  });
  const context = await browser.newContext({ deviceScaleFactor: 1 });
  await context.route("**/*", (route) => route.abort());
  for (const [name, svg, w, h] of [
    ["small-promo-440x280", small, 440, 280],
    ["marquee-promo-1400x560", marquee, 1400, 560],
  ]) {
    const source = join(output, `${name}.svg`),
      png = join(output, `${name}.png`);
    await writeFile(source, await format(svg, { parser: "html" }));
    const page = await context.newPage();
    await page.setViewportSize({ width: w, height: h });
    await page.setContent(
      `<html><head><style>html,body{margin:0;width:100%;height:100%;overflow:hidden;background:#151d35}svg{display:block}</style></head><body>${svg}</body></html>`,
    );
    await page.evaluate(
      () =>
        new Promise((resolve) =>
          requestAnimationFrame(() => requestAnimationFrame(resolve)),
        ),
    );
    await page.screenshot({ path: png, omitBackground: false });
    await page.close();
    const bytes = await readFile(png);
    if (
      bytes.readUInt32BE(16) !== w ||
      bytes.readUInt32BE(20) !== h ||
      bytes[24] !== 8 ||
      bytes[25] !== 2
    )
      throw new Error("Invalid RGB PNG export");
    console.log(`Created ${name}.svg and .png · ${w}×${h} · RGB, no alpha`);
  }
} finally {
  await browser?.close();
  await rm(temp, { recursive: true, force: true });
}
