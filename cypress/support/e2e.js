import '@testing-library/cypress/add-commands';
import './app';

// Ralenti pour suivre l'exécution à l'écran : pause avant chaque action (SLOW_MO, en ms).
const slowMo = Number(Cypress.expose('SLOW_MO')) || 0;
if (slowMo > 0) {
  for (const name of ['visit', 'reload', 'click', 'type', 'clear', 'trigger']) {
    Cypress.Commands.overwrite(name, (original, ...args) =>
      cy.wait(slowMo, { log: false }).then(() => original(...args)),
    );
  }
}
