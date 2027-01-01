---
name: back-up-lists
description: Back up or export Google Maps saved lists to a JSON file, with notes, place ids and coordinates. Run before any clean-up.
---

# Back up lists

1. Follow **Start** in `${CLAUDE_PLUGIN_ROOT}/references/driving-maps.md`.
2. `window._i = await gml.index()`. Decide which lists: the ones named, or all.
3. In small batches (under about 40 seconds a call), for each list: `gml.open(name, count)`, `gml.readFull()`, push to `window._b`, `gml.back()`. On an error push `{name, count, error}` and carry on.
4. `gml.show({exported: "<YYYY-MM-DD>", index: _i, lists: _b})`, then read the page text with a large limit. Save the JSON between the markers to `backups/<YYYY-MM-DD>-<scope>.json` in the data folder (see `setup`). Add `-2` rather than overwrite.
5. Check it: `python3 "${CLAUDE_PLUGIN_ROOT}/scripts/report.py" <file>`. `not backed up`, `incomplete`, `wrong location` and `unconfirmed location` should be empty. If a location is listed, read that list again. Tell the user about anything there.

A list can be rebuilt from its backup with `add-places`, using name and coordinates to pick the right match.

## Data storage

Writes one JSON file in `backups/` in the data folder. Private: never commit it to a public repository.
