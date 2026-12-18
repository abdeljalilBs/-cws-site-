import { classes, durationMinutes, ranges } from './planningData.js';

const timeZone = 'Europe/Paris';
const clubClock = new Intl.DateTimeFormat('fr-FR', {
  timeZone,
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
  hour: '2-digit',
  minute: '2-digit',
  hourCycle: 'h23',
});

const occurrenceFormat = new Intl.DateTimeFormat('fr-FR', {
  timeZone,
  weekday: 'long',
  day: 'numeric',
  month: 'long',
});

function clubTimeParts(date) {
  return Object.fromEntries(clubClock.formatToParts(date)
    .filter(({ type }) => type !== 'literal')
    .map(({ type, value }) => [type, Number(value)]));
}

export function clubDayIndex(now) {
  const { year, month, day } = clubTimeParts(now);
  return (new Date(Date.UTC(year, month - 1, day)).getUTCDay() + 6) % 7;
}

export function nextOccurrence(course, now) {
  const { year, month, day } = clubTimeParts(now);
  const [hour, minute] = course.time.split(':').map(Number);
  const daysUntilClass = (course.dayIndex - clubDayIndex(now) + 7) % 7;

  const startOn = (daysAhead) => {
    const localTime = Date.UTC(year, month - 1, day + daysAhead, hour, minute);
    // Mesurer le décalage Paris/UTC le jour du cours pour suivre l'heure d'été.
    const clubTime = clubTimeParts(localTime);
    const offset = Date.UTC(clubTime.year, clubTime.month - 1, clubTime.day,
      clubTime.hour, clubTime.minute) - localTime;
    return new Date(localTime - offset);
  };

  const start = startOn(daysUntilClass);
  return start >= now ? start : startOn(daysUntilClass + 7);
}

export function nextClass(now) {
  let next = null;
  for (const course of classes) {
    const start = nextOccurrence(course, now);
    if (!next || start < next.start) next = { course, start };
  }
  return next;
}

export const formatTime = (time) => time.replace(':', 'h');
export const formatOccurrence = (date) => occurrenceFormat.format(date);

const calendarDate = (date) => date.toISOString().replace(/[-:]|\.\d{3}/g, '');
const calendarText = (value) => value.replaceAll('\\', '\\\\')
  .replace(/\r\n|\r|\n/g, '\\n').replaceAll(',', '\\,').replaceAll(';', '\\;');

function foldCalendarLine(line) {
  const encoder = new TextEncoder();
  let folded = '';
  let bytes = 0;
  for (const character of line) {
    const size = encoder.encode(character).length;
    if (bytes + size > 75) {
      folded += '\r\n ';
      bytes = 1;
    }
    folded += character;
    bytes += size;
  }
  return folded;
}

export function calendarEvent(course, start, now = new Date()) {
  const end = new Date(start.getTime() + durationMinutes * 60_000);
  return [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Coach Wellness Sports//Planning//FR',
    'BEGIN:VEVENT',
    `UID:${encodeURIComponent(course.id)}-${start.getTime()}@coach-wellness-sports.com`,
    `DTSTAMP:${calendarDate(now)}`,
    `DTSTART:${calendarDate(start)}`,
    `DTEND:${calendarDate(end)}`,
    `SUMMARY:${calendarText(`CWS — ${course.name}`)}`,
    `LOCATION:${calendarText('Coach Wellness Sports, 20 rue Marie de Lorraine, 37700 La Ville-aux-Dames')}`,
    `DESCRIPTION:${calendarText(ranges[course.range])}`,
    'END:VEVENT',
    'END:VCALENDAR',
    '',
  ].map(foldCalendarLine).join('\r\n');
}
