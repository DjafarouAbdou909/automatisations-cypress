// REG-005 — Numéro à 9 chiffres à l'inscription : erreur de champ numéro.
import { newPassword, randomLocalPhone, skipIfMissing } from '../../support/app';

it('REG-005 - Numéro à 9 chiffres : erreur de champ', function () {
  skipIfMissing(this, 'APP_URL');
  const nineDigits = randomLocalPhone().slice(0, 9);
  cy.visit('/inscription');
  cy.get('input[name="first_name"]').type('Qa');
  cy.get('input[name="last_name"]').type('Court');
  cy.get('input[name="phone"]').type(nineDigits);
  cy.get('input[name="password"]').type(newPassword(), { log: false });
  cy.findByRole('button', { name: 'Créer mon compte' }).click();
  cy.contains('Le numéro doit compter 10 chiffres.').should('be.visible');
  cy.location('pathname').should('eq', '/inscription');
});
