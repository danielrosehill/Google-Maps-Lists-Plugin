---
name: add-places
description: Add places to a Google Maps list, one or many, from names, addresses or a file. Creates the list if asked.
---

# Add places

## Inputs

The list, and the places: typed, from a file, or from another tool's results. City or address for each one if known.

## Steps

1. Follow **Start** in `${CLAUDE_PLUGIN_ROOT}/references/driving-maps.md`.
2. Open the list with `gml.open`. If it does not exist, create it with `gml.create` when the user asked for a new list; otherwise ask.
3. Drop places already in the list.
4. For each place, `await gml.suggest("<name> <city>")` and choose:
   - Exactly one suggestion matches both name and city: `await gml.addChoice(n)`.
   - Several branches, a different city, or only a near name: do not add. Keep it for the end.
   Suggestions are not search results: position 0 is often a different business.
5. `addChoice` returns the name Maps saved. If it is not the business you meant, `gml.remove` it straight away.
6. Add notes with `gml.note` if the user gave any.
7. `await gml.read()` and compare with the request. Report added, already there, and unsure. Ask about the unsure ones together, with the choices.

For more than about 20 places, do three first and check them before the rest.

## Notes

If the list is shared, everyone it is shared with sees the additions. Say so before the first one.
