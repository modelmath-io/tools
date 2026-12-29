# Looking after this repository

- In the repository's settings, turn on **Private vulnerability reporting**, which `SECURITY.md` relies on.
- After each change, check that the tests pass on the Actions tab. They run on Mac, Windows and Linux.

People can install it from GitHub straight away. To offer the shorter `npm install -g modelmath`, create a free npm account, run `npm publish`, and change the install line in `README.md`.

## Keeping it up to date

Every Monday, a check fails if any service was last checked over 30 days ago. For services, update the site's `public/free-data.js` first, then run:

```sh
node scripts/sync-data.js ../modelmath/public/free-data.js
npm test
```

For coding models, open the sources in `data/coding-models.js`, correct the scores and prices, update `checked`, then run `npm run docs`.

GitHub turns scheduled checks off after 60 days without activity in a public repository.
