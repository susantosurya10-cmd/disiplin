import test from 'node:test';
import assert from 'node:assert/strict';
import {
  authenticateUser,
  computeActivityStats,
  computeAverageRate,
  computeBestStreak,
  computeCurrentStreak,
  computeDailyCompletion,
  computeDailySeries,
  computePerfectDayStreak,
  createActivity,
  createInitialState,
  deleteActivity,
  parseImportedState,
  toggleCompletion,
  updateActivity,
  updateWorkspace,
  validateActivityInput,
  validateCredentials,
} from './habitLogic';
import { addDays, getPastDateKeys } from './dateUtils';

test('validateCredentials and authenticateUser accept surya/sukses and testing/testing', () => {
  assert.equal(validateCredentials('surya', 'sukses'), true);
  assert.equal(validateCredentials(' Surya ', 'sukses'), true);
  assert.equal(validateCredentials('SURYA', 'sukses'), true);
  assert.equal(validateCredentials('testing', 'testing'), true);
  assert.equal(validateCredentials(' Testing ', 'testing'), true);
  assert.equal(validateCredentials('TESTING', 'testing'), true);
  assert.deepEqual(authenticateUser('testing', 'testing'), {
    username: 'testing',
    displayName: 'Testing',
    initial: 'T',
  });
  assert.deepEqual(authenticateUser('surya', 'sukses'), {
    username: 'surya',
    displayName: 'Surya',
    initial: 'S',
  });
  assert.equal(authenticateUser('testing', 'salah'), null);
  assert.equal(validateCredentials('surya', 'Sukses'), false);
  assert.equal(validateCredentials('surya', 'testing'), false);
  assert.equal(validateCredentials('testing', 'sukses'), false);
  assert.equal(validateCredentials('user', 'sukses'), false);
  assert.equal(validateCredentials('', ''), false);
});

test('validateActivityInput catches empty title and empty goal', () => {
  assert.ok(
    validateActivityInput({ title: '', goal: 'Sehat', category: 'Kesehatan', target: '30m' })
  );
  assert.ok(
    validateActivityInput({ title: 'Lari', goal: '   ', category: 'Kesehatan', target: '30m' })
  );
  assert.equal(
    validateActivityInput({ title: 'Lari', goal: 'Sehat', category: 'Kesehatan', target: '30m' }),
    null
  );
});

test('CRUD operations add, update, toggle, and delete activities cleanly', () => {
  const today = '2026-12-31';
  let state = createInitialState(today);
  const initialCount = state.activities.length;

  state = createActivity(
    state,
    {
      title: 'Latihan Bahasa Inggris',
      goal: 'Lancar presentasi internasional',
      category: 'Belajar',
      target: '20 menit',
    },
    today
  );
  assert.equal(state.activities.length, initialCount + 1);
  const created = state.activities[0];
  assert.equal(created.title, 'Latihan Bahasa Inggris');
  assert.equal(created.goal, 'Lancar presentasi internasional');

  state = toggleCompletion(state, today, created.id);
  assert.ok(state.completions[today].includes(created.id));

  state = updateActivity(state, created.id, {
    title: 'Speaking Bahasa Inggris',
    goal: 'Percaya diri berdiskusi',
    category: 'Belajar',
    target: '30 menit',
  });
  assert.equal(state.activities[0].title, 'Speaking Bahasa Inggris');
  assert.equal(state.activities[0].goal, 'Percaya diri berdiskusi');

  state = deleteActivity(state, created.id);
  assert.equal(state.activities.length, initialCount);
  assert.equal((state.completions[today] ?? []).includes(created.id), false);
});

test('updateWorkspace changes title and main goal while keeping other fields', () => {
  let state = createInitialState('2026-12-31');
  state = updateWorkspace(state, { title: 'Fokus 2027' });
  assert.equal(state.workspace.title, 'Fokus 2027');
  assert.ok(state.workspace.mainGoal.length > 0);
});

test('streak and daily completion math work accurately', () => {
  const today = '2026-12-31';
  const y1 = addDays(today, -1);
  const y2 = addDays(today, -2);
  const y4 = addDays(today, -4);

  const completions: Record<string, string[]> = {
    [today]: ['a'],
    [y1]: ['a'],
    [y2]: ['a'],
    [y4]: ['a'],
  };

  assert.equal(computeCurrentStreak(completions, 'a', today), 3);
  assert.equal(computeBestStreak(completions, 'a', today, 10), 3);

  // If today is not checked yet, streak should still count consecutive days ending yesterday
  const completionsNoToday: Record<string, string[]> = {
    [y1]: ['a'],
    [y2]: ['a'],
  };
  assert.equal(computeCurrentStreak(completionsNoToday, 'a', today), 2);

  const state = {
    workspace: { title: 'Test', mainGoal: 'Goal', targetPeriod: '30 Hari' },
    activities: [
      { id: 'a', title: 'A', goal: 'G', category: 'Kesehatan' as const, target: '1x', createdAt: y4 },
      { id: 'b', title: 'B', goal: 'G', category: 'Belajar' as const, target: '1x', createdAt: y4 },
    ],
    completions: {
      [today]: ['a', 'b'],
      [y1]: ['a', 'b'],
      [y2]: ['a'],
    },
  };

  assert.equal(computeDailyCompletion(state, today).percentage, 100);
  assert.equal(computeDailyCompletion(state, y2).percentage, 50);
  assert.equal(computePerfectDayStreak(state, today), 2);

  const series = computeDailySeries(state, today, 3);
  assert.equal(series.length, 3);
  assert.equal(computeAverageRate(series), 83);

  const stats = computeActivityStats(state, 'a', today);
  assert.equal(stats.completedLast7, 3);
  assert.equal(stats.completedLast30, 3);
  assert.equal(stats.rateLast30, 10);
});

test('getPastDateKeys returns chronological sequence ending on endDateKey', () => {
  const keys = getPastDateKeys('2026-01-03', 3);
  assert.deepEqual(keys, ['2026-01-01', '2026-01-02', '2026-01-03']);
});

test('parseImportedState validates JSON and rejects malformed payloads', () => {
  assert.equal(parseImportedState('not json'), null);
  assert.equal(parseImportedState('{"foo": 123}'), null);

  const state = createInitialState('2026-12-31');
  const roundTrip = parseImportedState(JSON.stringify(state));
  assert.ok(roundTrip);
  assert.equal(roundTrip.activities.length, state.activities.length);
  assert.equal(roundTrip.workspace.title, state.workspace.title);
});
