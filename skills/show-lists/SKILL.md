---
name: show-lists
description: Show my Google Maps saved lists, or what is in one: names, counts, places, notes. Use on "what's in my X list".
---

# Show lists

Read-only.

1. Follow **Start** in `${CLAUDE_PLUGIN_ROOT}/references/driving-maps.md`.
2. All lists: `await gml.index()`. One list: `await gml.open(name, count)`.
3. Two lists with the same name: show both with their counts and ask which.
4. Compare the number of places read with `count`. If they differ, say how many are missing.
5. Answer with a short table. For all lists, group obvious families (trips, food, suppliers) and point out repeated names and empty lists.

To act on it: `add-places`, `edit-list`, `merge-lists`, `clean-up-lists`.
