export interface Badge {
  id: string;
  name: string;
  use: string;
  width: number;
  height: number;
}

export const BADGE_ALT = 'Post-quantum ready';

/** SVGs live in public/badges/ as `<id>.svg` and `<id>-dark.svg` (see scripts/make-badges.py). */
export const badges: Badge[] = [
  { id: 'pq-ready-strip', name: 'Strip', use: 'Footers, status bars and READMEs.', width: 264, height: 32 },
  { id: 'pq-ready-seal', name: 'Seal', use: 'Security and trust pages, next to other seals.', width: 128, height: 128 },
  { id: 'pq-ready-card', name: 'Card', use: 'Docs and about pages, where there is room for the full statement.', width: 276, height: 80 },
];

export const badgeSrc = (b: Badge, dark = false) => `/badges/${b.id}${dark ? '-dark' : ''}.svg`;

export const embedHtml = (b: Badge) =>
  `<a href="https://pq.info/badges/">
  <img src="https://pq.info/badges/${b.id}.svg"
       alt="${BADGE_ALT}" width="${b.width}" height="${b.height}" />
</a>`;

export const embedMarkdown = (b: Badge) =>
  `[![${BADGE_ALT}](https://pq.info/badges/${b.id}.svg)](https://pq.info/badges/)`;
