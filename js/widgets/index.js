import * as meteo from './meteo.js';
import * as carteggio from './carteggio.js';
import * as colreg from './colreg.js';
import * as sicurezza from './sicurezza.js';
import * as velista from './velista.js';

export const WIDGETS = {
  compass: meteo.compass,
  apparent: meteo.apparentW,
  pressure: meteo.pressure,
  buysballot: meteo.buysballot,
  brezze: meteo.brezze,
  beaufort: meteo.beaufort,
  douglas: meteo.douglas,
  carte: carteggio.carte,
  ortodromia: carteggio.ortodromia,
  fronti: carteggio.fronti,
  ventosuolo: carteggio.ventosuolo,
  barbule: carteggio.barbule,
  gerarchia: colreg.gerarchia,
  regola12: colreg.regola12,
  fanali2d: colreg.fanali2d,
  speciali: colreg.speciali,
  suoni: colreg.suoni,
  iala: colreg.iala,
  vhf: sicurezza.vhf,
  incendi: sicurezza.incendi,
  bandiere: sicurezza.bandiere,
  dotazioni: sicurezza.dotazioni,
  raccomandate: sicurezza.raccomandate,
  vela2d: velista.vela2d,
  andature: velista.andature,
  cime: velista.cime,
  checklist: velista.checklist,
  faq: velista.faq,
};
