// Turns Devanagari or Kannada text into sounds, then lines them up with the shloka.
// Sounds Sarvam can't tell apart in our tests (gh/g, bh/b) and spelling-only
// differences (i/ī, u/ū, ś/ṣ, n/ṇ) are treated as equal, so a child is never corrected on them.
const C = {};
'क:k ख:k ग:g घ:g ङ:n च:c छ:c ज:j झ:j ञ:n ट:T ठ:T ड:D ढ:D ण:n त:t थ:t द:d ध:d न:n प:p फ:p ब:b भ:b म:m य:y र:r ल:l ळ:l व:v श:S ष:S स:s ह:h'
  .split(' ').forEach((p) => { const [a, b] = p.split(':'); C[a] = b; });
const V = { 'ा': 'A', 'ि': 'i', 'ी': 'i', 'ु': 'u', 'ू': 'u', 'ृ': 'u', 'ॆ': 'e', 'े': 'e', 'ै': 'e', 'ॊ': 'o', 'ो': 'o', 'ौ': 'o' };
const I = { 'अ': 'a', 'आ': 'A', 'इ': 'i', 'ई': 'i', 'उ': 'u', 'ऊ': 'u', 'ऎ': 'e', 'ए': 'e', 'ऐ': 'e', 'ओ': 'o', 'औ': 'o' };
export const VOWELS = new Set(['a', 'A', 'i', 'u', 'e', 'o']);
export function sounds(text) {
  const s = [...text.normalize('NFC').replaceAll('ॐ', 'ओं')].map((c) => {
    const n = c.codePointAt(0);
    return n >= 0xc80 && n <= 0xcff ? String.fromCodePoint(n - 0x380) : c;
  });
  const out = [];
  for (let i = 0; i < s.length; i++) {
    if (C[s[i]]) {
      out.push(C[s[i]]);
      let j = i + 1;
      if (s[j] === '़') j++;
      if (V[s[j]]) { out.push(V[s[j]]); i = j; } else if (s[j] === '्') i = j; else out.push('a');
    } else if (I[s[i]]) out.push(I[s[i]]);
    else if (s[i] === 'ं' || s[i] === 'ँ') out.push('m');
  }
  return out;
}
