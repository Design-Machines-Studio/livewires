import assert from 'node:assert/strict';
import test from 'node:test';

test('relative-time instances share a clock and expired elements react to local patches', async (t) => {
  let now = Date.parse('2026-10-17T12:00:00Z');
  const timers = new Map();
  const observers = new Map();
  let nextTimer = 0;
  let Component;
  const sevenDays = 7 * 86_400_000;

  function timeNode(dateTime) {
    const classes = new Set();
    const fallback = {
      hidden: false, textContent: 'Exact server date',
      contains(target) { return target === this; },
      classList: { add: name => classes.add(name), remove: name => classes.delete(name) },
    };
    const output = { hidden: true, before(separator) { separator.nextSibling = this; } };
    return {
      dateTime, output, fallback, classes,
      querySelector(selector) { return selector === '[data-relative-time-fallback]' ? fallback : output; },
      removeAttribute(name) { delete this[name]; },
    };
  }

  class Element {
    constructor(dateTime, attributes = {}) {
      this.time = timeNode(dateTime);
      this.attributes = attributes;
      this.isConnected = true;
    }
    closest() { return null; }
    querySelector() { return this.time; }
    getAttribute(name) { return this.attributes[name] ?? null; }
    hasAttribute(name) { return this.getAttribute(name) !== null; }
  }

  t.mock.method(Date, 'now', () => now);
  t.mock.method(globalThis, 'setTimeout', (callback, delay) => {
    timers.set(++nextTimer, { callback, delay });
    return nextTimer;
  });
  t.mock.method(globalThis, 'clearTimeout', (id) => timers.delete(id));
  const globals = {
    HTMLElement: Element,
    document: {
      documentElement: { lang: 'en' },
      createTextNode: () => ({ remove() { this.nextSibling = null; } }),
    },
    MutationObserver: class {
      constructor(callback) { this.callback = callback; }
      observe(target, options) { this.target = target; observers.set(target, { options, notify: this.callback }); }
      disconnect() { observers.delete(this.target); }
    },
    customElements: { get: () => Component, define: (_, constructor) => { Component = constructor; } },
  };
  const prior = Object.getOwnPropertyDescriptors(globalThis);
  Object.assign(globalThis, globals);
  t.after(() => {
    for (const key of Object.keys(globals)) {
      if (prior[key]) Object.defineProperty(globalThis, key, prior[key]);
      else delete globalThis[key];
    }
  });
  await import('../src/js/components/relative-time.js');

  const ordinary = new Component('2026-10-17T11:59:45Z');
  const bounded = new Component(new Date(now - sevenDays + 500).toISOString(), {
    'max-age': String(sevenDays), 'calendar-labels': '', 'no-title': '',
  });
  ordinary.connectedCallback();
  bounded.connectedCallback();
  assert.equal(timers.size, 1);
  assert.equal(ordinary.time.output.textContent, '15 seconds ago');
  assert.equal(ordinary.time.title, 'Exact server date');
  assert.equal(bounded.time.output.textContent, 'Saturday');
  assert.equal(bounded.time.title, undefined);
  assert.equal(bounded.time.fallback.hidden, false);
  assert.ok(bounded.time.classes.has('visually-hidden'));

  ordinary.isConnected = false;
  ordinary.disconnectedCallback();
  assert.equal(timers.size, 1);
  assert.equal(ordinary.time.output.hidden, true);
  assert.equal(observers.has(ordinary), false);

  const [id, { callback, delay }] = timers.entries().next().value;
  assert.equal(delay, 1_000);
  now += delay;
  timers.delete(id);
  callback();
  assert.equal(timers.size, 0);
  assert.equal(bounded.time.output.hidden, true);
  assert.equal(bounded.time.classes.has('visually-hidden'), false);
  assert.deepEqual([...observers.keys()], [bounded], 'only the expired element remains observed');

  const expired = new Component(new Date(now - sevenDays).toISOString(), { 'max-age': String(sevenDays) });
  expired.connectedCallback();
  assert.equal(timers.size, 0, 'already expired instances never start the clock');

  const { notify, options } = observers.get(bounded);
  assert.deepEqual(options.attributeFilter, ['datetime']);
  bounded.time.dateTime = new Date(now - 60_000).toISOString();
  notify([{ type: 'attributes', target: bounded.time }]);
  assert.equal(bounded.time.output.textContent, '1 minute ago');
  assert.equal(bounded.time.output.hidden, false);
  assert.equal(timers.size, 1);

  bounded.time = timeNode(new Date(now - sevenDays).toISOString());
  notify([{ type: 'childList', target: bounded }]);
  assert.equal(bounded.time.output.hidden, true);
  assert.equal(timers.size, 0);
  bounded.time = timeNode(new Date(now).toISOString());
  notify([{ type: 'childList', target: bounded }]);
  assert.equal(bounded.time.output.textContent, 'Just now');
  assert.equal(timers.size, 1);

  bounded.attributes['data-relative-time-today'] = '2026-10-16';
  bounded.attributeChangedCallback();
  assert.equal(bounded.time.output.hidden, true);
  bounded.attributes['data-relative-time-today'] = '2026-10-17';
  bounded.attributeChangedCallback();
  assert.equal(bounded.time.output.hidden, false);

  for (const element of [bounded, expired]) {
    element.isConnected = false;
    element.disconnectedCallback();
  }
  assert.equal(observers.size, 0);
  assert.equal(timers.size, 0);
});
