// TRX-007 — Transfert vers son propre numéro : refusé dès l'écran destinataire.
import { skipIfMissing } from '../../support/app';

it('TRX-007 - Transfert vers son propre numéro refusé', function () {
  skipIfMissing(this, 'APP_URL', 'APP_OPERATOR_USER', 'APP_OPERATOR_PASSWORD');
  cy.createFundedCustomer({ balance: 20000, firstName: 'Awa' }).as('sender');
  cy.get('@sender').then((sender) => cy.uiLogin(sender.phone, sender.password));

  cy.findByRole('navigation', { name: 'Navigation principale' }).should('be.visible');
  cy.findByRole('link', { name: "Envoyer de l'argent" }).click();
  cy.location('pathname').should('eq', '/envoyer');

  // Le numéro de l'émetteur est saisi comme destinataire.
  cy.get('@sender').then((sender) => cy.get('input[name="phone"]').type(sender.phone));
  cy.findByRole('button', { name: 'Continuer' }).click();

  cy.contains("Le destinataire doit être différent de l'émetteur.").should('be.visible');
  cy.get('input[name="phone"]').should('have.attr', 'aria-invalid', 'true');
  // Aucune étape suivante n'est atteinte.
  cy.location('pathname').should('eq', '/envoyer');
});
