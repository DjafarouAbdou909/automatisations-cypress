// HOME-001 — Accueil de l'abonné seedé : solde affiché identique au solde API, en FCFA.
import { DISPLAY_CURRENCY, balancePattern, skipIfMissing } from '../../support/app';

it('HOME-001 - Solde affiché conforme à l’API', function () {
  skipIfMissing(this, 'APP_URL', 'APP_USER', 'APP_PASSWORD');
  cy.credentials().then(({ phone, password }) => cy.apiLogin(phone, password))
    .then(({ access }) => cy.apiWallet(access))
    .as('wallet');

  cy.uiLoginWithEnv('customer');
  cy.location('pathname').should('eq', '/');

  // Devise attendue du simulateur et montant exact renvoyé par l'API.
  cy.get('@wallet').then((wallet) => {
    expect(wallet.currency).to.eq('XOF');
    const currency = DISPLAY_CURRENCY[wallet.currency];
    cy.findByRole('region', { name: 'Solde disponible' }).within(() => {
      cy.contains(balancePattern(wallet.balance, currency)).should('be.visible');
      cy.contains(new RegExp(`^${currency}$`)).should('be.visible');
    });
  });
});
