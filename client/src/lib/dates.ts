/** Dates are 'YYYY-MM-DD' in the phone's own time zone. */
export const toDay = (date: Date): string =>
  [date.getFullYear(), String(date.getMonth() + 1).padStart(2, '0'), String(date.getDate()).padStart(2, '0')].join('-');

/** Noon keeps the date right even where clocks change. */
export const fromDay = (day: string): Date => {
  const [year, month, date] = day.split('-').map(Number);
  return new Date(year!, month! - 1, date!, 12);
};

export const addDays = (day: string, count: number): string => {
  const date = fromDay(day);
  date.setDate(date.getDate() + count);
  return toDay(date);
};

/** 31 January plus one month is the last day of February, not a day in March. */
export const addMonths = (day: string, count: number): string => {
  const date = fromDay(day);
  const wanted = date.getDate();
  date.setDate(1);
  date.setMonth(date.getMonth() + count);
  const lastDay = new Date(date.getFullYear(), date.getMonth() + 1, 0).getDate();
  date.setDate(Math.min(wanted, lastDay));
  return toDay(date);
};

export const daysBetween = (from: string, to: string): number =>
  Math.round((fromDay(to).getTime() - fromDay(from).getTime()) / 86_400_000);

/** Monday is 0. */
export const weekdayOf = (day: string): number => (fromDay(day).getDay() + 6) % 7;

/** Reads DD-MM-YYYY as typed by the user. */
export const parseTypedDate = (text: string): string | null => {
  const match = /^(\d{2})-(\d{2})-(\d{4})$/.exec(text);
  if (!match) return null;
  const day = `${match[3]}-${match[2]}-${match[1]}`;
  return toDay(fromDay(day)) === day ? day : null;
};

export const showDate = (day: string): string => day.split('-').reverse().join('-');

export const typeDate = (text: string): string => {
  const digits = text.replace(/\D/g, '').slice(0, 8);
  return [digits.slice(0, 2), digits.slice(2, 4), digits.slice(4)].filter(Boolean).join('-');
};
