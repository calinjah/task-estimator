// Run with: node --test
const { test } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");

// estimator.js is a classic browser script; load its globals into a sandbox.
const context = vm.createContext({});
vm.runInContext(fs.readFileSync(path.join(__dirname, "..", "estimator.js"), "utf8"), context);
const { quartersToSp, quartersToDays, formatDays, totals, parseStoredTasks } = context;

test("1 quarter-day is 1 SP", () => {
  assert.equal(quartersToSp(1), 1);
  assert.equal(quartersToDays(1), 0.25);
});

test("a full day is 4 SP", () => {
  assert.equal(quartersToSp(4), 4);
  assert.equal(quartersToDays(4), 1);
});

test("no cap on estimate size", () => {
  assert.equal(quartersToSp(40), 40);
  assert.equal(quartersToDays(40), 10);
});

test("formats days as fractions", () => {
  assert.equal(formatDays(1), "1/4");
  assert.equal(formatDays(2), "1/2");
  assert.equal(formatDays(3), "3/4");
  assert.equal(formatDays(4), "1");
  assert.equal(formatDays(5), "1 1/4");
  assert.equal(formatDays(10), "2 1/2");
});

test("totals show days and SP side by side", () => {
  const result = totals([
    { name: "A", quarters: 1 },
    { name: "B", quarters: 3 },
    { name: "C", quarters: 6 },
  ]);
  assert.equal(result.sp, 10);
  assert.equal(result.days, 2.5);
});

test("empty list totals zero", () => {
  const result = totals([]);
  assert.equal(result.sp, 0);
  assert.equal(result.days, 0);
});

test("rejects zero, negative and fractional estimates", () => {
  for (const bad of [0, -1, 1.5, NaN]) {
    assert.throws(() => quartersToSp(bad));
  }
});

test("parses valid stored tasks", () => {
  const tasks = parseStoredTasks('[{"name":"A","quarters":2}]');
  assert.equal(tasks.length, 1);
  assert.equal(tasks[0].name, "A");
  assert.equal(tasks[0].quarters, 2);
});

test("rejects malformed stored tasks", () => {
  assert.throws(() => parseStoredTasks('{"name":"A"}'));
  assert.throws(() => parseStoredTasks('[{"name":"","quarters":2}]'));
  assert.throws(() => parseStoredTasks('[{"name":"A","quarters":0}]'));
});
