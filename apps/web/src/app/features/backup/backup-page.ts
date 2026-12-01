import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { MatFormField, MatHint, MatLabel, MatSuffix } from '@angular/material/form-field';
import { MatInput } from '@angular/material/input';
import { RouterLink } from '@angular/router';
import { TranslocoPipe } from '@jsverse/transloco';
import { Backup, BackupFile, ValidBackup } from '../../core/backup/backup';
import { BackupError, BackupErrorCode, BackupSummary } from '../../core/backup/backup-format';
import { PinLock } from '../../core/pin/pin-lock';
import { Icon } from '../../shared/icon/icon';
import { SubHeader } from '../../shared/sub-header/sub-header';
import { deliverFile } from './deliver-file';

type SaveState = 'idle' | 'working' | 'needsTap' | 'saved';
type RestoreState = 'idle' | 'reading' | 'locked' | 'valid' | 'restoring' | 'restored';

/** Copia de seguridad, canvas board `CopiaSeguridad` (R1-12). */
@Component({
  selector: 'calm-backup-page',
  imports: [
    RouterLink,
    TranslocoPipe,
    Icon,
    SubHeader,
    MatFormField,
    MatLabel,
    MatHint,
    MatInput,
    MatSuffix,
  ],
  templateUrl: './backup-page.html',
  styleUrl: './backup-page.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class BackupPage {
  private readonly backup = inject(Backup);
  protected readonly hasPin = inject(PinLock).hasPin;

  protected readonly summary = signal<BackupSummary | null>(null);
  protected readonly password = signal('');
  protected readonly showPassword = signal(false);
  protected readonly saveState = signal<SaveState>('idle');
  protected readonly saveFailed = signal(false);
  private file: File | null = null;

  protected readonly chosenName = signal('');
  protected readonly restorePassword = signal('');
  protected readonly restoreState = signal<RestoreState>('idle');
  protected readonly restoreError = signal<BackupErrorCode | 'failed' | null>(null);
  protected readonly chosenSummary = signal<BackupSummary | null>(null);
  private chosen: BackupFile | null = null;
  private valid: ValidBackup | null = null;

  constructor() {
    void this.backup.summary().then((s) => this.summary.set(s));
  }

  protected megabytes(bytes: number): number {
    return Math.max(1, Math.round(bytes / 1024 ** 2));
  }

  protected async save(): Promise<void> {
    this.saveState.set('working');
    this.saveFailed.set(false);
    try {
      this.file = await this.backup.create(this.password());
      await this.deliver();
    } catch (error) {
      console.error('Backup failed.', error);
      this.saveFailed.set(true);
      this.saveState.set('idle');
    }
  }

  /** Also the second tap, when sharing needed a fresh one. */
  protected async deliver(): Promise<void> {
    if (!this.file) return;
    const result = await deliverFile(this.file);
    if (result === 'needsTap') {
      this.saveState.set('needsTap');
      return;
    }
    if (result === 'saved') await this.backup.markSaved();
    this.saveState.set(result === 'saved' ? 'saved' : 'idle');
  }

  protected async choose(input: HTMLInputElement): Promise<void> {
    const picked = input.files?.[0];
    input.value = '';
    if (!picked) return;
    this.chosen = this.valid = null;
    this.chosenName.set(picked.name.replace(/\.ccbackup$/, ''));
    this.chosenSummary.set(null);
    this.restorePassword.set('');
    this.restoreError.set(null);
    this.restoreState.set('reading');
    await this.attempt(async () => {
      this.chosen = await this.backup.inspect(picked);
      if (this.chosen.encrypted) this.restoreState.set('locked');
      else await this.check();
    });
  }

  protected async unlock(): Promise<void> {
    this.restoreError.set(null);
    this.restoreState.set('reading');
    await this.attempt(() => this.check(), 'locked');
  }

  protected async restore(): Promise<void> {
    if (!this.valid) return;
    this.restoreState.set('restoring');
    try {
      await this.backup.restore(this.valid);
      this.valid = this.chosen = null;
      this.restoreState.set('restored');
      void this.backup.summary().then((s) => this.summary.set(s));
    } catch (error) {
      console.error('Restore failed.', error);
      this.restoreError.set('failed');
      this.restoreState.set('valid');
    }
  }

  private async check(): Promise<void> {
    if (!this.chosen) return;
    this.valid = await this.backup.load(this.chosen, this.restorePassword());
    this.chosenSummary.set(this.valid.summary);
    this.restoreState.set('valid');
  }

  /** Runs a step of reading the file; a bad file shows its message and goes back to `onError`. */
  private async attempt(step: () => Promise<void>, onError: RestoreState = 'idle'): Promise<void> {
    try {
      await step();
    } catch (error) {
      if (!(error instanceof BackupError)) console.error('Could not read the backup.', error);
      this.restoreError.set(error instanceof BackupError ? error.code : 'damaged');
      const wrongPassword = error instanceof BackupError && error.code === 'wrongPassword';
      this.restoreState.set(wrongPassword ? onError : 'idle');
    }
  }
}
