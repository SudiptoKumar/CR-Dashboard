import { describe, expect, it } from 'vitest';
import {
  correctToUniversityTime,
  formatCustomTime,
  formatDateDDMMYYYY,
  formatDateLong,
  minsToStr,
  parse24ToParts,
  parseLocalDate,
  parseMinutes,
  time12To24,
  toDateInputValue,
} from '../src/time';

describe('time conversion (original behaviour)', () => {
  it('parses 12h times to minutes', () => {
    expect(parseMinutes('02:00 PM')).toBe(840);
    expect(parseMinutes('09:00 AM')).toBe(540);
    expect(parseMinutes('12:00 AM')).toBe(0);
    expect(parseMinutes('12:00 PM')).toBe(720);
    expect(parseMinutes(undefined)).toBe(0);
    expect(parseMinutes('bad')).toBe(0);
  });

  it('formats minutes back to 12h', () => {
    expect(minsToStr(840)).toBe('02:00 PM');
    expect(minsToStr(540)).toBe('09:00 AM');
    expect(minsToStr(0)).toBe('12:00 AM');
    expect(minsToStr(720)).toBe('12:00 PM');
    expect(minsToStr(955)).toBe('03:55 PM');
  });

  it('formats 24h values and falls back like the original', () => {
    expect(formatCustomTime('20:00')).toBe('08:00 PM');
    expect(formatCustomTime('09:30')).toBe('09:30 AM');
    expect(formatCustomTime(undefined)).toBe('02:00 PM');
    expect(time12To24('02:40 PM')).toBe('14:40');
    expect(time12To24('12:00 AM')).toBe('00:00');
    expect(time12To24('nope')).toBe('14:00');
  });

  it('corrects manual times to university hours', () => {
    expect(correctToUniversityTime('09:00')).toBe('09:00');
    expect(correctToUniversityTime('14:40')).toBe('14:40');
    expect(correctToUniversityTime('08:00')).toBe('09:00');
    expect(correctToUniversityTime('20:00')).toBe('14:00');
    expect(correctToUniversityTime('10:37')).toBe('10:40');
    expect(correctToUniversityTime(undefined)).toBe('09:00');
  });

  it('splits 24h time into wheel parts', () => {
    expect(parse24ToParts('14:40')).toEqual({ hour: 2, minute: 40, period: 'PM' });
    expect(parse24ToParts('00:10')).toEqual({ hour: 12, minute: 10, period: 'AM' });
    expect(parse24ToParts(undefined)).toEqual({ hour: 9, minute: 0, period: 'AM' });
  });
});

describe('date formatting (local, no timezone shift)', () => {
  it('round-trips a local date', () => {
    const d = parseLocalDate('2026-12-27');
    expect(toDateInputValue(d)).toBe('2026-12-27');
    expect(formatDateDDMMYYYY(d)).toBe('27/12/2026');
    expect(formatDateLong(d)).toBe('27 December 2026');
    expect(d.getDay()).toBe(0);
  });
});
