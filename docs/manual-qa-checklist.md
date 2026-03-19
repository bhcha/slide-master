# Manual QA Checklist

## Master

- Open `#/master` and confirm the preview renders without layout overflow.
- Switch layouts and confirm the preview updates for all built-in layouts.
- Edit frame values and verify the changes stay scoped to the selected layout after `Save`.
- Use `Apply to All` and verify layout overrides clear while the global style updates.
- Trigger a failed save scenario if possible and confirm the UI shows `Save failed`.
- Open Export and verify `All Layouts`, `Current`, and `Variables` each produce distinct output.

## Deck

- Open `#/deck` and add a slide with no layout selected.
- Confirm the editor and export panel both show validation warnings.
- Select a layout and verify the warning clears when the slide becomes valid.
- Duplicate a slide and verify layout and slot content are preserved.
- Move slides up and down and verify order and selection remain correct.
- Delete the selected slide and verify selection moves to a neighbor or clears if none remain.
- Save the deck and confirm the success state appears and dirty warning clears.

## Export

- Export deck JSON and confirm invalid slot keys are not included.
- Export deck Guide and confirm validation notes appear when issues exist.
- Export master CSS and confirm the summary line reflects the current mode.
- Copy and Download actions should work in both Master and Deck export panels.
