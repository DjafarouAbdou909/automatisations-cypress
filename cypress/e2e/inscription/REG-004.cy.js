// REG-004 — Mot de passe uniquement numérique : refusé par les règles de sécurité.
import { randomLocalPhone, skipIfMissing } from '../../support/app';

it('REG-004 - Mot de passe numérique refusé', function () {
  skipIfMissing(this, 'APP_URL');
  // 8 chiffres seulement : longueur suffisante, mais « pas uniquement des chiffres » non respecté.
  const numericPassword = randomLocalPhone().slice(0, 8);
  cy.visit('/inscription');
  cy.get('input[name="first_name"]').type('Qa');
  cy.get('input[name="last_name"]').type('Numerique');
  cy.get('input[name="phone"]').type(randomLocalPhone());
  cy.get('input[name="password"]').type(numericPassword, { log: false });
  cy.findByRole('button', { name: 'Créer mon compte' }).click();
  cy.contains('Le mot de passe ne respecte pas les règles.').should('be.visible');
  cy.location('pathname').should('eq', '/inscription');
});
