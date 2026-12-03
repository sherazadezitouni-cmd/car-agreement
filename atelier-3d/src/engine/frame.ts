// Output frame size. Long-form episodes are 1920×1080; `format: "short"` episodes are vertical 1080×1920.
// Episode/Audit set it from the episode before rendering, so cameras, overlays and checks share one size.
export const FRAME = { W: 1920, H: 1080, style: 'ink' as 'ink' | 'clay' };
export const frameOf = (ep?: { format?: string }) => (ep?.format === 'short' ? { W: 1080, H: 1920 } : { W: 1920, H: 1080 });
export function setFrame(ep?: { format?: string; style?: string }) {
  Object.assign(FRAME, frameOf(ep), { style: ep?.style === 'clay' ? 'clay' : 'ink' });
}
