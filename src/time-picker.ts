import { byId } from './dom';
import { haptic } from './haptics';
import { correctToUniversityTime, parse24ToParts } from './time';

const FULL_HOURS_LIST: readonly string[] = ['01', '02', '03', '04', '05', '06', '07', '08', '09', '10', '11', '12'];
const UNIVERSITY_HOURS_LIST: readonly string[] = ['09', '10', '11', '12', '02', '03', '04'];
const MINUTES_LIST: readonly string[] = ['00', '10', '20', '30', '40', '50'];
const PERIODS_LIST: readonly string[] = ['AM', 'PM'];
const ITEM_HEIGHT = 44;

export type TimeConfirmHandler = (trigger: HTMLButtonElement, time24: string, time12: string) => void;

export class TimePicker {
  private modal: HTMLElement | null = null;
  private wheelHours: HTMLElement | null = null;
  private wheelMinutes: HTMLElement | null = null;
  private wheelPeriod: HTMLElement | null = null;
  private activeTrigger: HTMLButtonElement | null = null;
  private activeHoursList: readonly string[] = FULL_HOURS_LIST;
  private isUniversityMode = false;
  private lastHourValue: number | null = null;

  constructor(private readonly onConfirm: TimeConfirmHandler) {}

  get isOpen(): boolean {
    return this.modal?.classList.contains('active') ?? false;
  }

  init(): void {
    this.modal = byId<HTMLElement>('timePickerModal');
    this.wheelHours = byId<HTMLElement>('wheelHours');
    this.wheelMinutes = byId<HTMLElement>('wheelMinutes');
    this.wheelPeriod = byId<HTMLElement>('wheelPeriod');

    byId<HTMLButtonElement>('pickerCancelBtn').addEventListener('click', () => { haptic('tick'); this.close(); });
    byId<HTMLButtonElement>('pickerConfirmBtn').addEventListener('click', () => this.confirm());
    this.modal.addEventListener('click', (e: MouseEvent) => {
      if (e.target === this.modal) this.close();
    });

    this.setupWheelEvents(this.wheelHours, () => this.handleHourScroll());
    this.setupWheelEvents(this.wheelMinutes, () => this.updateWheelHighlight(this.wheelMinutes));
    this.setupWheelEvents(this.wheelPeriod, () => this.updateWheelHighlight(this.wheelPeriod));
  }

  open(triggerEl: HTMLButtonElement): void {
    if (!this.modal || !this.wheelHours || !this.wheelMinutes || !this.wheelPeriod) return;
    this.activeTrigger = triggerEl;
    this.isUniversityMode = triggerEl.classList.contains('manual-time-trigger');
    this.activeHoursList = this.isUniversityMode ? UNIVERSITY_HOURS_LIST : FULL_HOURS_LIST;

    this.populateWheel(this.wheelHours, this.activeHoursList);
    this.populateWheel(this.wheelMinutes, MINUTES_LIST);
    this.populateWheel(this.wheelPeriod, PERIODS_LIST);

    let current24 = triggerEl.dataset['time'] ?? (this.isUniversityMode ? '09:00' : '20:00');
    if (this.isUniversityMode) current24 = correctToUniversityTime(current24);
    const parsed = parse24ToParts(current24);

    this.modal.classList.add('active');

    let hIdx = this.activeHoursList.indexOf(String(parsed.hour).padStart(2, '0'));
    if (hIdx < 0) hIdx = 0;
    let mIdx = Math.round(parsed.minute / 10);
    if (mIdx > 5) mIdx = 5;
    let pIdx = PERIODS_LIST.indexOf(parsed.period);
    if (this.isUniversityMode) {
      if ([9, 10, 11].includes(parsed.hour)) pIdx = 0;
      if ([12, 2, 3, 4].includes(parsed.hour)) pIdx = 1;
    }
    this.lastHourValue = parseInt(this.activeHoursList[hIdx] ?? '9', 10);

    this.scrollToIndex(this.wheelHours, hIdx, false);
    this.scrollToIndex(this.wheelMinutes, mIdx, false);
    this.scrollToIndex(this.wheelPeriod, pIdx >= 0 ? pIdx : 0, false);
    this.updateWheelHighlight(this.wheelHours);
    this.updateWheelHighlight(this.wheelMinutes);
    this.updateWheelHighlight(this.wheelPeriod);
  }

  close(): void {
    this.modal?.classList.remove('active');
    this.activeTrigger = null;
  }

  private confirm(): void {
    if (!this.activeTrigger || !this.wheelHours || !this.wheelMinutes || !this.wheelPeriod) return;
    const hIdx = this.getSelectedWheelIndex(this.wheelHours);
    const mIdx = this.getSelectedWheelIndex(this.wheelMinutes);
    const pIdx = this.getSelectedWheelIndex(this.wheelPeriod);

    const hour12 = parseInt(this.activeHoursList[hIdx] ?? '9', 10);
    const minuteStr = MINUTES_LIST[mIdx] ?? '00';
    // University hours have one valid period per hour; never accept 09 PM / 12 AM.
    const period = this.isUniversityMode
      ? ([9, 10, 11].includes(hour12) ? 'AM' : 'PM')
      : (PERIODS_LIST[pIdx] ?? 'AM');

    let hour24 = hour12;
    if (period === 'PM' && hour24 < 12) hour24 += 12;
    if (period === 'AM' && hour24 === 12) hour24 = 0;

    const time24Str = `${String(hour24).padStart(2, '0')}:${minuteStr}`;
    const time12Str = `${String(hour12).padStart(2, '0')}:${minuteStr} ${period}`;
    const trigger = this.activeTrigger;
    trigger.dataset['time'] = time24Str;
    trigger.textContent = time12Str;
    haptic('timeConfirm');
    this.onConfirm(trigger, time24Str, time12Str);
    this.close();
  }

  private populateWheel(columnEl: HTMLElement, items: readonly string[]): void {
    columnEl.innerHTML = '';
    const padTop = document.createElement('div');
    padTop.className = 'picker-wheel-padding';
    columnEl.appendChild(padTop);
    items.forEach((val, idx) => {
      const item = document.createElement('div');
      item.className = 'picker-wheel-item';
      item.dataset['val'] = val;
      item.dataset['index'] = String(idx);
      item.textContent = val;
      item.addEventListener('click', () => this.scrollToIndex(columnEl, idx, true));
      columnEl.appendChild(item);
    });
    const padBot = document.createElement('div');
    padBot.className = 'picker-wheel-padding';
    columnEl.appendChild(padBot);
  }

  private setupWheelEvents(columnEl: HTMLElement, onScrollCb: () => void): void {
    let isScrollingTimer: number | undefined;
    let lastIndex = this.getSelectedWheelIndex(columnEl);
    columnEl.addEventListener('scroll', () => {
      const idx = this.getSelectedWheelIndex(columnEl);
      if (idx !== lastIndex) { lastIndex = idx; haptic('tick'); }
      onScrollCb();
      window.clearTimeout(isScrollingTimer);
      isScrollingTimer = window.setTimeout(onScrollCb, 60);
    });
    columnEl.addEventListener('keydown', (e: KeyboardEvent) => {
      const currentIdx = this.getSelectedWheelIndex(columnEl);
      if (e.key === 'ArrowUp') {
        e.preventDefault();
        this.scrollToIndex(columnEl, currentIdx - 1, true);
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        this.scrollToIndex(columnEl, currentIdx + 1, true);
      }
    });
  }

  private getSelectedWheelIndex(columnEl: HTMLElement): number {
    const idx = Math.round(columnEl.scrollTop / ITEM_HEIGHT);
    const items = columnEl.querySelectorAll('.picker-wheel-item');
    return Math.max(0, Math.min(items.length - 1, idx));
  }

  private updateWheelHighlight(columnEl: HTMLElement | null): number {
    if (!columnEl) return 0;
    const idx = this.getSelectedWheelIndex(columnEl);
    columnEl.querySelectorAll('.picker-wheel-item').forEach((item, i) => {
      item.classList.toggle('selected', i === idx);
    });
    return idx;
  }

  private scrollToIndex(columnEl: HTMLElement, index: number, smooth = true): void {
    const items = columnEl.querySelectorAll('.picker-wheel-item');
    const clampedIdx = Math.max(0, Math.min(items.length - 1, index));
    columnEl.scrollTo({ top: clampedIdx * ITEM_HEIGHT, behavior: smooth ? 'smooth' : 'auto' });
    setTimeout(() => this.updateWheelHighlight(columnEl), 30);
  }

  private handleHourScroll(): void {
    if (!this.wheelHours || !this.wheelPeriod) return;
    const hourIdx = this.updateWheelHighlight(this.wheelHours);
    const hourVal = parseInt(this.activeHoursList[hourIdx] ?? '9', 10);
    if (hourVal !== this.lastHourValue) {
      this.lastHourValue = hourVal;
      if (this.isUniversityMode) {
        if ([9, 10, 11].includes(hourVal)) this.scrollToIndex(this.wheelPeriod, 0, true);
        else if ([12, 2, 3, 4].includes(hourVal)) this.scrollToIndex(this.wheelPeriod, 1, true);
      }
    }
  }
}
