import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const content = readFileSync(
  new URL("../src/lib/content.ts", import.meta.url),
  "utf8"
);

const expectedAlphabeticalOrder = [
  "Campus Voice",
  "ComicCraft AI",
  "List Maker AI",
  "Railway Gate AI",
  "Smart Reminder",
  "Travel Tracker",
  "VaaniX AI",
];

test("all seven curated projects present in strict A-Z order", () => {
  const titles = [...content.matchAll(/title: "([^"]+)"/g)]
    .map((m) => m[1])
    .filter((t) => expectedAlphabeticalOrder.includes(t));

  assert.deepEqual(titles, expectedAlphabeticalOrder);
  assert.doesNotMatch(content, /featured:\s*(true|false)/);
});

test("ComicCraft AI has GitHub source link and no Live Demo link", () => {
  const start = content.indexOf('id: "comiccraft-ai"');
  const end = content.indexOf('id: "list-maker-ai"');
  const comicBlock = content.slice(start, end);

  assert.match(
    comicBlock,
    /github: "https:\/\/github\.com\/roshang0340\/ComicsMaker\.ai"/
  );
  assert.doesNotMatch(comicBlock, /demo:/);
});

test("verified project URLs preserved accurately", () => {
  assert.match(content, /demo: "https:\/\/list-maker-ai-dun\.vercel\.app\/"/);
  assert.match(content, /github: "https:\/\/github\.com\/roshang0340\/Smart-Reminder"/);
  assert.match(content, /demo: "https:\/\/smart-reminder-zjft\.onrender\.com\/"/);
  assert.match(content, /github: "https:\/\/github\.com\/roshang0340\/Travel-Tracker"/);
  assert.match(
    content,
    /apk: "https:\/\/drive\.google\.com\/file\/d\/1q5Y48782JU8T_YjV0aKeLe5iV10h0fpa\/view\?usp=drivesdk"/
  );
  assert.match(content, /demo: "https:\/\/vaanix-ai-ld0u\.onrender\.com\/"/);
  assert.match(
    content,
    /github:\s*\n?\s*"https:\/\/github\.com\/roshang0340\/Railway-Gate-AI-Real-Time-Level-Crossing-Prediction-System-demo"/
  );
});

test("no fabricated email address or unverified performance statistics", () => {
  assert.doesNotMatch(content, /[\w.-]+@[\w.-]+\.[a-zA-Z]{2,}/);
  assert.doesNotMatch(content, /WER|96\.7%|10\.5\+ hours/);
});
