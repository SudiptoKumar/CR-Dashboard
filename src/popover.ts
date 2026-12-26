import { byId, escapeHtml } from './dom';
import type { PopoverOption } from './types';

export type PopoverTrigger = HTMLButtonElement & { value: string };

let globalPopoverEl: HTMLElement | null = null;
let activePopoverTrigger: PopoverTrigger | null = null;

export function isPopoverOpen(): boolean {
  return globalPopoverEl?.classList.contains('open') ?? false;
}

export function initPopoverEngine(): void {
  globalPopoverEl = byId<HTMLElement>('globalPopoverMenu');

  document.addEventListener('click', (e: MouseEvent) => {
    if (!globalPopoverEl?.classList.contains('open')) return;
    const target = e.target as Node;
    if (!globalPopoverEl.contains(target) && (!activePopoverTrigger || !activePopoverTrigger.contains(target))) {
      closePopover();
    }
  });

  window.addEventListener('scroll', () => {
    if (globalPopoverEl?.classList.contains('open')) closePopover();
  }, true);

  window.addEventListener('resize', () => {
    if (globalPopoverEl?.classList.contains('open')) closePopover();
  });
}

export function createPopoverTriggerHtml(id: string, initialVal: string, initialLabel: string): string {
  return `
    <button type="button" class="popover-trigger" id="${escapeHtml(id)}" data-value="${escapeHtml(initialVal)}" aria-haspopup="listbox" aria-expanded="false">
      <span class="popover-trigger-text">${escapeHtml(initialLabel)}</span>
      <svg class="popover-trigger-chevron" xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="m6 9 6 6 6-6"/></svg>
    </button>
  `;
}

function openPopover(
  triggerEl: PopoverTrigger,
  options: readonly PopoverOption[],
  isSubject: boolean,
  onSelect: ((value: string) => void) | undefined,
): void {
  if (!globalPopoverEl) return;
  if (activePopoverTrigger === triggerEl && globalPopoverEl.classList.contains('open')) {
    closePopover();
    return;
  }

  closePopover();
  activePopoverTrigger = triggerEl;
  triggerEl.classList.add('active');
  triggerEl.setAttribute('aria-expanded', 'true');
  globalPopoverEl.classList.toggle('manual-subject-popover', isSubject);

  const currentVal = triggerEl.dataset['value'];
  globalPopoverEl.innerHTML = options.map((opt) => `
    <div class="popover-item ${opt.value === currentVal ? 'selected' : ''}" data-value="${escapeHtml(opt.value)}">
      <span class="popover-item-text">${escapeHtml(opt.label)}</span>
      <svg class="popover-checkmark" xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>
    </div>
  `).join('');

  const rect = triggerEl.getBoundingClientRect();
  const popoverWidth = Math.max(rect.width, 220);
  globalPopoverEl.style.width = `${popoverWidth}px`;
  globalPopoverEl.style.left = `${rect.left}px`;

  globalPopoverEl.style.visibility = 'hidden';
  globalPopoverEl.style.display = 'flex';
  const popoverHeight = globalPopoverEl.offsetHeight;
  globalPopoverEl.style.visibility = '';
  globalPopoverEl.style.display = '';

  const spaceBelow = window.innerHeight - rect.bottom;
  if (spaceBelow < popoverHeight + 12 && rect.top > spaceBelow) {
    globalPopoverEl.style.top = 'auto';
    globalPopoverEl.style.bottom = `${window.innerHeight - rect.top + 6}px`;
    globalPopoverEl.style.transformOrigin = 'bottom center';
  } else {
    globalPopoverEl.style.bottom = 'auto';
    globalPopoverEl.style.top = `${rect.bottom + 6}px`;
    globalPopoverEl.style.transformOrigin = 'top center';
  }

  globalPopoverEl.classList.add('open');

  globalPopoverEl.querySelectorAll<HTMLElement>('.popover-item').forEach((itemEl) => {
    itemEl.addEventListener('click', (e: MouseEvent) => {
      e.stopPropagation();
      const selectedValue = itemEl.dataset['value'] ?? '';
      const selectedOpt = options.find((o) => o.value === selectedValue);
      globalPopoverEl?.querySelectorAll('.popover-item').forEach((el) => el.classList.remove('selected'));
      itemEl.classList.add('selected');
      triggerEl.dataset['value'] = selectedValue;
      const textSpan = triggerEl.querySelector('.popover-trigger-text');
      if (textSpan && selectedOpt) textSpan.textContent = selectedOpt.label;
      setTimeout(() => {
        closePopover();
        onSelect?.(selectedValue);
      }, 120);
    });
  });
}

export function closePopover(): void {
  globalPopoverEl?.classList.remove('open');
  if (activePopoverTrigger) {
    activePopoverTrigger.classList.remove('active');
    activePopoverTrigger.setAttribute('aria-expanded', 'false');
    activePopoverTrigger = null;
  }
}

export function setupPopoverTrigger(
  triggerEl: PopoverTrigger | null,
  options: readonly PopoverOption[],
  isSubject: boolean,
  onSelect?: (value: string) => void,
): void {
  if (!triggerEl) return;
  Object.defineProperty(triggerEl, 'value', {
    get(this: PopoverTrigger): string {
      return this.dataset['value'] ?? '';
    },
    set(this: PopoverTrigger, v: string): void {
      this.dataset['value'] = v;
      const opt = options.find((o) => o.value === v);
      const textSpan = this.querySelector('.popover-trigger-text');
      if (textSpan && opt) textSpan.textContent = opt.label;
    },
    configurable: true,
  });
  triggerEl.addEventListener('click', (e: MouseEvent) => {
    e.stopPropagation();
    openPopover(triggerEl, options, isSubject, onSelect);
  });
}
