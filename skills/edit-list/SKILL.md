---
name: edit-list
description: Create, rename or describe a Google Maps list, edit a place's note, or remove a place from a list.
---

# Edit a list

1. Follow **Start** in `${CLAUDE_PLUGIN_ROOT}/references/driving-maps.md`, then open the list with `gml.open`.
2. Use the matching call: `gml.create`, `gml.rename`, `gml.describe`, `gml.note`, `gml.remove`.
   - Names are limited to 40 characters. If the new name is already taken, ask: Maps allows it, but it is confusing.
   - `rename` needs no place open beside the list. If it says one is, go `back()` and `open()` the list again.
   - Before replacing a note, show the old one.
   - Before `remove`, name the place and the list. If the user already named both, go ahead.
3. Read the list again and report what is there now.

Hiding a list on the map and sharing it are in **More options** by the title: use visible clicks. Sharing makes places visible to others, so confirm it first.
