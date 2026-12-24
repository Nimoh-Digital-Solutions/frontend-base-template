---
'@nimoh-digital-solutions/create-nimoh-app': minor
---

`packages/shared` now comes from the mobile template instead of a second copy inside this package. The containers of the web app can read it, and it uses the zod version of the app that imports it.
