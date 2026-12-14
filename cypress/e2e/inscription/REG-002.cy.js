// REG-002 — Numéro déjà inscrit (compte créé par API) : message métier et lien de connexion.
import { newPassword, skipIfMissing } from '../../support/app';

it('REG-002 - Numéro déjà inscrit : message et lien connexion', function () {
  skipIfMissing(this, 'APP_URL');
  // Le numéro existe déjà : compte préparé par l'API.
  cy.apiRegister({ firstName: 'Qa', lastName: 'Existant' }).then((existing) => {
    cy.visit('/inscription');
    cy.get('input[name="first_name"]').type('Nouveau');
    cy.get('input[name="last_name"]').type('Compte');
    cy.get('input[name="phone"]').type(existing.phone);
    cy.get('input[name="password"]').type(newPassword(), { log: false });
    cy.findByRole('button', { name: 'Créer mon compte' }).click();
  });
  cy.contains('Ce numéro de téléphone est déjà inscrit.').should('be.visible');
  cy.findAllByRole('link', { name: 'Se connecter' })
    .first()
    .should('be.visible')
    .and('have.attr', 'href', '/connexion');
  cy.location('pathname').should('eq', '/inscription');
});
