export const SPEED_SET_SIZE = 6;
export const SPEED_LIMIT_MS = 35_000;
export const SPEED_HAND_LIMIT_MS = 6_000;

export function startSpeedRun(startedAt) {
  return { startedAt, handStartedAt: startedAt, index: 0, errors: 0, entries: [], result: null };
}

export function speedHandDeadline(run) {
  return Math.min(run.startedAt + SPEED_LIMIT_MS, run.handStartedAt + SPEED_HAND_LIMIT_MS);
}

function finishHand(run, at, entry, correct) {
  const index = run.index + 1;
  const errors = run.errors + Number(!correct);
  const entries = [...run.entries, { ...entry, player: index, atMs: at - run.startedAt }];
  return {
    ...run, index, errors, entries, handStartedAt: at,
    result: index === SPEED_SET_SIZE
      ? { ms: at - run.startedAt, errors, passed: errors === 0 && at - run.startedAt <= SPEED_LIMIT_MS }
      : null,
  };
}

// Advance at the actual deadline, rather than when a delayed browser timer runs.
// A suspended tab therefore cannot extend either a hand or the whole set.
export function expireSpeedHands(run, now, timeoutEntry) {
  while (!run.result && now >= speedHandDeadline(run)) {
    run = finishHand(run, speedHandDeadline(run), {
      ...timeoutEntry(run.index), status: "timeout", outcome: null,
    }, false);
  }
  return run;
}

export function answerSpeedHand(run, now, entry, correct, timeoutEntry) {
  if (run.result) return { run, accepted: false };
  const expired = expireSpeedHands(run, now, timeoutEntry);
  if (expired !== run) return { run: expired, accepted: false };
  return { run: finishHand(run, now, entry, correct), accepted: true };
}
