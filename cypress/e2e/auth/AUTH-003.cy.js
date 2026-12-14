// AUTH-003 — Numéro à 9 chiffres : message de champ sur la longueur attendue.
import { newPassword, randomLocalPhone, skipIfMissing } from '../../support/app';

it('AUTH-003 - Numéro à 9 chiffres refusé', function () {
  skipIfMissing(this, 'APP_URL');
  const nineDigits = randomLocalPhone().slice(0, 9);
  cy.visit('/connexion');
  cy.get('input[name="phone"]').type(nineDigits);
  cy.get('input[name="password"]').type(newPassword(), { log: false });
  cy.findByRole('button', { name: 'Se connecter' }).click();
  cy.contains('Le numéro doit compter 10 chiffres.').should('be.visible');
  cy.location('pathname').should('eq', '/connexion');
});
