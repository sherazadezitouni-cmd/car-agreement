// Registre des décors et accessoires créés pour TES vidéos : un fichier par sujet dans src/sets/<sujet>.tsx,
// branché ici (voir docs/DECORS.md). Il est vide au départ.
import type React from 'react';
import type { SetDef } from './index';
import { ISLANDE_PROPS, ISLANDE_SETS } from './islande';
import { CANADA_PROPS, CANADA_SETS } from './canada';
import { ECOSSE_PROPS, ECOSSE_SETS } from './ecosse';
import { MEXIQUE_PROPS, MEXIQUE_SETS } from './mexique';
import { MALAISIE_PROPS, MALAISIE_SETS } from './malaisie';
import { JAPON_PROPS, JAPON_SETS } from './japon';
import { IRLANDE_PROPS, IRLANDE_SETS } from './irlande';

/** Un accessoire de sujet : `spec` = l'accessoire décrit dans episode.json (type, color, size…), `t` = le temps du plan en secondes. */
export type BatchProp = (a: { spec: Record<string, unknown>; t: number; c?: string }) => React.ReactElement | null;

export const BATCH_SETS: Record<string, SetDef> = { ...ISLANDE_SETS, ...CANADA_SETS, ...ECOSSE_SETS, ...MEXIQUE_SETS, ...MALAISIE_SETS, ...JAPON_SETS, ...IRLANDE_SETS };

export const BATCH_PROPS: Record<string, BatchProp> = { ...ISLANDE_PROPS, ...CANADA_PROPS, ...ECOSSE_PROPS, ...MEXIQUE_PROPS, ...MALAISIE_PROPS, ...JAPON_PROPS, ...IRLANDE_PROPS };
