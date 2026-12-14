// OPS-004 — Un numéro non inscrit ne peut pas recevoir de dépôt.
import { displayPhone, randomLocalPhone, skipIfMissing } from '../../support/app';

it('OPS-004 - Dépôt vers un numéro non inscrit refusé', function () {
  skipIfMissing(this, 'APP_URL', 'APP_OPERATOR_USER', 'APP_OPERATOR_PASSWORD');
  const unknownPhone = randomLocalPhone();

  cy.uiLoginWithEnv('operator');
  cy.visit('/operateur/depots');
  cy.get('input[name="phone"]').type(unknownPhone);

  // La résolution du titulaire renvoie une erreur role=alert.
  cy.findAllByRole('alert')
    .filter(':contains("Aucun wallet n\'est associé au numéro")')
    .should('be.visible')
    .and('contain.text', displayPhone(unknownPhone));

  // Et la confirmation de dépôt reste inaccessible.
  cy.findByRole('button', { name: 'Créditer le wallet' }).click();
  cy.findByRole('button', { name: 'Confirmer le dépôt' }).should('not.exist');
});
