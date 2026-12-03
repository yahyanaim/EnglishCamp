/**
 * Wide tables scroll sideways inside their wrapper. Keyboard users must be able to reach that scroll,
 * so a wrapper that actually overflows becomes a focusable, labelled region; it reverts when it fits.
 */
const WRAPPERS = ':is(.overflow-x-auto, .camp-grammar-table-scroll):has(> table)';

function labelFor(wrapper: HTMLElement) {
  const caption = wrapper.querySelector('caption')?.textContent?.trim();
  if (caption) return caption;
  let node: Element | null = wrapper;
  for (let i = 0; node && i < 4; i++, node = node.parentElement) {
    const heading = node.querySelector(':scope > :is(h2,h3,h4)') || node.previousElementSibling?.matches('h2,h3,h4') && node.previousElementSibling;
    if (heading && heading.textContent?.trim()) return heading.textContent.trim().slice(0, 80);
  }
  return 'Table';
}

export function syncTableScrollers(root: ParentNode) {
  for (const wrapper of Array.from(root.querySelectorAll<HTMLElement>(WRAPPERS))) {
    const overflows = wrapper.scrollWidth > wrapper.clientWidth + 1;
    if (overflows && !wrapper.hasAttribute('tabindex')) {
      wrapper.tabIndex = 0;
      wrapper.setAttribute('role', 'region');
      wrapper.setAttribute('aria-label', labelFor(wrapper) + ' (scrolls sideways)');
      wrapper.dataset.campScroller = '';
    } else if (!overflows && wrapper.dataset.campScroller !== undefined) {
      wrapper.removeAttribute('tabindex');
      wrapper.removeAttribute('role');
      wrapper.removeAttribute('aria-label');
      delete wrapper.dataset.campScroller;
    }
  }
}

/** Keeps wrappers in sync as pages change and the window resizes. Returns a cleanup function. */
export function watchTableScrollers(root: HTMLElement) {
  let frame = 0;
  const schedule = () => { if (!frame) frame = requestAnimationFrame(() => { frame = 0; syncTableScrollers(root); }); };
  const observer = new MutationObserver(schedule);
  observer.observe(root, { childList: true, subtree: true });
  window.addEventListener('resize', schedule);
  schedule();
  return () => { observer.disconnect(); window.removeEventListener('resize', schedule); if (frame) cancelAnimationFrame(frame); };
}
