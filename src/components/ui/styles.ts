// Classes compartilhadas entre a home e as páginas internas.

const focus = "focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-(--accent)";
const button = `inline-flex items-center justify-center gap-2 rounded-xl px-6 py-4 font-semibold transition-colors ${focus}`;
const heading = "font-semibold tracking-tight text-balance text-(--ink)";

export const primaryButton = `${button} bg-[#c62d3a] text-white hover:bg-[#a8212e]`;
export const secondaryButton = `${button} border border-(--ink)/25 text-(--ink) hover:border-(--ink)/50`;
export const textLink = `inline-flex items-center gap-2 rounded font-semibold text-(--accent) underline-offset-4 hover:underline ${focus}`;
export const eyebrow = "font-mono text-sm text-(--story-eyebrow)";
export const displayHeading = `${heading} text-4xl leading-[1.05] md:text-6xl lg:text-5xl xl:text-6xl`;
export const sectionHeading = `${heading} text-3xl leading-tight md:text-4xl`;
export const lead = "text-lg leading-relaxed text-(--ink-80)";
export const card = "rounded-2xl border border-(--line) bg-(--surface)";
export const linkCard = `${card} group block overflow-hidden transition-colors hover:border-(--accent) ${focus}`;

export const filterChip = (selected: boolean) =>
  `inline-flex items-center gap-2 rounded-full border px-4 py-2 text-sm font-medium transition-colors ${focus} ${
    selected
      ? "border-(--accent) bg-(--accent)/15 text-(--ink)"
      : "border-(--ink)/25 bg-(--page-bg)/70 text-(--ink-75) hover:border-(--ink)/50"
  }`;
