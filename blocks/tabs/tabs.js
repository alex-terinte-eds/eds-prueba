/*
 * Tabs – corporate block (WAI-ARIA tabs pattern, automatic activation)
 * Content model (one row per tab):
 * | Tabs          |                          |
 * | Tab label     | Panel content (rich text)|
 *
 * Layout view (Experience Workspace): authored elements are MOVED, never copied,
 * so labels and panels stay editable. Tabs are div[role=tab] because a <button>
 * cannot contain the authored <p>.
 */
export default function decorate(block) {
  const id = `tabs-${Math.random().toString(36).slice(2, 8)}`;

  const tablist = document.createElement('div');
  tablist.className = 'tabs-list';
  tablist.setAttribute('role', 'tablist');
  const heading = block.closest('.section')?.querySelector('h2[id], h3[id]');
  if (heading) tablist.setAttribute('aria-labelledby', heading.id);

  const tabs = [];
  const panels = [];

  [...block.children].forEach((row, i) => {
    const [labelCell, panelCell] = row.children;
    if (!labelCell || !labelCell.textContent.trim()) return;

    const tab = document.createElement('div');
    tab.className = 'tabs-tab';
    tab.id = `${id}-tab-${i}`;
    tab.setAttribute('role', 'tab');
    tab.setAttribute('aria-controls', `${id}-panel-${i}`);
    tab.append(...labelCell.childNodes);

    const panel = document.createElement('div');
    panel.className = 'tabs-panel';
    panel.id = `${id}-panel-${i}`;
    panel.setAttribute('role', 'tabpanel');
    panel.setAttribute('aria-labelledby', tab.id);
    panel.tabIndex = 0;
    if (panelCell) panel.append(...panelCell.childNodes);

    tabs.push(tab);
    panels.push(panel);
  });

  const select = (index, focus = false) => {
    tabs.forEach((t, i) => {
      const active = i === index;
      t.setAttribute('aria-selected', active);
      t.tabIndex = active ? 0 : -1;
      panels[i].hidden = !active;
    });
    if (focus) tabs[index].focus();
  };

  tabs.forEach((tab, i) => {
    tab.addEventListener('click', () => select(i));
    tab.addEventListener('keydown', (e) => {
      const keys = {
        ArrowRight: (i + 1) % tabs.length,
        ArrowLeft: (i - 1 + tabs.length) % tabs.length,
        Home: 0,
        End: tabs.length - 1,
        Enter: i,
        ' ': i,
      };
      if (e.key in keys) {
        e.preventDefault();
        select(keys[e.key], true);
      }
    });
  });

  tablist.append(...tabs);
  block.replaceChildren(tablist, ...panels);
  if (tabs.length) select(0);
}
