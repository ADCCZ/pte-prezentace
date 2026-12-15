// Česká typografie: pevné mezery (U+00A0), aby se na konci řádku neobjevily
// jednopísmenné předložky a spojky, aby se nerozdělilo číslo od jednotky,
// skupiny číslic (187 092), datum (16. 12. 2026) a aby pomlčka nezačínala řádek.
const NB = ' ';

export function typo(text) {
  let t = text;
  // v, k, s, z, o, u, i, a (i velká) – dvakrát kvůli řetězení „a v domě“
  for (let n = 0; n < 2; n++) {
    t = t.replace(/(^|[\s („"'/])([vkszouiaVKSZOUIA])[ \t]+(?=\S)/g, `$1$2${NB}`);
  }
  // předložka na konci textového uzlu, za ní následuje element (např. „s <b>…</b>“)
  t = t.replace(/(^|[\s\u00A0(„])([vkszouiaVKSZOUIA])[ \t]+$/, `$1$2${NB}`);
  // skupiny číslic: 187 092, 10 140
  // (jen dvě skupiny – výčty stavových kódů „400 401 403 404“ zůstanou, jak jsou)
  t = t.replace(/(?<![\d][ \t\u00A0])(?<!\d)(\d{1,3})[ \t\u00A0]+(\d{3})(?![\d])(?![ \t\u00A0]\d)/g, '$1\u00A0$2');
  // datum a pořadová čísla: 16. 12. 2026, 6. 12.
  t = t.replace(/(\b\d{1,2}\.)[ \t]+(?=\d)/g, `$1${NB}`);
  // číslo + jednotka / počítané slovo (4,6 ms, 38 %, 150 Kč, 50 uživatelů, 2 673 timeoutů)
  t = t.replace(/(\d)[ \t]+(?=[%A-Za-zÁ-žµ×~])/g, `$1${NB}`);
  // × a ~ se drží čísla za sebou: 0× 5xx, ~ 150
  t = t.replace(/([×~])[ \t]+(?=\d)/g, `$1${NB}`);
  // pomlčka nezačne řádek
  t = t.replace(/[ \t]+([–→])[ \t]/g, `${NB}$1 `);
  return t;
}

// projde textové uzly elementu (mimo SVG, kód a skripty)
export function typoDom(root) {
  const skip = new Set(['SCRIPT', 'STYLE', 'CODE', 'PRE', 'svg', 'SVG']);
  const walk = (node) => {
    for (const child of node.childNodes) {
      if (child.nodeType === 3) child.nodeValue = typo(child.nodeValue);
      else if (child.nodeType === 1 && !skip.has(child.tagName)) walk(child);
    }
  };
  walk(root);
}
