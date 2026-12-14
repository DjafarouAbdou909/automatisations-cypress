// AUTH-001 — Connexion de l'abonné seedé : accueil, prénom, historique et solde API.
import { DISPLAY_CURRENCY, balancePattern, skipIfMissing } from '../../support/app';

it('AUTH-001 - Connexion abonné : accueil, prénom, historique et solde', function () {
  skipIfMissing(this, 'APP_URL', 'APP_USER', 'APP_PASSWORD');
  // Solde et prénom attendus, lus côté API pour ne rien coder en dur.
  cy.credentials().then(({ phone, password }) => cy.apiLogin(phone, password)).then(({ access }) => {
    cy.api('GET', '/api/v1/users/me', { token: access }).as('profile');
    cy.apiWallet(access).as('wallet');
  });

  // Connexion par l'écran de connexion avec le compte seedé.
  cy.uiLoginWithEnv('customer');
  cy.location('pathname').should('eq', '/');

  // Accueil : salutation et prénom de l'abonné sur la même ligne.
  cy.get('@profile').then((profile) => {
    cy.contains('Bonjour,').contains(new RegExp(`^${profile.first_name}$`)).should('be.visible');
  });

  // Accès à l'historique par la navigation principale.
  cy.findByRole('navigation', { name: 'Navigation principale' })
    .findByRole('link', { name: 'Historique' })
    .should('be.visible')
    .and('have.attr', 'href', '/historique');

  // Le solde affiché correspond au solde renvoyé par l'API, avec sa devise.
  cy.get('@wallet').then((wallet) => {
    const currency = DISPLAY_CURRENCY[wallet.currency];
    cy.findByRole('region', { name: 'Solde disponible' }).within(() => {
      cy.contains(balancePattern(wallet.balance, currency)).should('be.visible');
      cy.contains(new RegExp(`^${currency}$`)).should('be.visible');
    });
  });
});
