#!/usr/bin/env node
"use strict";

/*
 * Regression audit for the Reading Room's poem-specific 50-question banks.
 * Run from the repository root:
 *   node tests/poetry-question-bank-audit.js
 *
 * This checks structure and coverage; it does not replace scholarly
 * verification of interpretations, dates, textual variants, or prosody.
 */

const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");

const root = path.resolve(__dirname, "..");
const bankPath = path.join(root, "poetry-prosody", "poetry-curated-question-banks.js");
const libraryPath = path.join(root, "poetry-prosody", "poetry-text-library.html");
const bankSource = fs.readFileSync(bankPath, "utf8");
const librarySource = fs.readFileSync(libraryPath, "utf8");

const sandbox = { window: {} };
vm.runInNewContext(bankSource, sandbox, { filename: bankPath });
const banks = sandbox.window.CURATED_POETRY_BANKS || {};

function stripTags(value) {
  return value.replace(/<[^>]*>/g, "").replace(/&amp;/g, "&")
    .replace(/&quot;/g, '"').replace(/&#39;|&apos;/g, "'");
}

function slug(value) {
  return value.trim().toLowerCase().replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

const cards = [...librarySource.matchAll(
  /<article\b[^>]*class=["'][^"']*\bcard\b[^"']*["'][^>]*>([\s\S]*?)<\/article>/gi
)];

assert.equal(cards.length, 30, `Expected 30 poem cards; found ${cards.length}`);

const failures = [];
let questionCount = 0;

for (const card of cards) {
  const titleMatch = card[1].match(/<h2\b[^>]*>([\s\S]*?)<\/h2>/i);
  assert.ok(titleMatch, "Every poem card must have an h2 title");
  const title = stripTags(titleMatch[1]).trim();
  const key = slug(title);
  const questions = banks[key];

  if (!Array.isArray(questions)) {
    failures.push(`${title}: missing dedicated bank (${key})`);
    continue;
  }

  if (questions.length !== 50) {
    failures.push(`${title}: expected 50 questions; found ${questions.length}`);
  }

  const seenPrompts = new Set();
  questions.forEach((question, index) => {
    const label = `${title} Q${index + 1}`;
    if (!question || typeof question !== "object") {
      failures.push(`${label}: question is not an object`);
      return;
    }

    for (const field of ["prompt", "correct", "explain"]) {
      if (typeof question[field] !== "string" || !question[field].trim()) {
        failures.push(`${label}: missing or empty ${field}`);
      }
    }

    if (!Array.isArray(question.options) || question.options.length !== 4) {
      failures.push(`${label}: expected exactly four options`);
    } else {
      if (question.options.some(option => typeof option !== "string" || !option.trim())) {
        failures.push(`${label}: options must be non-empty strings`);
      }
      if (new Set(question.options).size !== 4) {
        failures.push(`${label}: options are not unique`);
      }
      if (!question.options.includes(question.correct)) {
        failures.push(`${label}: correct answer is absent from options`);
      }
    }

    const promptKey = (question.prompt || "").trim().toLowerCase();
    if (promptKey && seenPrompts.has(promptKey)) {
      failures.push(`${label}: duplicate question prompt`);
    }
    if (promptKey) seenPrompts.add(promptKey);
    questionCount += 1;
  });
}

assert.deepEqual(failures, [], failures.join("\n"));

console.log("Poetry question-bank regression audit passed.");
console.log(`Poem cards checked: ${cards.length}`);
console.log(`Dedicated banks checked: ${cards.length}`);
console.log(`Questions checked: ${questionCount}`);
console.log("Per question: prompt, answer, four unique options, correct-option membership, and explanation.");
console.log("Note: academic fact-checking and interpretation review remain a separate editorial task.");
