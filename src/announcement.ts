import { formatDateLong } from './time';
import type { AnnouncementEntry, DayName } from './types';

export function buildAnnouncement(
  dateVal: Date,
  dayName: DayName,
  selectedClassroom: string,
  activeClasses: readonly AnnouncementEntry[],
): string {
  const sorted = [...activeClasses].sort((a, b) => a.sortTime - b.sortTime);
  const allOnline = sorted.length > 0 && sorted.every((c) => c.isOnline);

  let msg = '*CLASS ANNOUNCEMENT*\n\n';
  msg += `*Date:* ${formatDateLong(dateVal)} (${dayName})\n`;
  msg += allOnline ? '*Room:* `Zoom App` *(Online)*\n' : `*Room:* \`${selectedClassroom}\`\n`;
  msg += '━━━━━━━━━━━━━━━━━\n\n';

  if (sorted.length > 0) {
    sorted.forEach((obj, index) => {
      msg += `${index + 1}. ${obj.text}\n\n`;
    });
  } else {
    msg += '*No classes scheduled.*\n';
  }
  return msg;
}
