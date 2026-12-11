import { createSharedScheduler, relativeTimeState } from './relative-time-state.js';

const scheduler = createSharedScheduler((instance) => instance.refresh());

class LWRelativeTime extends HTMLElement {
  static observedAttributes = [
    'lang', 'time-zone', 'max-age', 'calendar-labels', 'no-title',
    'data-relative-time-day', 'data-relative-time-today',
  ];

  connectedCallback() {
    if (this._observer) return;
    this._observer = new MutationObserver((records) => {
      const changed = this._bind();
      if (changed || records.some(({ type, target }) =>
        (type === 'attributes' && target === this._time) || this._fallback?.contains(target))) {
        this.refresh();
      }
    });
    this._observer.observe(this, {
      attributes: true, attributeFilter: ['datetime'], childList: true, characterData: true, subtree: true,
    });
    this._bind();
    this.refresh();
  }

  attributeChangedCallback() {
    if (this._observer) this.refresh();
  }

  _bind() {
    const time = this.querySelector('time[datetime]');
    const fallback = time?.querySelector('[data-relative-time-fallback]');
    const output = time?.querySelector('[data-relative-time-output]');
    if (time === this._time && fallback === this._fallback && output === this._output) return false;
    this._restoreFallback();
    this._time = time;
    this._fallback = fallback;
    this._output = output;
    return true;
  }

  disconnectedCallback() {
    this._observer?.disconnect();
    this._observer = null;
    this._release?.();
    this._release = null;
    this._restoreFallback();
  }

  refresh() {
    if (!this.isConnected) return;
    if (!this._time || !this._fallback || !this._output) {
      this._release?.();
      this._release = null;
      return;
    }
    const { label, expired } = relativeTimeState(this._time.dateTime, {
      locale: this.closest('[lang]')?.getAttribute('lang') || document.documentElement.lang || undefined,
      timeZone: this.getAttribute('time-zone') || undefined,
      maxAge: Number(this.getAttribute('max-age')),
      calendarLabels: this.hasAttribute('calendar-labels'),
      serverDay: this.getAttribute('data-relative-time-day'),
      serverToday: this.getAttribute('data-relative-time-today'),
    });

    if (expired) {
      this._release?.();
      this._release = null;
    } else {
      this._release ||= scheduler.add(this, { immediate: false });
    }

    if (!label) {
      this._restoreFallback();
      return;
    }

    if (this._output.textContent !== label) this._output.textContent = label;
    this._output.hidden = false;
    this._separator ||= document.createTextNode(' ');
    if (this._separator.nextSibling !== this._output) this._output.before(this._separator);
    this._fallback.hidden = false;
    this._fallback.classList.add('visually-hidden');
    if (this.hasAttribute('no-title')) this._time.removeAttribute('title');
    else this._time.title = this._fallback.textContent.trim();
  }

  _restoreFallback() {
    if (!this._fallback || !this._output) return;
    this._fallback.hidden = false;
    this._fallback.classList.remove('visually-hidden');
    this._output.hidden = true;
    this._separator?.remove();
    this._time?.removeAttribute('title');
  }
}

if (!customElements.get('lw-relative-time')) {
  customElements.define('lw-relative-time', LWRelativeTime);
}
