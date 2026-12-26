import { DAY_NAMES, MONTH_NAMES } from './data';
import type { DayName } from './types';

export function parseMinutes(timeStr: string | undefined): number {
  if (!timeStr) return 0;
  const parts = timeStr.trim().split(/\s+/);
  if (parts.length < 2) return 0;
  const mod = (parts[1] ?? '').toUpperCase();
  const [rawH = 0, m = 0] = (parts[0] ?? '').split(':').map(Number);
  let h = rawH;
  if (h === 12 && mod === 'AM') h = 0;
  if (h !== 12 && mod === 'PM') h += 12;
  return h * 60 + m;
}

export function minsToStr(mins: number): string {
  let h = Math.floor(mins / 60);
  const m = mins % 60;
  const mod = h >= 12 ? 'PM' : 'AM';
  if (h > 12) h -= 12;
  if (h === 0) h = 12;
  return `${h < 10 ? '0' + h : h}:${m < 10 ? '0' + m : m} ${mod}`;
}

export function formatCustomTime(val: string | undefined): string {
  if (!val) return '02:00 PM';
  const [rawH = 0, m = 0] = val.split(':').map(Number);
  let h = rawH;
  const mod = h >= 12 ? 'PM' : 'AM';
  if (h > 12) h -= 12;
  if (h === 0) h = 12;
  return `${h < 10 ? '0' + h : h}:${m < 10 ? '0' + m : m} ${mod}`;
}

export function time12To24(time12: string | undefined): string {
  if (!time12) return '14:00';
  const match = time12.trim().match(/^(\d{1,2}):(\d{2})\s*(AM|PM)$/i);
  if (!match) return '14:00';
  const [, h = '2', m = '00', rawPeriod = 'PM'] = match;
  let hour = parseInt(h, 10);
  const period = rawPeriod.toUpperCase();
  if (period === 'PM' && hour < 12) hour += 12;
  if (period === 'AM' && hour === 12) hour = 0;
  return `${String(hour).padStart(2, '0')}:${m}`;
}

export function parseLocalDate(dateStr: string): Date {
  if (!dateStr) return new Date();
  const parts = dateStr.split('-');
  return new Date(
    parseInt(parts[0] ?? '', 10),
    parseInt(parts[1] ?? '', 10) - 1,
    parseInt(parts[2] ?? '', 10),
  );
}

export function toDateInputValue(d: Date): string {
  const yyyy = d.getFullYear();
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const dd = String(d.getDate()).padStart(2, '0');
  return `${yyyy}-${mm}-${dd}`;
}

export function formatDateDDMMYYYY(d: Date): string {
  const dd = String(d.getDate()).padStart(2, '0');
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  return `${dd}/${mm}/${d.getFullYear()}`;
}

export function formatDateLong(d: Date): string {
  return `${d.getDate()} ${MONTH_NAMES[d.getMonth()] ?? ''} ${d.getFullYear()}`;
}

export function dayNameOf(d: Date): DayName {
  return DAY_NAMES[d.getDay()] ?? 'Sunday';
}

export function correctToUniversityTime(time24: string | undefined): string {
  if (!time24) return '09:00';
  const [rawH = Number.NaN, rawM = Number.NaN] = time24.split(':').map(Number);
  const h = Number.isNaN(rawH) ? 9 : rawH;
  const m = Number.isNaN(rawM) ? 0 : rawM;

  let roundedM = Math.round(m / 10) * 10;
  if (roundedM >= 60) roundedM = 50;
  const mStr = String(roundedM).padStart(2, '0');

  const period = h >= 12 ? 'PM' : 'AM';
  let hour12 = h % 12;
  if (hour12 === 0) hour12 = 12;
  const hStr = String(hour12).padStart(2, '0');

  let isValid = false;
  if (period === 'AM' && ['09', '10', '11'].includes(hStr)) isValid = true;
  if (period === 'PM' && ['12', '02', '03', '04'].includes(hStr)) isValid = true;
  if (isValid) return `${String(h).padStart(2, '0')}:${mStr}`;
  return period === 'AM' || h < 12 ? `09:${mStr}` : `14:${mStr}`;
}

export interface TimeParts {
  readonly hour: number;
  readonly minute: number;
  readonly period: 'AM' | 'PM';
}

export function parse24ToParts(time24: string | undefined): TimeParts {
  if (!time24) return { hour: 9, minute: 0, period: 'AM' };
  const [rawH = Number.NaN, rawM = Number.NaN] = time24.split(':').map(Number);
  const h = Number.isNaN(rawH) ? 9 : rawH;
  const m = Number.isNaN(rawM) ? 0 : rawM;
  const period: 'AM' | 'PM' = h >= 12 ? 'PM' : 'AM';
  let hour12 = h % 12;
  if (hour12 === 0) hour12 = 12;
  return { hour: hour12, minute: m, period };
}
