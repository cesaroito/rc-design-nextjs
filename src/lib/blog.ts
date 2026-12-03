import type { Locale } from './i18n/routes';

/** Editorial estimate: 200 words/minute, rounded up; excludes image metadata and URLs. */
export function readingMinutes(body: unknown[] = []): number {
  const text = body.map(item => {
    if (!item || typeof item !== 'object') return '';
    const b = item as Record<string, unknown>;
    if (b._type === 'block' && Array.isArray(b.children)) return b.children.map(s => typeof s?.text === 'string' ? s.text : '').join('');
    if (b._type === 'callout') return typeof b.text === 'string' ? b.text : '';
    if (b._type === 'codeBlock') return typeof b.code === 'string' ? b.code : '';
    if (b._type === 'image') return typeof b.caption === 'string' ? b.caption : '';
    return '';
  }).join(' ');
  const words = text.match(/[\p{L}\p{N}]+(?:['’\-][\p{L}\p{N}]+)*/gu)?.length ?? 0;
  return words ? Math.max(1, Math.ceil(words / 200)) : 0;
}
export function readingLabel(minutes: number, locale: Locale) { return locale === 'en' ? `${minutes} min read` : `${minutes} min de leitura`; }
export function blogDate(date: string, locale: Locale) {
  return new Intl.DateTimeFormat(locale === 'en' ? 'en-US' : 'pt-BR', {day:'numeric',month:'long',year:'numeric',timeZone:'America/Sao_Paulo'}).format(new Date(date));
}
