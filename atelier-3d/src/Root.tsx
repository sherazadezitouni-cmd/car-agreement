import React from 'react';
import { Composition } from 'remotion';
import { CharacterLab } from './Lab';
import { CardLab, SetLab } from './RegistryLab';
import { calculateEpisodeMetadata, Episode } from './episode/Episode';
import { Thumbnail } from './Thumbnail';
import { calculateCoverMetadata, Cover } from './episode/Cover';
import { AuditView, calcAudit, calcSelfTest, SelfTestView } from './episode/QA';

export const Root: React.FC = () => (
  <>
    <Composition id="CharacterLab" component={CharacterLab} width={1920} height={1080} fps={30} durationInFrames={90} defaultProps={{ view: 'full' as const, pose: 'stand', face: 'smile' }} />
    <Composition id="SetLab" component={SetLab} width={1920} height={1080} fps={30} durationInFrames={90} defaultProps={{ set: 'suburb' }} />
    <Composition id="CardLab" component={CardLab} width={1920} height={1080} fps={30} durationInFrames={150} defaultProps={{ card: 'stat' }} />
    <Composition id="Episode" component={Episode} width={1920} height={1080} fps={30} durationInFrames={300} defaultProps={{ slug: 'demo-micro-ondes' }} calculateMetadata={calculateEpisodeMetadata} />
    <Composition id="Cover" component={Cover} width={1080} height={1920} fps={30} durationInFrames={1} defaultProps={{ slug: 'demo-micro-ondes', shot: { kind: 'card', card: 'black' }, lines: [] }} calculateMetadata={calculateCoverMetadata} />
    <Composition id="Thumbnail" component={Thumbnail} width={1280} height={720} fps={30} durationInFrames={1} defaultProps={{}} />
    <Composition id="Audit" component={AuditView} width={320} height={180} fps={30} durationInFrames={1} defaultProps={{ slug: 'demo-micro-ondes' }} calculateMetadata={calcAudit} />
    <Composition id="SelfTest" component={SelfTestView} width={320} height={180} fps={30} durationInFrames={1} defaultProps={{}} calculateMetadata={calcSelfTest} />
  </>
);
