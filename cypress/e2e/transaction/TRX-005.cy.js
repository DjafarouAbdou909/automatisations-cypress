// TRX-005 — Solde insuffisant : validation côté client, aucune requête d'écriture n'est émise.
import { randomLocalPhone, setting, skipIfMissing } from '../../support/app';

function pressKeys(...keys) {
  keys.forEach((key) => cy.findByRole('button', { name: key }).click());
}
function sentTransfers(token) {
  return cy
    .apiMovements(token)
    .then((movements) => movements.filter((movement) => movement.type === 'transfer_sent').length);
}

it('TRX-005 - Solde insuffisant détecté côté client sans appel', function () {
  skipIfMissing(this, 'APP_URL', 'APP_LOW_BALANCE_USER', 'APP_PASSWORD');
  const user = setting('APP_LOW_BALANCE_USER');
  cy.secret('APP_PASSWORD').as('password');

  // Lecture seule du compte de démonstration à faible solde (jamais muté).
  cy.get('@password').then((password) => cy.apiLogin(user, password)).its('access').as('token');
  cy.get('@token').then((token) => {
    cy.apiWallet(token).then((wallet) => {
      expect(Number(wallet.balance)).to.be.lessThan(20000);
      cy.wrap(Number(wallet.balance)).as('balanceBefore');
    });
    sentTransfers(token).as('transfersBefore');
  });

  // Aucun POST ne doit partir pendant la saisie du montant.
  const posts = [];
  cy.intercept('POST', '**', (request) => {
    posts.push(request.url);
  });

  cy.get('@password').then((password) => cy.uiLogin(user, password));

  // Destinataire quelconque : la validation du solde est purement locale.
  cy.findByRole('navigation', { name: 'Navigation principale' }).should('be.visible');
  cy.findByRole('link', { name: "Envoyer de l'argent" }).click();
  cy.location('pathname').should('eq', '/envoyer');
  cy.get('input[name="phone"]').type(randomLocalPhone());
  cy.findByRole('button', { name: 'Continuer' }).click();
  cy.location('pathname').should('eq', '/envoyer/montant');

  cy.then(() => posts.length).as('postsBeforeAmount');

  // Pavé numérique : 20 000 XOF, au-delà du solde disponible.
  pressKeys('2', '0', '000');

  cy.contains('Le solde disponible ne couvre pas le montant demandé.').should('be.visible');
  cy.findByRole('button', { name: 'Continuer' }).should('be.disabled');
  cy.location('pathname').should('eq', '/envoyer/montant');

  // Validation client : aucune requête ne porte de mutation.
  cy.get('@postsBeforeAmount').then((count) => expect(posts).to.have.length(count));

  // Aucune opération n'a été enregistrée côté serveur.
  cy.get('@token').then((token) => {
    cy.get('@balanceBefore').then((before) => {
      cy.apiWallet(token).its('balance').then(Number).should('eq', before);
    });
    cy.get('@transfersBefore').then((before) => {
      sentTransfers(token).should('eq', before);
    });
  });
});
