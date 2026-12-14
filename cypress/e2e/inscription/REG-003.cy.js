// REG-003 — Soumission vide : les quatre messages de champ attendus, sans appel réseau.
import { skipIfMissing } from '../../support/app';

it('REG-003 - Formulaire vide : quatre messages de champ', function () {
  skipIfMissing(this, 'APP_URL');
  cy.visit('/inscription');
  cy.findByRole('button', { name: 'Créer mon compte' }).click();
  cy.contains('Saisissez votre prénom.').should('be.visible');
  cy.contains('Saisissez votre nom.').should('be.visible');
  cy.contains('Le numéro doit compter 10 chiffres.').should('be.visible');
  cy.contains('Le mot de passe ne respecte pas les règles.').should('be.visible');
  cy.location('pathname').should('eq', '/inscription');
});
