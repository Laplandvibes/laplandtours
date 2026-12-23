import type { Evasteasetukset } from './shared/evasteet/asetukset';

/** Sivuston laplandtours.online evästeasetukset. Kaikki muu evästelipusta on verkoston yhteistä (src/shared/evasteet). */
export const EVASTEET: Evasteasetukset = {
  avain: 'laplandtours_cookie_consent',
  ryhmat: [{ tunnus: 'analytics' }, { tunnus: 'marketing' }],
  kaytanto: '/cookie-policy',
  domain: 'laplandtours.online',
  palvelut: {
    googleAnalytics: 'G-V00ZG3416R',
    getYourGuide: 'VRMKD7N',
  },
};
