# ADHD Task Tracker — GitHub Pages update

Updated 18 December 2026. This update makes the **energy level filter optional**:
the app now opens showing every task, and filtering is something you switch on
and off rather than a mode you are always inside.

## What to upload

Drop these four files into your repository, replacing the existing ones:

| File | What it is |
|---|---|
| `tracker-empty-light.html` | the app, light edition |
| `tracker-empty-dark.html` | the app, dark edition |
| `sw-tracker-light.js` | service worker for the light edition |
| `sw-tracker-dark.js` | service worker for the dark edition |

**`icon-512.png` has not changed** — leave the one already in the repository.
Both editions share it, and both manifests are embedded inside the HTML, so
there is no separate manifest file to upload.

Keep the file names exactly as they are. Each HTML file registers its own
service worker by name, and each manifest points at its own `start_url`, so a
rename breaks "Add to Home Screen" for people who already installed it.

## Why both service worker files must go up too

The service workers carry a cache name, currently:

```
adhd-tracker-light-2026-12-18
adhd-tracker-dark-2026-12-18
```

Phones that installed the app keep serving whatever they stored until that name
changes. Upload the HTML on its own and some people will keep seeing the old
version; upload both and everyone gets the update on their next open.

## Next time you change the app

Open each service worker and edit one line:

```js
var CACHE = 'adhd-tracker-light-2026-12-18';
                                 ^^^^^^^^^^ change this
```

Any new text works — today's date is easiest to keep track of. Then upload the
changed HTML **and** the changed service worker together.

## How updates and offline behave

- The page is fetched from the network first, so an updated app reaches people
  who already installed it as soon as they open it with a connection.
- The newest version they have loaded is stored, so the app still opens with no
  connection at all.
- The icon is served from storage; it never changes.

## After uploading

GitHub Pages can take a minute or two to publish. To confirm it worked, open
the live page, pull down to refresh, and check that no energy level is
selected when the app opens.
