# Password screen (saved, not in use)

Everything that used to lock CLARIS and the Commercial Loan Portal. Nothing in this folder is part of the website.

To bring it back:

1. Move each file here to the same place in the project (`middleware.js` goes in the main folder, the rest under `src/` and `public/`).
2. Paste `new-visit-script.html` into `src/layouts/Base.astro`, right after the `theme-color` line.
3. The old password still works. To choose a new one, replace the fingerprint in `HASHES` in `middleware.js` with the SHA-256 of the new password. Never write the password itself here.
