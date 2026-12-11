import test from 'node:test';
import assert from 'node:assert/strict';
import { createSharedScheduler, formatRelativeTime, relativeTimeState } from '../src/js/components/relative-time-state.js';
import { copyText } from '../src/js/components/copy-button-state.js';

const now = Date.parse('2026-03-10T12:00:00Z');

test('relative time includes exact past, present, and future boundaries', () => {
  assert.equal(formatRelativeTime(now - 1_000, { now, locale: 'en', timeZone: 'UTC' }), '1 second ago');
  assert.equal(formatRelativeTime(now, { now, locale: 'en', timeZone: 'UTC' }), 'now');
  assert.equal(formatRelativeTime(now + 1_000, { now, locale: 'en', timeZone: 'UTC' }), 'in 1 second');
  assert.equal(formatRelativeTime(now - 60_000, { now, locale: 'en', timeZone: 'UTC' }), '1 minute ago');
  assert.equal(formatRelativeTime(now + 3_600_000, { now, locale: 'en', timeZone: 'UTC' }), 'in 1 hour');
  assert.equal(
    formatRelativeTime('2026-03-10T07:00:00-05:00', { now, locale: 'en' }),
    'now',
    'an explicit offset preserves the represented instant',
  );
  assert.equal(
    formatRelativeTime(now - 3_600_000, { now, locale: 'fr', timeZone: 'UTC' }),
    new Intl.RelativeTimeFormat('fr', { numeric: 'auto' }).format(-1, 'hour'),
  );
});

test('relative time uses calendar dates in the requested time zone', () => {
  const afterMidnight = Date.parse('2026-03-10T04:30:00Z');
  assert.equal(
    formatRelativeTime('2026-03-10T03:30:00Z', { now: afterMidnight, locale: 'en', timeZone: 'America/New_York' }),
    'yesterday',
  );
  assert.equal(
    formatRelativeTime('2026-03-11T04:30:00Z', { now: afterMidnight, locale: 'en', timeZone: 'America/New_York' }),
    'tomorrow',
  );
  const localLateNight = Date.parse('2026-10-10T23:00:00-07:00');
  assert.equal(
    formatRelativeTime('2026-10-10', { now: localLateNight, locale: 'en', timeZone: 'America/Los_Angeles' }),
    'today',
    'a date-only time value keeps its calendar date instead of becoming UTC midnight',
  );
  assert.equal(
    formatRelativeTime('2026-10-09', { now: localLateNight, locale: 'en', timeZone: 'America/Los_Angeles' }),
    'yesterday',
  );
});

test('invalid timestamps, locale, and time zone retain the absolute fallback', () => {
  assert.equal(formatRelativeTime('not a date', { now, locale: 'en' }), null);
  assert.equal(formatRelativeTime('2026-02-30T12:00:00Z', { now, locale: 'en' }), null);
  assert.equal(formatRelativeTime('2026-02-30t12:00:00Z', { now, locale: 'en' }), null);
  assert.equal(formatRelativeTime('2026-02-30 12:00:00Z', { now, locale: 'en' }), null);
  assert.equal(formatRelativeTime('2026-02-29', { now, locale: 'en' }), null);
  assert.equal(formatRelativeTime('2024-02-29', { now, locale: 'en', timeZone: 'UTC' }), null);
  assert.equal(formatRelativeTime('2026-02-08', { now, locale: 'en', timeZone: 'UTC' }), '30 days ago');
  assert.equal(formatRelativeTime('2026-02-07', { now, locale: 'en', timeZone: 'UTC' }), null);
  assert.equal(formatRelativeTime('2026-03-10T12:00:00Z', { now, locale: 'tlh' }), null);
  assert.equal(formatRelativeTime('2026-03-10T12:00:00Z', { now, locale: 'not a locale' }), null);
  assert.equal(formatRelativeTime('2026-03-10T12:00:00Z', { now, timeZone: 'Mars/Olympus' }), null);
});

test('calendar labels use elapsed time for recent instants and the viewer calendar for older ones', () => {
  const cases = [
    ['Asia/Makassar', '2026-11-16T15:30:00Z', '2026-11-16T17:00:00Z', 'Yesterday'],
    ['America/Vancouver', '2026-11-16T01:19:00Z', '2026-11-16T08:30:00Z', 'Yesterday'],
    ['America/Vancouver', '2026-11-16T01:19:00Z', '2026-11-16T06:30:00Z', '5 hours ago'],
    ['Asia/Makassar', '2026-11-14T18:00:00Z', '2026-11-16T17:00:00Z', 'Sunday'],
    ['America/Vancouver', '2026-11-15T01:19:00Z', '2026-11-17T12:00:00Z', 'Saturday'],
    ['America/Santiago', '2026-09-06T15:00:00Z', '2026-09-07T03:30:00Z', 'Yesterday'],
    ['America/Havana', '2026-03-08T16:00:00Z', '2026-03-09T04:30:00Z', 'Yesterday'],
    ['America/Los_Angeles', '2026-03-08T08:30:00Z', '2026-03-09T07:30:00Z', 'Yesterday'],
    ['America/Los_Angeles', '2026-11-01T07:30:00Z', '2026-11-03T07:00:00Z', 'Yesterday'],
    ['Asia/Makassar', '2026-11-16T15:59:50Z', '2026-11-16T16:00:00Z', 'Just now'],
    ['Asia/Makassar', '2026-11-16T15:59:00Z', '2026-11-16T16:00:00Z', '1 minute ago'],
    ['UTC', '2026-11-16T10:59:59Z', '2026-11-16T12:00:00Z', '1 hour ago'],
    ['Asia/Makassar', '2026-11-16T17:00:00Z', '2026-11-16T16:00:00Z', null],
    ['America/Los_Angeles', '2026-11-15', '2026-11-16T05:00:00Z', 'Today'],
    ['America/Los_Angeles', '2026-11-14', '2026-11-16T05:00:00Z', 'Yesterday'],
    ['America/Los_Angeles', '2026-11-16', '2026-11-16T05:00:00Z', 'Tomorrow'],
    ['America/Los_Angeles', '2026-11-13', '2026-11-16T05:00:00Z', 'Friday'],
  ];
  for (const [timeZone, value, current, expected] of cases) {
    const options = { now: Date.parse(current), locale: 'en', timeZone, calendarLabels: true };
    assert.equal(formatRelativeTime(value, options), expected, `${timeZone}: ${value} at ${current}`);
  }
  assert.equal(formatRelativeTime('2026-03-09', { now, locale: 'fr', calendarLabels: true }), 'Hier');
});

test('server date checks retain the absolute fallback after a calendar mismatch', () => {
  const value = '2026-03-09T12:00:00Z';
  const options = {
    now, locale: 'en', timeZone: 'UTC', calendarLabels: true,
    serverDay: '2026-03-09', serverToday: '2026-03-10',
  };
  assert.equal(formatRelativeTime(value, options), 'Yesterday');
  assert.equal(formatRelativeTime(value, { ...options, serverDay: '2026-03-08' }), null);
  assert.equal(formatRelativeTime(value, { ...options, serverToday: '2026-03-09' }), null);
  assert.equal(formatRelativeTime(value, { ...options, now: Date.parse('2026-03-11T00:00:00Z') }), null);
  assert.equal(formatRelativeTime(value, { ...options, timeZone: 'Mars/Olympus' }), null);
});

test('max age is an inclusive past cutoff independent of calendar-label mode', () => {
  const day = 86_400_000;
  const options = { now, locale: 'en', timeZone: 'UTC', maxAge: 7 * day };
  assert.ok(formatRelativeTime(now - 7 * day + 1, options));
  assert.deepEqual(relativeTimeState(now - 7 * day, options), { expired: true });
  assert.deepEqual(relativeTimeState(now - 7 * day - 1, options), { expired: true });
  assert.equal(formatRelativeTime(now + 7 * day, options), 'in 7 days');
  assert.equal(formatRelativeTime(now - 7 * day, { ...options, maxAge: 0 }), '7 days ago');
  assert.equal(formatRelativeTime(now - 7 * day, { ...options, maxAge: Infinity }), '7 days ago');
  const dateOnlyOptions = { ...options, now: Date.parse('2026-03-11T05:30:00Z'), timeZone: 'America/Los_Angeles' };
  assert.equal(formatRelativeTime('2026-03-04', dateOnlyOptions), '6 days ago');
  assert.deepEqual(relativeTimeState('2026-03-03', dateOnlyOptions), { expired: true });
});

test('instances share one aligned timer and release it after the last removal', () => {
  let nextId = 0;
  const timers = new Map();
  const canceled = [];
  const refreshed = [];
  const scheduler = createSharedScheduler((instance) => refreshed.push(instance), {
    now: () => 12_345,
    setTimeout(callback, delay) {
      const id = ++nextId;
      timers.set(id, {
        delay,
        callback: () => {
          timers.delete(id);
          callback();
        },
      });
      return id;
    },
    clearTimeout(id) {
      canceled.push(id);
      timers.delete(id);
    },
  });
  const first = {};
  const second = {};
  const releaseFirst = scheduler.add(first);
  const firstTimer = [...timers.keys()][0];
  scheduler.add(second);

  assert.equal(timers.size, 1);
  assert.equal(timers.get(firstTimer).delay, 655);
  assert.deepEqual(refreshed, [first, second]);

  timers.get(firstTimer).callback();
  const nextTimer = [...timers.keys()][0];
  releaseFirst();
  assert.equal(timers.size, 1);
  scheduler.remove(second);
  assert.deepEqual(canceled, [nextTimer]);
  assert.equal(timers.size, 0);
  assert.equal(scheduler.size, 0);
});

test('copy reports success only for a resolved clipboard write', async () => {
  const copied = [];
  assert.equal(await copyText('first value', { writeText: async (value) => copied.push(value) }), true);
  assert.deepEqual(copied, ['first value']);
  assert.equal(await copyText('denied', { writeText: async () => { throw new Error('denied'); } }), false);
  assert.equal(await copyText('unavailable', undefined), false);
});
