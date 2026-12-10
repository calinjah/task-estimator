// Pure estimation logic. 1 Story Point = 1 quarter-day.
// Loaded as a classic script so index.html also works when opened from disk.

const QUARTERS_PER_DAY = 4;

function assertQuarters(quarters) {
  if (!Number.isInteger(quarters) || quarters < 1) {
    throw new Error(`Estimate must be a whole number of quarter-days (1 or more), got: ${quarters}`);
  }
}

function quartersToSp(quarters) {
  assertQuarters(quarters);
  return quarters;
}

function quartersToDays(quarters) {
  assertQuarters(quarters);
  return quarters / QUARTERS_PER_DAY;
}

// "3/4", "1", "1 1/4", "2 1/2"
function formatDays(quarters) {
  assertQuarters(quarters);
  const whole = Math.floor(quarters / QUARTERS_PER_DAY);
  const rest = quarters % QUARTERS_PER_DAY;
  const fraction = { 0: "", 1: "1/4", 2: "1/2", 3: "3/4" }[rest];
  if (whole === 0) return fraction;
  return fraction ? `${whole} ${fraction}` : `${whole}`;
}

function totals(tasks) {
  const quarters = tasks.reduce((sum, task) => {
    assertQuarters(task.quarters);
    return sum + task.quarters;
  }, 0);
  return { sp: quarters, days: quarters / QUARTERS_PER_DAY };
}

// Validates tasks read from storage; throws on anything malformed.
function parseStoredTasks(json) {
  const data = JSON.parse(json);
  if (!Array.isArray(data)) throw new Error("Stored tasks must be an array");
  return data.map((task, i) => {
    if (typeof task.name !== "string" || task.name.trim() === "") {
      throw new Error(`Stored task ${i} has no name`);
    }
    assertQuarters(task.quarters);
    return { name: task.name, quarters: task.quarters };
  });
}
