// PROF-003 — Déconnexion depuis le profil, puis /profil protégé renvoie vers /connexion.
import { skipIfMissing } from '../../support/app';

it('PROF-003 - Déconnexion depuis le profil et protection de la route', function () {
  skipIfMissing(this, 'APP_URL');
  cy.apiRegister({ firstName: 'Qa', lastName: 'Logout' }).then((user) => {
    cy.uiLogin(user.phone, user.password);
  });
  cy.visit('/profil');
  cy.findByRole('heading', { name: 'Profil' }).should('be.visible');

  cy.findByRole('button', { name: 'Se déconnecter' }).click();
  cy.location('pathname').should('eq', '/connexion');

  // La session est fermée : la route protégée redirige de nouveau vers la connexion.
  cy.visit('/profil');
  cy.location('pathname').should('eq', '/connexion');
});
