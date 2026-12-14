// HOME-004 — Compte sans opération (compte de démonstration) : état vide de l'accueil.
import { setting, skipIfMissing } from '../../support/app';

it('HOME-004 - Compte sans opération : état vide', function () {
  // Les comptes de démonstration partagent le mot de passe abonné de l'environnement.
  skipIfMissing(this, 'APP_URL', 'APP_EMPTY_USER', 'APP_PASSWORD');
  cy.secret('APP_PASSWORD').then((password) => cy.uiLogin(setting('APP_EMPTY_USER'), password));
  cy.location('pathname').should('eq', '/');
  cy.contains(/^Aucune opération pour l'instant$/).should('be.visible');
});
