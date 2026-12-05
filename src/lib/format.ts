import { toGregorian, toJalaali, jalaaliMonthLength } from 'jalaali-js';

const faNum = new Intl.NumberFormat('fa-IR');
export const fa = (n: number | null | undefined) => (n == null ? '—' : faNum.format(n));
export const toman = (n: number | null | undefined) => (n == null ? '—' : `${faNum.format(n)} تومان`);

/** ارقام فارسی/عربی را به لاتین تبدیل می‌کند (برای موبایل و کد OTP). */
export const toLatinDigits = (s: string) =>
  s
    .replace(/[۰-۹]/g, (d) => String('۰۱۲۳۴۵۶۷۸۹'.indexOf(d)))
    .replace(/[٠-٩]/g, (d) => String('٠١٢٣٤٥٦٧٨٩'.indexOf(d)));

export const JALALI_MONTHS = [
  'فروردین', 'اردیبهشت', 'خرداد', 'تیر', 'مرداد', 'شهریور',
  'مهر', 'آبان', 'آذر', 'دی', 'بهمن', 'اسفند',
];
/** شنبه = ۰ ... جمعه = ۶ */
export const WEEKDAYS_SHORT = ['ش', 'ی', 'د', 'س', 'چ', 'پ', 'ج'];

const pad = (n: number) => String(n).padStart(2, '0');

/** YYYY-MM-DD (میلادی) برای یک تاریخ جلالی */
export function jalaliToIso(jy: number, jm: number, jd: number): string {
  const g = toGregorian(jy, jm, jd);
  return `${g.gy}-${pad(g.gm)}-${pad(g.gd)}`;
}

export function isoToJalali(iso: string) {
  const [y, m, d] = iso.split('-').map(Number);
  return toJalaali(y, m, d);
}

/** «امروز» به وقت تهران به‌صورت YYYY-MM-DD (هم‌راستا با بک‌اند). */
export function todayIso(): string {
  return new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Tehran' }).format(new Date());
}

export function formatJalali(iso: string, withWeekday = false): string {
  const { jy, jm, jd } = isoToJalali(iso);
  const base = `${fa(jd)} ${JALALI_MONTHS[jm - 1]} ${fa(jy).replace(/٬/g, '')}`;
  if (!withWeekday) return base;
  const [y, m, d] = iso.split('-').map(Number);
  const weekday = new Intl.DateTimeFormat('fa-IR', { weekday: 'long' }).format(new Date(y, m - 1, d));
  return `${weekday} ${base}`;
}

/** ماتریس یک ماه جلالی: هفته از شنبه شروع می‌شود؛ سلول خالی = null */
export function jalaliMonthGrid(jy: number, jm: number): (string | null)[][] {
  const first = toGregorian(jy, jm, 1);
  // getDay(): یکشنبه=۰ → شنبه=۰ با جابجایی
  const firstDow = (new Date(first.gy, first.gm - 1, first.gd).getDay() + 1) % 7;
  const len = jalaaliMonthLength(jy, jm);
  const cells: (string | null)[] = Array(firstDow).fill(null);
  for (let d = 1; d <= len; d++) cells.push(jalaliToIso(jy, jm, d));
  while (cells.length % 7) cells.push(null);
  const rows: (string | null)[][] = [];
  for (let i = 0; i < cells.length; i += 7) rows.push(cells.slice(i, i + 7));
  return rows;
}

export function shiftJalaliMonth(jy: number, jm: number, delta: number) {
  const idx = jy * 12 + (jm - 1) + delta;
  return { jy: Math.floor(idx / 12), jm: (idx % 12) + 1 };
}
