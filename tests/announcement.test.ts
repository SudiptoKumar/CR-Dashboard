import { describe, expect, it } from 'vitest';
import { buildAnnouncement } from '../src/announcement';
import { ALL_SUBJECTS, ROUTINE } from '../src/data';

describe('routine data preserved', () => {
  it('keeps every weekday class from the original file', () => {
    expect(ROUTINE.Sunday).toHaveLength(3);
    expect(ROUTINE.Monday).toHaveLength(3);
    expect(ROUTINE.Tuesday).toHaveLength(3);
    expect(ROUTINE.Wednesday).toHaveLength(3);
    expect(ROUTINE.Thursday).toHaveLength(3);
    expect(ROUTINE.Friday).toHaveLength(0);
    expect(ROUTINE.Saturday).toHaveLength(0);
    expect(ROUTINE.Sunday[0]?.time).toBe('02:00 PM');
    expect(ALL_SUBJECTS).toHaveLength(5);
  });
});

describe('announcement text (exact original format)', () => {
  const date = new Date(2026, 11, 27);

  it('builds a sorted room announcement', () => {
    const msg = buildAnnouncement(date, 'Sunday', 'CR-3', [
      { sortTime: 880, isOnline: false, text: '`02:40 PM`\n*Quantitative Business Analysis*\n_Hasan Sir_' },
      { sortTime: 840, isOnline: false, text: '`02:00 PM`\n*Cost Accounting for Managerial Decision*\n_Hasan Sir_' },
    ]);
    expect(msg).toBe(
      '*CLASS ANNOUNCEMENT*\n\n' +
      '*Date:* 27 December 2026 (Sunday)\n' +
      '*Room:* `CR-3`\n' +
      '━━━━━━━━━━━━━━━━━\n\n' +
      '1. `02:00 PM`\n*Cost Accounting for Managerial Decision*\n_Hasan Sir_\n\n' +
      '2. `02:40 PM`\n*Quantitative Business Analysis*\n_Hasan Sir_\n\n',
    );
  });

  it('uses Zoom room when every class is online', () => {
    const msg = buildAnnouncement(date, 'Sunday', 'CR-3', [
      { sortTime: 1200, isOnline: true, text: '`08:00 PM`\n*Strategic Management* *(Online Class)*\n_Nur Nabi Sir_' },
    ]);
    expect(msg).toContain('*Room:* `Zoom App` *(Online)*');
  });

  it('handles no classes', () => {
    expect(buildAnnouncement(date, 'Friday', 'CR-3', [])).toContain('*No classes scheduled.*');
  });
});
