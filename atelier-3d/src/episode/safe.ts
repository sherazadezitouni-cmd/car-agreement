// Safe zones for vertical Shorts / TikTok (1080×1920): the app's tabs and search cover the top ~12 % of the frame,
// the caption, handle and music line the bottom ~25 %, the like/comment column the right edge. Burned-in text stays
// between them, each kind in its own band so nothing overlaps: premise banner, then stamps / titles / stats, then
// the captions (lower third, see Captions).
export const isPortrait = (W: number, H: number) => H > W;

export const SAFE = {
  bannerTop: 0.13, // top of the premise banner
  belowBanner: 0.255, // stamps, titles, corner labels, news bar
  statTop: 0.27, // big stat callouts
  captionsTop: 0.62, // captions band (Captions default 0.66) — keep other text out of 0.62–0.76
  captionsBottom: 0.76,
};
