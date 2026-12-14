const fs = require('fs');
const path = require('path');
const { defineConfig } = require('cypress');

// Valeurs publiques : lues dans les cas par Cypress.expose().
const PUBLIC_NAMES = [
  'APP_URL',
  'APP_USER',
  'APP_EMPTY_USER',
  'APP_LOW_BALANCE_USER',
  'APP_OPERATOR_USER',
  'APP_DAILY_LIMIT_TEST',
  'SLOW_MO',
];
// Secrets : lus seulement par cy.env(), jamais exposés au navigateur.
const SECRET_NAMES = ['APP_PASSWORD', 'APP_OPERATOR_PASSWORD'];

// Charge .env sans dépendance externe ; les variables déjà définies l'emportent.
const envFile = path.join(__dirname, '.env');
if (fs.existsSync(envFile)) {
  for (const line of fs.readFileSync(envFile, 'utf8').split(/\r?\n/)) {
    const match = line.match(/^\s*([A-Za-z0-9_]+)\s*=\s*(.*?)\s*$/);
    if (match && process.env[match[1]] === undefined) {
      process.env[match[1]] = match[2].replace(/^["']|["']$/g, '');
    }
  }
}

module.exports = defineConfig({
  e2e: {
    baseUrl: process.env.APP_URL,
    specPattern: 'cypress/e2e/**/*.cy.js',
    supportFile: 'cypress/support/e2e.js',
    viewportWidth: 1280,
    viewportHeight: 720,
    defaultCommandTimeout: 10_000,
    retries: 0,
    video: true,
    screenshotOnRunFailure: true,
    expose: {
      ...Object.fromEntries(PUBLIC_NAMES.map((name) => [name, process.env[name] ?? ''])),
      // Noms des variables renseignées (sans leur valeur) : permet d'ignorer un cas mal configuré.
      CONFIGURED: [...PUBLIC_NAMES, ...SECRET_NAMES].filter((name) => process.env[name]),
    },
    env: Object.fromEntries(SECRET_NAMES.map((name) => [name, process.env[name] ?? ''])),
    setupNodeEvents(on) {
      // Vidéo conservée seulement pour les spécifications en échec, comme la suite Playwright.
      on('after:spec', (spec, results) => {
        const failed = results?.tests?.some((test) => test.state === 'failed');
        if (results?.video && !failed && fs.existsSync(results.video)) {
          fs.unlinkSync(results.video);
        }
      });
    },
  },
});
