// HOME-003 — Carte de solde : le numéro de l'abonné est affiché, conforme au profil renvoyé par l'API.
import { skipIfMissing } from '../../support/app';

/** Motif du numéro tel que l'affiche l'application : +225 suivi des chiffres groupés par deux. */
function phonePattern(e164) {
  const local = e164.replace(/^\+225/, '');
  return new RegExp(`\\+225\\s*${local.match(/\d{2}/g).join('\\s*')}`);
}

it('HOME-003 - Numéro de l’abonné affiché sur la carte de solde', function () {
  skipIfMissing(this, 'APP_URL', 'APP_USER', 'APP_PASSWORD');
  cy.credentials().then(({ phone, password }) => cy.apiLogin(phone, password))
    .then(({ access }) => cy.api('GET', '/api/v1/users/me', { token: access }))
    .as('profile');

  cy.uiLoginWithEnv('customer');
  cy.location('pathname').should('eq', '/');

  cy.get('@profile').then((profile) => {
    cy.findByRole('region', { name: 'Solde disponible' })
      .invoke('text')
      .should('match', phonePattern(profile.phone_number));
  });
});
