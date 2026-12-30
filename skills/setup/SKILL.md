---
name: setup
description: Set up Google Maps lists: check Chrome is signed in and choose the folder where list backups go. Run once.
---

# Set up

1. Read `${CLAUDE_PLUGIN_ROOT}/references/driving-maps.md` and follow **Start**. Run `await gml.index()` and report how many lists it found. That is the whole browser check.
2. Find the data folder:
   `CLAUDE_PLUGIN_DATA="${CLAUDE_PLUGIN_DATA}" PLUGIN_DATA_OVERRIDE="${user_config.data_dir}" bash "${CLAUDE_PLUGIN_ROOT}/scripts/overlay-paths.sh" dir`
3. If `~/.config/plugin-data.env` does not exist, tell the user the folder and ask once whether they want a different one. Never ask again once it exists.
4. Create `backups/` there.

## Data storage

Backups only, in `backups/` in the data folder. They list places the user saved, which can reveal a home address or habits: never put them in a public repository.
