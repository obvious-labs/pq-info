export type Tone = 'urgent' | 'warn' | 'safe' | null;

export const toneClass = (t: Tone) => (t ? 'text-' + t : '');
export const dotClass = (t: Tone) => (t ? 'dot dot-' + t : 'dot dot-neutral');
