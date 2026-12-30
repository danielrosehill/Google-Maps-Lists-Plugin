---
name: merge-lists
description: Merge Google Maps lists: copy places and notes into one list, skip duplicates, check, then offer to delete the old list.
---

# Merge lists

## Inputs

The list to keep and the lists to fold into it. If it is not clear which to keep, suggest the larger or better named one.

## Steps

1. Run `back-up-lists` for every list involved. Stop if any of them did not back up fully.
2. Show the plan and get a yes: places to copy, places already there, and places that look out of place (bare addresses, dropped pins, an unrelated business). Leave the last group out unless the user wants them.
3. For each place to copy, with the old list open: `await gml.copyTo(place, target, count)`. It uses the exact place, so there is no search to get wrong. The target's count goes up by one each time; leave `count` out when the target's name is unique.
   Dropped pins may have no Save button. Report those.
4. Open the target. Every copied place must be there: compare by name, or by place id with `gml.readFull()`.
5. Notes do not come across. Write each one with `gml.note`. If the target already has a different note for that place, keep both.
6. Only when step 4 is complete, offer to delete the old list, following **Deleting a list** in the reference. The merge approval does not cover the deletion unless the user said so.

Report: copied, already there, left out, notes rewritten, lists deleted.
