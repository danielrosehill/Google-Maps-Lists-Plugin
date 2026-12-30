---
name: clean-up-lists
description: Clean up old Google Maps lists: find duplicates, empty and one-place lists, suggest merges, delete what the user approves.
---

# Clean up lists

## Steps

1. Run `back-up-lists`: all lists for a full clean-up, or just the family the user named.
2. `python3 "${CLAUDE_PLUGIN_ROOT}/scripts/report.py" <backup>` gives repeated names, empty lists, one-place lists, places in several lists, and bare addresses.
3. Suggest one table: list, places, **keep / merge into X / rename / delete**, reason. Being small or old is not a reason to delete: a one-place list can be the only record of that place. Mark shared lists.
4. The user approves by list. "Tidy these up" approves the plan-making, not the deletions.
5. Merges first (`merge-lists`), then renames (`edit-list`), then deletions one at a time (**Deleting a list** in `${CLAUDE_PLUGIN_ROOT}/references/driving-maps.md`).
   Before each deletion check that the list still has the places it had in the backup. If it changed, the user has been editing: stop and ask.
6. `await gml.index()` again. Report before and after counts, what was deleted, and where the backup is.

## Notes

- Deleting a list cannot be undone in Maps. The backup allows a rebuild by hand, but not the old share link.
- Deleting a shared list takes it from everyone who uses it.
- Never delete the built-in lists (Favorites, Want to go, Starred places, Saved places, Travel plans).
