# Tooltips

An Assembly host enhances supplemental text on hover and keyboard focus after
250 ms. The bubble stays open while the trigger or bubble is hovered, or while
focus stays on the trigger. Escape dismisses it and leaves focus where it is.
The bubble opens below the trigger, centred and clamped inside the viewport.
When it would run off the bottom it opens above if there is room, or uses the
side with more space. The surface does not animate and uses the current scheme
and normal forced-colour adjustment.

Give every interactive trigger its own visible or accessible name. Content
needed to use the control belongs in the page, its accessible description, or
an explicitly activated help control. Keep links and buttons outside the bubble.

For a plain visual label, put `data-tooltip-text` on the trigger. The host
renders the text in the same tooltip surface when needed. Add a keyboard stop
to static content only when it reveals useful text people cannot otherwise see.

```html
<button type="button" aria-label="Search" data-tooltip-text="Search">…</button>
```

For a persistent description or host-updated text, put `data-tooltip-target`
on the trigger and point it at a unique tooltip ID. Use `aria-describedby`
for supplementary text. A control whose tooltip repeats its name can omit it.

```html
<span tabindex="0" aria-label="Save status"
      data-tooltip-target="save-tip" aria-describedby="save-tip">…</span>
<span id="save-tip" class="tooltip tooltip-surface" role="tooltip"
      popover="manual">All changes saved</span>
```

Touching an ordinary trigger runs its normal action. It does not reveal a
tooltip. If the text is useful on touch, give it a dedicated named help button
using the same target and add native `popovertarget` and `popover="auto"`.
Touch, mouse click, Enter and Space toggle explicit help. Touching elsewhere
dismisses it. Without JavaScript, this button still opens the native popover.
Ordinary visual labels fall away without JavaScript. Their triggers keep their
names and any authored accessible descriptions.

```html
<button type="button" aria-label="Allowed files" aria-describedby="files-tip"
        data-tooltip-target="files-tip" popovertarget="files-tip">…</button>
<span id="files-tip" class="tooltip tooltip-surface" role="tooltip"
      popover="auto">PDF or PNG, up to 10 MB.</span>
```

The host runtime belongs to the application. It uses the native top layer and
provides hover/focus timing, pointer continuity, Escape, and viewport placement.
Current interest invokers have narrower browser support and a different touch
gesture, so the contract does not depend on them.

Chart and map readouts share `.tooltip-surface` styling. The plotting engine
owns their data, placement and interaction. Provide the underlying data or a
text alternative independently.
