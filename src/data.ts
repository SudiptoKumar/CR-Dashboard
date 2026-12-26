import type { DayName, RoutineClass } from './types';

export const ROOMS: readonly string[] = ['CR-1', 'CR-2', 'CR-3', 'CR-4', 'CR-5'];
export const DEFAULT_CLASSROOM = 'CR-3';

export const SHORT_NAMES: Readonly<Record<string, string>> = {
  'Prof. Dr. Md. Hasan Uddin': 'Hasan Sir',
  'Prof. Dr. Md. Nur Nabi': 'Nur Nabi Sir',
  'Mohammad Sabbir Hossain': 'Sabbir Sir',
  Hasan: 'Hasan Sir',
  Sabbir: 'Sabbir Sir',
  'Nur Nabi': 'Nur Nabi Sir',
};

export const T_HASAN = 'Prof. Dr. Md. Hasan Uddin';
export const T_NUR_NABI = 'Prof. Dr. Md. Nur Nabi';
export const T_SABBIR = 'Mohammad Sabbir Hossain';

export const ALL_TEACHERS: readonly string[] = [T_HASAN, T_NUR_NABI, T_SABBIR];

export const ROUTINE: Readonly<Record<DayName, readonly RoutineClass[]>> = {
  Sunday: [
    { time: '02:00 PM', subject: 'Cost Accounting for Managerial Decision', teachers: [T_HASAN, T_SABBIR] },
    { time: '02:40 PM', subject: 'Quantitative Business Analysis', teachers: [T_HASAN, T_NUR_NABI] },
    { time: '03:20 PM', subject: 'Strategic Management', teachers: [T_HASAN, T_NUR_NABI] },
  ],
  Monday: [
    { time: '02:00 PM', subject: 'Strategic Management', teachers: [T_HASAN, T_NUR_NABI] },
    { time: '02:40 PM', subject: 'Organization Behavior and Sociology', teachers: [T_NUR_NABI, T_SABBIR] },
    { time: '03:20 PM', subject: 'Quantitative Business Analysis', teachers: [T_HASAN, T_NUR_NABI] },
  ],
  Tuesday: [
    { time: '02:00 PM', subject: 'Business Research Methodology', teachers: [T_HASAN, T_NUR_NABI] },
    { time: '02:40 PM', subject: 'Quantitative Business Analysis', teachers: [T_HASAN, T_NUR_NABI] },
    { time: '03:20 PM', subject: 'Organization Behavior and Sociology', teachers: [T_NUR_NABI, T_SABBIR] },
  ],
  Wednesday: [
    { time: '09:00 AM', subject: 'Business Research Methodology', teachers: [T_HASAN, T_NUR_NABI] },
    { time: '10:00 AM', subject: 'Cost Accounting for Managerial Decision', teachers: [T_HASAN, T_SABBIR] },
    { time: '11:00 AM', subject: 'Organization Behavior and Sociology', teachers: [T_NUR_NABI, T_SABBIR] },
  ],
  Thursday: [
    { time: '09:00 AM', subject: 'Cost Accounting for Managerial Decision', teachers: [T_HASAN, T_SABBIR] },
    { time: '10:00 AM', subject: 'Business Research Methodology', teachers: [T_HASAN, T_NUR_NABI] },
    { time: '11:00 AM', subject: 'Strategic Management', teachers: [T_HASAN, T_NUR_NABI] },
  ],
  Friday: [],
  Saturday: [],
};

export const ALL_SUBJECTS: readonly string[] = Array.from(
  new Set(Object.values(ROUTINE).flat().map((item) => item.subject)),
).sort();

export const MONTH_NAMES: readonly string[] = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];

export const DAY_NAMES: readonly DayName[] = [
  'Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday',
];
