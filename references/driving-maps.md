# Driving Google Maps lists

Every skill here uses this page. Checked against the live site on 2026-12-30 (desktop Chrome, English).

Google has no public API for saved lists. `scripts/gml.js` works the visible page in the user's own signed-in browser: the same clicks a person would make, nothing hidden.

## Start

1. You need a browser tool that can navigate and run JavaScript in the user's signed-in Chrome (for example Claude in Chrome). A signed-out browser cannot see lists. If it asks for sign-in, the user signs in.
2. Open a **new** tab at `https://www.google.com/maps/@0,0,3z/data=!4m2!10m1!1e1?hl=en`. `hl=en` matters: the helper reads English labels.
3. Wait about 5 seconds, then run the whole of `${CLAUDE_PLUGIN_ROOT}/scripts/gml.js` in the page. It returns `gml ready`. A full page load clears it, so run it again after navigating.
4. Close the tab when done.

## Calls

| Call | Does |
|---|---|
| `await gml.index()` | All lists: name, visibility, count |
| `await gml.open(name, count)` | Opens a list and reads it. Give `count` when names repeat |
| `await gml.back()` | Back to the index |
| `await gml.read()` / `gml.readFull()` | Places and notes. `readFull` adds permanent place id and coordinates, about 2 s a place. A place it could not confirm has `unconfirmed: true` |
| `await gml.create(name)` | New private list (from the index), left open |
| `await gml.rename(name)`, `gml.describe(text)` | List name (40 characters at most), description |
| `await gml.suggest(query)`, `gml.addChoice(n)` | Search for a place, then add suggestion `n` |
| `await gml.note(place, text)` | Sets a place's note |
| `await gml.copyTo(place, list, count)` | Saves that exact place in another list |
| `await gml.remove(place)` | Takes a place out of the open list |
| `gml.show(value)` | Puts a value on the page as text between `GML-BEGIN` and `GML-END`, for a page-text tool. Reload afterwards |

A call that matches no list or place, or more than one, throws and does nothing. There is deliberately no delete-list call.

## Facts worth knowing

- **`addChoice` can report `count unchanged` when the place was added** (seen twice, 2026-12-31). Run `read()` before trying again, or you risk acting on a wrong count.
- **Names repeat.** Two lists can share a name. Tell them apart by count, or by the `id` in `read()`.
- **Counts move** after each change, so a `count` from before the change no longer matches.
- **Notes stay behind.** A copied place arrives with no note.
- **A copied place is not moved.** It stays in the first list until you remove it.
- **Shared lists** can have other readers and editors. Changing or deleting one affects them.
- `readFull()` takes time on long lists. Keep one browser call under about 40 seconds: a few lists at a time, results kept on `window`.
- Browser tools often cut returned strings near 1,000 characters and may block output holding URLs. Return short summaries, and use `gml.show()` for the full data.
- Places with no `fid` are dropped pins: only coordinates identify them.
- `open()` can fail once with "list did not open" and work on the next try. Go `back()` and retry once before reporting it.

## Deleting a list (visible clicks only)

1. Open the list with `gml.open`, take a screenshot, find **More options** (three dots by the title), choose **Delete list**.
2. Maps shows its own box: "Are you sure you want to delete NAME?" Take a screenshot and check the name. Two lists can share it, so check the places behind the box too.
3. Click **Delete** only if the user approved this exact list. Otherwise **Cancel**.
4. Go back and run `gml.index()` to confirm it has gone.

## When it breaks

Google changes this page without notice. If `index()` returns nothing: check sign-in, `hl=en`, and a screenshot. If one call fails twice, do that step by visible clicks and tell the user which call needs fixing. Do not try private Google endpoints.
