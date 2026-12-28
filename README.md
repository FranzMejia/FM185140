# Incident Logs

## Updating the knowledge base

The site reads its categories from `categories.json` and its incident log templates from `logs.json`. Template totals, category cards, navigation, and per-category counts are calculated from those files when the page loads.

### Add or update a template

Add one object to `logs.json` with the category's existing `id` and the template text:

```json
{
  "categoryId": "pos",
  "text": "POS - Example incident update.",
  "tags": ["GNFR Orders"]
}
```

The `categoryId` must match an `id` in `categories.json`. `tags` is optional; use it for the original purpose/device labels shown above a template. Tags are searchable but are not included when copying the template. The total and category counts update automatically; no HTML count edits are needed.

### Add or update a category

Add an object to `categories.json`:

```json
{
  "id": "new-category",
  "name": "New Category",
  "code": "POSNEW",
  "icon": "phone",
  "cardDescription": "Short text for the category card.",
  "description": "Description displayed above the category's log templates."
}
```

Use a unique lowercase `id` containing letters, numbers, and hyphens. `icon` selects a built-in illustration: `phone`, `delivery`, `tools`, `redirect`, `cancel`, `people`, `duplicate`, `resolved`, `rework`, or `refused`. To add a new illustration, add its SVG shapes to `categoryIconShapes` in `script.js`. To add logs to the category, use its `id` as each log's `categoryId` in `logs.json`.

These are static JSON files, not a secured admin form or database. Updates take effect when the changed JSON files are published with the site. Serve the site over HTTP(S) so the browser can fetch the JSON.
