const messageItemPreviews = new WeakMap();
const messageItemResizeObserver = new ResizeObserver(entries => {
  for (const { target } of entries) {
    if (!target.isConnected) messageItemResizeObserver.unobserve(target);
    else messageItemPreviews.get(target)();
  }
});

function previewMessageItems(list, label) {
  const preview = document.createElement('div');
  preview.className = 'message-items-preview';
  preview.append(list);
  const items = [...list.children];
  if (items.length <= 1) return preview;

  const toggle = document.createElement('button');
  toggle.type = 'button';
  toggle.className = 'message-items-toggle';
  toggle.hidden = true;
  toggle.setAttribute('aria-expanded', 'false');
  preview.append(toggle);
  let expanded = false;
  let lastWidth = 0;
  let lastHeight = 0;

  function countVisibleItems() {
    const firstRow = items[0].offsetTop;
    const secondRowStart = items.findIndex(item => item.offsetTop > firstRow);
    return secondRowStart === -1 ? items.length : secondRowStart;
  }

  function update(force = false) {
    if (!preview.clientWidth || (!force && preview.clientWidth === lastWidth && preview.clientHeight === lastHeight)) return;
    const toggleHadFocus = document.activeElement === toggle;
    for (const item of items) item.hidden = false;
    toggle.hidden = true;

    if (countVisibleItems() < items.length) {
      toggle.hidden = false;
      toggle.textContent = expanded ? 'Réduire' : `+${items.length}`;
      if (!expanded) {
        const visibleCount = countVisibleItems();
        const hiddenCount = items.length - visibleCount;
        const focusedItemWillHide = items.slice(visibleCount).some(item => item.contains(document.activeElement));
        toggle.textContent = `+${hiddenCount}`;
        toggle.title = `Afficher la suite (${hiddenCount}) · ${label}`;
        toggle.setAttribute('aria-label', toggle.title);
        for (const item of items.slice(visibleCount)) item.hidden = true;
        if (focusedItemWillHide) toggle.focus({ preventScroll: true });
      } else {
        toggle.setAttribute('aria-label', `Réduire · ${label}`);
        toggle.title = `Réduire · ${label}`;
      }
      if (toggleHadFocus) toggle.focus({ preventScroll: true });
    }

    lastWidth = preview.clientWidth;
    lastHeight = preview.clientHeight;
  }

  toggle.addEventListener('click', () => {
    expanded = !expanded;
    toggle.setAttribute('aria-expanded', String(expanded));
    update(true);
    if (!toggle.hidden) toggle.focus({ preventScroll: true });
  });
  messageItemPreviews.set(preview, update);
  messageItemResizeObserver.observe(preview);
  queueMicrotask(update);
  return preview;
}
