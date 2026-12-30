# Google Maps Lists

Skills that let an AI agent manage your Google Maps saved lists: see them all, back them up, add places in bulk, merge, rename and clean up.

Google has no public API for saved lists, so this works through your own signed-in Chrome, using the same controls you would click. It never asks for your password and calls no private Google endpoints.

## Skills

| Skill | Does |
|---|---|
| `setup` | Checks the browser and chooses the backup folder. Run once |
| `show-lists` | All your lists, or what is in one |
| `back-up-lists` | Saves lists to JSON with notes, place ids and coordinates |
| `add-places` | Adds one or many places, and asks when the match is unclear |
| `edit-list` | Create, rename, describe, edit notes, remove a place |
| `merge-lists` | Copies places and notes into one list, then checks |
| `clean-up-lists` | Finds duplicates and leftovers, suggests a plan, deletes only what you approve |

Try: "add these five shops to my Hardware list", "merge Cafes into Coffee", "clean up my old trip lists".

## What you need

- Google Chrome, signed in to Google Maps on a computer.
- An agent that can navigate and run JavaScript in that browser, for example [Claude in Chrome](https://claude.com/chrome).
- Python 3 for the clean-up report.

## Install

```bash
claude plugins marketplace add danielrosehill/Claude-Code-Plugins
claude plugins install google-maps-lists@danielrosehill
```

Or in one step inside Claude Code: `/plugin install google-maps-lists --marketplace danielrosehill/Claude-Code-Plugins`

## Safety

- A call that matches two lists or two places does nothing and says so.
- Merging and clean-up back up first. Deleting is done by visible clicks, one list at a time, after you approve that list.
- Backups stay on your computer in the plugin's data folder. They can reveal where you live, so keep them out of public repositories.

## Status and limits

Tested on 2026-12-30 with desktop Chrome in English, on an account with about 160 lists: reading, backing up, creating, adding, notes, descriptions, renaming, copying between lists, removing and deleting.

- Google can change the page at any time and break this. The page logic is all in [`scripts/gml.js`](scripts/gml.js); how it behaves is in [`references/driving-maps.md`](references/driving-maps.md).
- Maps is opened in English (`hl=en`); your account language is not changed.
- Not tested: lists owned by someone else, sharing options, and lists longer than about 50 places.
- Opening a list failed once in testing and worked on a later try.

Google's [Resolution API](https://developers.google.com/maps/ai/maps-experience-agent-tools/resolution-api) can produce a link that opens up to 20 places as a list. It needs a Google Cloud project, and its documentation does not say it can change an existing list, so it is not used here.

## Licence

MIT. Not affiliated with Google.
