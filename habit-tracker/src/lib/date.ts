const MS_PER_DAY = 24 * 60 * 60 * 1000;

export const getTodayISO = (): string => {
  const now = new Date();
  const year = now.getFullYear();
  const month = `${now.getMonth() + 1}`.padStart(2, "0");
  const day = `${now.getDate()}`.padStart(2, "0");
  return `${year}-${month}-${day}`;
};

export const fromISOToLocalDate = (isoDate: string): Date => {
  const [year, month, day] = isoDate.split("-").map(Number);
  return new Date(year, month - 1, day);
};

export const toISODate = (date: Date): string => {
  const year = date.getFullYear();
  const month = `${date.getMonth() + 1}`.padStart(2, "0");
  const day = `${date.getDate()}`.padStart(2, "0");
  return `${year}-${month}-${day}`;
};

export const shiftISODateByDays = (isoDate: string, deltaDays: number): string => {
  const date = fromISOToLocalDate(isoDate);
  date.setDate(date.getDate() + deltaDays);
  return toISODate(date);
};

export const differenceInDays = (startISO: string, endISO: string): number => {
  const start = fromISOToLocalDate(startISO).getTime();
  const end = fromISOToLocalDate(endISO).getTime();
  return Math.round((end - start) / MS_PER_DAY);
};

export const getStartOfWeekISO = (isoDate: string): string => {
  const date = fromISOToLocalDate(isoDate);
  const jsDay = date.getDay();
  const mondayOffset = jsDay === 0 ? -6 : 1 - jsDay;
  date.setDate(date.getDate() + mondayOffset);
  return toISODate(date);
};

export const getWeekKey = (isoDate: string): string => {
  return getStartOfWeekISO(isoDate);
};

export const listDatesInRange = (startISO: string, endISO: string): string[] => {
  const days = differenceInDays(startISO, endISO);
  if (days < 0) {
    return [];
  }
  return Array.from({ length: days + 1 }, (_, index) => shiftISODateByDays(startISO, index));
};

export const dayNameShort = (dayIndex: number): string => {
  const names = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
  return names[dayIndex] ?? "Day";
};
