import { backupReminder } from './home';

describe('backupReminder', () => {
  const now = new Date('2026-12-10T12:00:00Z');

  it('asks for a first backup', () => {
    expect(backupReminder(null, now)).toEqual({ key: 'home.backupNever', days: 0 });
  });

  it('stays quiet for 7 days, then shows how old the backup is', () => {
    expect(backupReminder('2026-12-03T12:00:00Z', now)).toBeNull();
    expect(backupReminder('2026-12-02T11:00:00Z', now)).toEqual({ key: 'home.backupOld', days: 8 });
  });
});
