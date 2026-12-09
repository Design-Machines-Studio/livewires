# Tooltips

Use a dedicated circled information icon as the trigger. Give the icon button
an accessible name. The tooltip contains short supplemental text. Put essential
instructions in the page and keep actions outside the tooltip.

```html
<button class="tooltip-trigger" type="button" aria-label="Allowed files"
        aria-describedby="files-tip" data-tooltip-target="files-tip"
        popovertarget="files-tip">
  <svg class="icon" aria-hidden="true" viewBox="0 0 24 24" fill="none"
       stroke="currentColor" stroke-width="1.5">
    <circle cx="12" cy="12" r="9"/>
    <path stroke-linecap="round" d="M12 11v5m0-8h.01"/>
  </svg>
</button>
<span id="files-tip" class="tooltip tooltip-surface" role="tooltip"
      popover="auto">PDF or PNG, up to 10 MB.</span>
```

With standard motion, the host waits 250 ms before opening on hover or keyboard focus. The bubble
stays open while hovering the trigger or bubble, or while focus stays on the
trigger. Escape dismisses it and leaves focus in place. The bubble opens below
the trigger, centred and clamped inside the viewport. It opens above if there is
more room there. The compact surface fades in over the instant motion token.
With reduced motion, the info button requires activation and opens without a fade.

Tap, click, Enter and Space toggle the help. Touching elsewhere dismisses it.
The icon keeps its full touch target. Native popover activation also works
without JavaScript. The host runtime uses the browser's top layer and provides
timing, pointer continuity, Escape, and viewport placement.

Chart and map readouts share `.tooltip-surface`. The plotting engine owns their
data, placement and interaction. Provide the underlying data or a text alternative
independently.
