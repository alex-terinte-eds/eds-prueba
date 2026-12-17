/*
 * Accordion – corporate block
 * Content model (one row per item):
 * | Accordion            |                         |
 * | Question / label     | Answer (rich text)      |
 * Variants: "accordion (single)" → only one item open at a time.
 */
export default function decorate(block) {
  const single = block.classList.contains('single');
  const name = `accordion-${Math.random().toString(36).slice(2, 8)}`;

  const items = [...block.children].map((row) => {
    const [labelCell, bodyCell] = row.children;
    if (!labelCell) return null; // defensive: empty row

    const details = document.createElement('details');
    details.className = 'accordion-item';
    // Native exclusive accordion where supported; JS fallback below.
    if (single) details.name = name;

    const summary = document.createElement('summary');
    summary.className = 'accordion-item-label';
    summary.append(...labelCell.childNodes);

    const body = document.createElement('div');
    body.className = 'accordion-item-body';
    if (bodyCell) body.append(...bodyCell.childNodes);

    details.append(summary, body);
    return details;
  }).filter(Boolean);

  if (single) {
    items.forEach((d) => d.addEventListener('toggle', () => {
      if (d.open) items.forEach((o) => { if (o !== d) o.open = false; });
    }));
  }

  block.replaceChildren(...items);
}
