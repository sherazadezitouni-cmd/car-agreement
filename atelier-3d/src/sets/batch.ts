// Registre des décors et accessoires créés pour TES vidéos : un fichier par sujet dans src/sets/<sujet>.tsx,
// branché ici (voir docs/DECORS.md). Il est vide au départ.
import type React from 'react';
import type { SetDef } from './index';

/** Un accessoire de sujet : `spec` = l'accessoire décrit dans episode.json (type, color, size…), `t` = le temps du plan en secondes. */
export type BatchProp = (a: { spec: Record<string, unknown>; t: number; c?: string }) => React.ReactElement | null;

export const BATCH_SETS: Record<string, SetDef> = {};

export const BATCH_PROPS: Record<string, BatchProp> = {};
