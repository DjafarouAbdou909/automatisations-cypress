// REG-001 — Inscription nominale par l'UI : accueil connecté, wallet créé et solde 0 FCFA.
import { DISPLAY_CURRENCY, balancePattern, newPassword, randomLocalPhone, skipIfMissing } from '../../support/app';

it('REG-001 - Inscription nominale : accueil et solde à zéro', function () {
  skipIfMissing(this, 'APP_URL');
  const phone = randomLocalPhone();
  const password = newPassword();
  const firstName = 'Awa';
  const lastName = 'Kone';

  // Inscription par l'écran d'inscription, données uniques à cette exécution.
  cy.visit('/inscription');
  cy.get('input[name="first_name"]').type(firstName);
  cy.get('input[name="last_name"]').type(lastName);
  cy.get('input[name="phone"]').type(phone);
  cy.get('input[name="password"]').type(password, { log: false });
  cy.findByRole('button', { name: 'Créer mon compte' }).click();

  // Le compte est connecté et redirigé vers l'accueil.
  cy.location('pathname').should('eq', '/');
  cy.contains('Bonjour,').contains(new RegExp(`^${firstName}$`)).should('be.visible');

  // Le wallet existe côté API et son solde est nul ; l'accueil affiche 0 FCFA.
  cy.apiLogin(phone, password)
    .then(({ access }) => cy.apiWallet(access))
    .then((wallet) => {
      expect(Number(wallet.balance)).to.eq(0);
      expect(wallet.currency).to.eq('XOF');
      expect(wallet.status).to.eq('active');
      cy.findByRole('region', { name: 'Solde disponible' })
        .contains(balancePattern(wallet.balance, DISPLAY_CURRENCY[wallet.currency]))
        .should('be.visible');
    });
});
