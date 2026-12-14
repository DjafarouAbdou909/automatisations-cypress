import '@testing-library/cypress/add-commands';
import './app';

// Ralenti pour suivre l'exécution à l'écran : pause avant chaque action (SLOW_MO, en ms).
// La pause est une promesse et non un cy.wait : une commande ajoutée ici ferait perdre à click
// ou à type l'élément sur lequel ils agissent.
const slowMo = Number(Cypress.expose('SLOW_MO')) || 0;
if (slowMo > 0) {
  for (const name of ['visit', 'reload', 'click', 'type', 'clear', 'trigger']) {
    Cypress.Commands.overwrite(name, (original, ...args) =>
      Cypress.Promise.delay(slowMo).then(() => original(...args)),
    );
  }
}
