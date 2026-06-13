import { format, differenceInMinutes, differenceInDays, parseISO } from 'date-fns';
import { zhCN } from 'date-fns/locale';

export const formatDate = (date: string, pattern: string = 'yyyy-MM-dd'): string => {
  try {
    return format(parseISO(date), pattern, { locale: zhCN });
  } catch {
    return date;
  }
};

export const formatDateTime = (date: string): string => {
  return formatDate(date, 'yyyy-MM-dd HH:mm');
};

export const formatTime = (date: string): string => {
  return formatDate(date, 'HH:mm');
};

export const calcDuration = (start: string, end: string): string => {
  try {
    const mins = differenceInMinutes(parseISO(end), parseISO(start));
    const hours = Math.floor(mins / 60);
    const remainMins = mins % 60;
    if (hours > 0) {
      return `${hours}小时${remainMins}分钟`;
    }
    return `${remainMins}分钟`;
  } catch {
    return '--';
  }
};

export const daysUntil = (date: string): number => {
  try {
    return differenceInDays(parseISO(date), new Date());
  } catch {
    return 0;
  }
};

export const formatCoordinate = (lat: number, lng: number): string => {
  const latDir = lat >= 0 ? 'N' : 'S';
  const lngDir = lng >= 0 ? 'E' : 'W';
  return `${Math.abs(lat).toFixed(4)}°${latDir}, ${Math.abs(lng).toFixed(4)}°${lngDir}`;
};

export const formatDepth = (min: number, max: number): string => {
  return `${min}m ~ ${max}m`;
};

export const formatNumber = (num: number, decimals: number = 1): string => {
  return num.toFixed(decimals);
};

export const truncateText = (text: string, max: number): string => {
  if (text.length <= max) return text;
  return text.slice(0, max) + '...';
};

export const generateCode = (prefix: string, num: number, len: number = 4): string => {
  return `${prefix}${String(num).padStart(len, '0')}`;
};

export const getInitials = (name: string): string => {
  return name.slice(0, 2);
};

export const cn = (...classes: (string | undefined | false | null)[]): string => {
  return classes.filter(Boolean).join(' ');
};
