// PROF-001 — Profil de l'abonné de référence : identité, wallet, devise et plafonds.
import { displayPhone, skipIfMissing } from '../../support/app';

it("PROF-001 - Profil de l'abonné : identité, wallet, devise et plafonds", function () {
  skipIfMissing(this, 'APP_URL', 'APP_USER', 'APP_PASSWORD');
  cy.credentials().then(({ phone, password }) => cy.apiLogin(phone, password)).then(({ access }) => {
    cy.api('GET', '/api/v1/users/me', { token: access }).as('user');
    cy.apiWallet(access).as('wallet');
  });

  cy.uiLoginWithEnv('customer');
  cy.visit('/profil');
  cy.findByRole('heading', { name: 'Profil' }).should('be.visible');

  // Identité attendue lue depuis l'API : aucune donnée personnelle en dur.
  cy.get('@user').then((user) => {
    cy.findByRole('heading', { name: `${user.first_name} ${user.last_name}` }).should('be.visible');
    cy.findByText(displayPhone(user.phone_number)).should('be.visible');
  });

  // Wallet, devise et plafonds de transfert.
  cy.get('@wallet').then((wallet) => {
    expect(wallet.status).to.eq('active');
    expect(wallet.currency).to.eq('XOF');
  });
  cy.get('dl').within(() => {
    cy.findByText('Wallet').should('be.visible');
    cy.findByText('Actif').should('be.visible');
    cy.findByText('XOF').should('be.visible');
    cy.contains('Plafond par transfert').should('be.visible');
    cy.contains(/1\s*500\s*000\s*XOF/).should('be.visible');
    cy.contains('Plafond journalier').should('be.visible');
    cy.contains(/3\s*000\s*000\s*XOF/).should('be.visible');
  });
});
