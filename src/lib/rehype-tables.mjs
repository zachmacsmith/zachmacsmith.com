// Markdown tables: wrap each in a box that scrolls sideways when the table is wider than the text,
// and mark columns that are mostly numbers so they can be right-aligned.

const text = (node) =>
  node.type === 'text' ? node.value : (node.children ?? []).map(text).join('');

const NUMBER = /^[~≈<>$£€]?\s*[-+−]?[\d.,]+\s*(%|x|×|[kKmMbB])?$|^(\d+ of \d+)$|^[—–-]$/;

function rows(table) {
  const out = [];
  for (const section of table.children ?? []) {
    if (section.type !== 'element') continue;
    for (const tr of section.children ?? []) {
      if (tr.type === 'element' && tr.tagName === 'tr') {
        out.push({ head: section.tagName === 'thead', cells: tr.children.filter((c) => c.type === 'element') });
      }
    }
  }
  return out;
}

function markNumeric(table) {
  const all = rows(table);
  const body = all.filter((r) => !r.head);
  if (!body.length) return;
  const width = Math.max(...all.map((r) => r.cells.length));
  for (let col = 1; col < width; col++) {
    const values = body.map((r) => r.cells[col]).filter(Boolean).map((c) => text(c).trim()).filter((v) => v !== '');
    const numeric = values.filter((v) => NUMBER.test(v)).length;
    if (!values.length || numeric < values.length * 0.7) continue;
    for (const r of all) {
      const cell = r.cells[col];
      if (!cell || cell.properties?.align) continue;
      const cls = cell.properties.className ?? [];
      cell.properties.className = [...cls, 'num'];
    }
  }
}

export default function rehypeTables() {
  const visit = (node) => {
    if (!node.children) return;
    node.children = node.children.map((child) => {
      if (child.type === 'element' && child.tagName === 'table') {
        markNumeric(child);
        return { type: 'element', tagName: 'div', properties: { className: ['table-wrap'] }, children: [child] };
      }
      visit(child);
      return child;
    });
  };
  return (tree) => visit(tree);
}
