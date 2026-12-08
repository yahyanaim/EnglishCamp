/**
 * On narrow screens a wide table becomes a list of cards: each row is a card and each cell shows its
 * column name. CSS does the layout; this only copies the header text onto each cell as `data-label`
 * and marks the table with `data-stack` when its structure allows it (one header row, no merged cells,
 * every row as wide as the header). Tables that do not qualify keep scrolling sideways.
 */
type Cell = { textContent: string | null; getAttribute(name: string): string | null; setAttribute(name: string, value: string): void };
type Row = { children: ArrayLike<Cell> };
type TableLike = {
  tHead: { rows: ArrayLike<Row> } | null;
  tBodies: ArrayLike<{ rows: ArrayLike<Row> }>;
  hasAttribute(name: string): boolean; setAttribute(name: string, value: string): void; removeAttribute(name: string): void;
};

const merged = (c: Cell) => Number(c.getAttribute('colspan') || 1) > 1 || Number(c.getAttribute('rowspan') || 1) > 1;

export function labelTable(table: TableLike): boolean {
  if (table.hasAttribute('data-no-stack')) return false;
  const head = table.tHead?.rows;
  if (!head || head.length !== 1) { table.removeAttribute('data-stack'); return false; }
  const headers = Array.from(head[0].children);
  const rows = Array.from(table.tBodies).flatMap(b => Array.from(b.rows));
  if (headers.length < 2 || !rows.length || headers.some(merged) || rows.some(r => r.children.length !== headers.length || Array.from(r.children).some(merged))) {
    table.removeAttribute('data-stack'); return false;
  }
  const labels = headers.map(h => (h.textContent || '').replace(/\s+/g, ' ').trim());
  for (const row of rows) Array.from(row.children).forEach((cell, i) => { if (cell.getAttribute('data-label') !== labels[i]) cell.setAttribute('data-label', labels[i]); });
  if (!table.hasAttribute('data-stack')) table.setAttribute('data-stack', '');
  return true;
}

export function labelTables(root: ParentNode) {
  for (const table of Array.from(root.querySelectorAll('table'))) labelTable(table as unknown as TableLike);
}

/** Keeps labels in step as tables render or change. Returns a cleanup function. */
export function watchTableLabels(root: HTMLElement) {
  let frame = 0;
  const schedule = () => { if (!frame) frame = requestAnimationFrame(() => { frame = 0; labelTables(root); }); };
  const observer = new MutationObserver(schedule);
  observer.observe(root, { childList: true, subtree: true, characterData: true });
  schedule();
  return () => { observer.disconnect(); if (frame) cancelAnimationFrame(frame); };
}
