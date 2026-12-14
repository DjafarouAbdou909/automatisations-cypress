// TRX-008 — Contact récent : le destinataire connu est proposé puis complété d'un transfert de 500.
import { skipIfMissing, withText } from '../../support/app';

function pressKeys(...keys) {
  keys.forEach((key) => cy.findByRole('button', { name: key }).click());
}

it('TRX-008 - Contact récent propose le destinataire puis transfert de 500', function () {
  skipIfMissing(this, 'APP_URL', 'APP_OPERATOR_USER', 'APP_OPERATOR_PASSWORD');
  cy.createFundedCustomer({ balance: 20000, firstName: 'Awa' }).as('sender');
  cy.apiRegister({ firstName: 'Koffi', lastName: 'Yao' }).as('recipient');
  // Un premier transfert par API alimente la liste des contacts récents.
  cy.get('@sender').then((sender) => {
    cy.get('@recipient').then((recipient) => cy.apiTransfer(sender.access, recipient.phone, 1000));
    cy.uiLogin(sender.phone, sender.password);
  });

  cy.findByRole('navigation', { name: 'Navigation principale' }).should('be.visible');
  cy.findByRole('link', { name: "Envoyer de l'argent" }).click();
  cy.location('pathname').should('eq', '/envoyer');

  // Le contact récent porte le nom du destinataire du transfert API.
  cy.findByRole('button', { name: /Koffi Yao/ }).should('be.visible').click();

  // L'application préremplit le destinataire à l'étape montant.
  cy.location('pathname').should('eq', '/envoyer/montant');
  cy.contains('Koffi Yao').should('be.visible');
  cy.findByRole('status', { name: 'Montant à envoyer' }).should('be.visible');

  // Compléter le montant : 500 XOF au pavé numérique.
  pressKeys('5', '0', '0');
  cy.findByRole('button', { name: 'Continuer' }).click();
  cy.location('pathname').should('eq', '/envoyer/confirmation');

  // Confirmation au clavier, comme le prévoit le curseur.
  cy.findByRole('button', { name: /Envoyer 500\s*XOF.*à/ }).confirmWithKeyboard();

  cy.findByRole('heading', { name: 'Transfert effectué' }).should('be.visible');
  cy.findByRole('article', { name: 'Reçu du transfert' })
    .should('be.visible')
    .within(() => {
      cy.findByText(/^500\s*XOF$/).should('be.visible');
      cy.findAllByRole('definition').filter(withText(/Koffi Yao/)).should('be.visible');
    });

  // Vérification métier : 20 000 − 1 000 − 500 = 18 500 côté émetteur, 1 000 + 500 côté destinataire.
  cy.get('@sender').then((sender) => {
    cy.apiWallet(sender.access).its('balance').then(Number).should('eq', 18500);
  });
  cy.get('@recipient').then((recipient) => {
    cy.apiWallet(recipient.access).its('balance').then(Number).should('eq', 1500);
  });
});
