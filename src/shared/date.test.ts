import { describe, expect, it } from 'vitest';
import { firstCommitIndexForDate, formatDate } from './date';

// Exercise a non-UTC zone so iso/isoDate render in local time, not UTC.
// (Node on Windows ignores TZ, but the dev machine is already JST.)
process.env.TZ = 'Asia/Tokyo';

describe('formatDate', () => {
  it('formats iso date', () => {
    expect(formatDate(0, 'isoDate')).toBe('');
    expect(formatDate(0, 'iso')).toBe('');
  });

  it('renders iso and isoDate in local time', () => {
    const unix = Math.floor(new Date(2023, 10, 14, 22, 13, 20).getTime() / 1000);
    expect(formatDate(unix, 'isoDate')).toBe('2023-11-14');
    expect(formatDate(unix, 'iso')).toBe('2023-11-14 22:13:20');
  });

  it('keeps a 15:00 JST commit at 15:00', () => {
    const unix = Math.floor(new Date(2024, 4, 6, 15, 0, 0).getTime() / 1000);
    expect(formatDate(unix, 'iso')).toBe('2024-05-06 15:00:00');
    expect(formatDate(unix, 'isoDate')).toBe('2024-05-06');
  });
});

describe('firstCommitIndexForDate', () => {
  const row = (hash: string, authorDate: number, committerDate = authorDate) => ({
    hash,
    authorDate,
    committerDate,
  });

  it('returns the first commit whose date falls on the target day', () => {
    const commits = [row('*', 200), row('a', 150), row('b', 80), row('c', 40)];
    expect(firstCommitIndexForDate(commits, { start: 70, end: 100 }, 'author', '*')).toEqual({
      index: 2,
      status: 'on-day',
    });
  });

  it('lands on the first older commit when the day has no rows', () => {
    const commits = [row('a', 150), row('b', 40)];
    expect(firstCommitIndexForDate(commits, { start: 70, end: 100 }, 'author', '*')).toEqual({
      index: 1,
      status: 'before',
    });
  });

  it('asks for more when every loaded commit is newer than the day', () => {
    const commits = [row('a', 150), row('b', 120)];
    expect(firstCommitIndexForDate(commits, { start: 70, end: 100 }, 'committer', '*')).toEqual({
      index: -1,
      status: 'need-more',
    });
  });

  it('uses committer dates when that field is selected', () => {
    const commits = [row('a', 150, 80), row('b', 80, 150)];
    expect(firstCommitIndexForDate(commits, { start: 70, end: 100 }, 'author', '*')).toEqual({
      index: 1,
      status: 'on-day',
    });
    expect(firstCommitIndexForDate(commits, { start: 70, end: 100 }, 'committer', '*')).toEqual({
      index: 0,
      status: 'on-day',
    });
  });
});
