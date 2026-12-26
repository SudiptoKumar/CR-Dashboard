export type Mode = 'routine' | 'manual';

export type DayName =
  | 'Sunday'
  | 'Monday'
  | 'Tuesday'
  | 'Wednesday'
  | 'Thursday'
  | 'Friday'
  | 'Saturday';

export interface RoutineClass {
  readonly time: string;
  readonly subject: string;
  readonly teachers: readonly string[];
}

export interface ManualClass {
  time: string;
  subject: string;
  teacher: string;
  is2Hr: boolean;
  isOnline: boolean;
  onlineTime: string;
}

export interface PopoverOption {
  readonly value: string;
  readonly label: string;
}

export interface AnnouncementEntry {
  readonly sortTime: number;
  readonly isOnline: boolean;
  readonly text: string;
}
