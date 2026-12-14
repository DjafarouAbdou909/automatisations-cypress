// REV-003 — Une référence inconnue mais bien formée est signalée.
import { skipIfMissing } from '../../support/app';

it('REV-003 - Référence inconnue signalée', function () {
  skipIfMissing(this, 'APP_URL', 'APP_OPERATOR_USER', 'APP_OPERATOR_PASSWORD');

  // Même alphabet et même longueur que les références du domaine : TR + 10 caractères.
  const alphabet = '23456789ABCDEFGHJKLMNPQRSTUVWXYZ';
  let suffix = '';
  for (let index = 0; index < 10; index += 1) {
    suffix += alphabet[Math.floor(Math.random() * alphabet.length)];
  }
  const reference = `TR${suffix}`;

  cy.uiLoginWithEnv('operator');
  cy.visit('/operateur/annulations');
  cy.get('input[name="reference"]').type(reference);
  cy.findByRole('button', { name: 'Rechercher' }).click();

  cy.findByRole('alert').should('contain.text', `Aucun transfert ne correspond à la référence ${reference}.`);
});
