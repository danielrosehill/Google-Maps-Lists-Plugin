# Google-Maps-Lists-Plugin

Release tier: small

- All page logic lives in `scripts/gml.js`. When Google changes the page, fix it there and update the checked date in `references/driving-maps.md` and README.
- Test only on scratch lists you create (prefix `zz-`), and delete them afterwards.
- `gml.js` has no delete-list call on purpose. Keep it that way.
- Never commit a real backup, list name or list id.
- Skill descriptions: 140 characters at most.
