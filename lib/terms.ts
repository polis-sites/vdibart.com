// A post's own licence, in plain words. The terms are in the post's signed
// file, so this only says what is written there: a term the post doesn't state
// isn't mentioned. The signed file is what counts; the terms page explains it.

type License = Record<string, string>;

const WORDS: Record<string, Record<string, string>> = {
  search: { y: 'Search engines can list it.', n: 'Please keep it out of search engines.' },
  'train-ai': { y: 'AI can be trained on it.', n: 'Please don’t train AI on it.' },
  'ai-input': { y: 'AI can use it in its answers.', n: 'AI can’t sum it up in place of a visit.' },
  attribution: { required: 'If you use it, credit me.' },
};

// Allowing search allows the models search itself runs on (AIPREF's own
// definition), so a "no" to training has to say so.
const EXCEPT_SEARCH = 'Please don’t train AI on it, except the models a search engine needs to list it and link back.';

export function plainTerms(license: License | null): string {
  if (!license) return '';
  return Object.keys(WORDS)
    .map((k) => (k === 'train-ai' && license[k] === 'n' && license.search === 'y' ? EXCEPT_SEARCH : WORDS[k][license[k]]))
    .filter(Boolean)
    .join(' ');
}
