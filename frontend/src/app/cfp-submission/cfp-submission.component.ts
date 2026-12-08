import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { SPEAKER_CONSTRAINTS } from '@org/shared-types';
import { CfpService, CreateSpeakerPayload } from './cfp.service';

export type SubmissionStatus = 'idle' | 'submitting' | 'success' | 'error';
export type TextFieldKey = 'name' | 'email' | 'talkTitle';

export const INITIAL_CFP_FORM: CreateSpeakerPayload = {
  name: '',
  email: '',
  talkTitle: '',
  isGDE: false,
};

const SIMPLE_EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

@Component({
  selector: 'app-cfp-submission',
  standalone: true,
  imports: [RouterLink],
  templateUrl: './cfp-submission.component.html',
  styleUrl: './cfp-submission.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CfpSubmissionComponent {
  private readonly cfpService = inject(CfpService);

  readonly constraints = SPEAKER_CONSTRAINTS;
  readonly form = signal<CreateSpeakerPayload>({ ...INITIAL_CFP_FORM });
  readonly status = signal<SubmissionStatus>('idle');
  readonly touched = signal<Partial<Record<TextFieldKey, boolean>>>({});
  readonly errorMessage = signal<string | null>(null);
  readonly submittedTalkTitle = signal<string | null>(null);

  readonly errors = computed<Record<TextFieldKey, string | null>>(() => {
    const current = this.form();
    const name = current.name.trim();
    const email = current.email.trim();
    const talkTitle = current.talkTitle.trim();

    let nameError: string | null = null;
    if (!name) {
      nameError = 'Informe seu nome completo.';
    } else if (name.length < SPEAKER_CONSTRAINTS.name.min || name.length > SPEAKER_CONSTRAINTS.name.max) {
      nameError = `O nome deve ter entre ${SPEAKER_CONSTRAINTS.name.min} e ${SPEAKER_CONSTRAINTS.name.max} caracteres.`;
    }

    let emailError: string | null = null;
    if (!email) {
      emailError = 'Informe seu e-mail.';
    } else if (!SIMPLE_EMAIL_REGEX.test(email)) {
      emailError = 'Informe um endereço de e-mail válido.';
    }

    let talkTitleError: string | null = null;
    if (!talkTitle) {
      talkTitleError = 'Informe o título da palestra.';
    } else if (
      talkTitle.length < SPEAKER_CONSTRAINTS.talkTitle.min ||
      talkTitle.length > SPEAKER_CONSTRAINTS.talkTitle.max
    ) {
      talkTitleError = `O título deve ter entre ${SPEAKER_CONSTRAINTS.talkTitle.min} e ${SPEAKER_CONSTRAINTS.talkTitle.max} caracteres.`;
    }

    return {
      name: nameError,
      email: emailError,
      talkTitle: talkTitleError,
    };
  });

  readonly isValid = computed(() => {
    const currentErrors = this.errors();
    return !currentErrors.name && !currentErrors.email && !currentErrors.talkTitle;
  });

  readonly canSubmit = computed(() => this.isValid() && this.status() !== 'submitting');

  fieldInvalid(field: TextFieldKey): boolean {
    return Boolean(this.touched()[field] && this.errors()[field]);
  }

  trimmedLength(field: 'name' | 'talkTitle'): number {
    return this.form()[field].trim().length;
  }

  onTextInput(field: TextFieldKey, event: Event): void {
    const target = event.target as HTMLInputElement;
    this.clearFeedbackStatus();
    this.form.update((prev) => ({
      ...prev,
      [field]: target.value,
    }));
  }

  onGdeChange(event: Event): void {
    const target = event.target as HTMLInputElement;
    this.clearFeedbackStatus();
    this.form.update((prev) => ({
      ...prev,
      isGDE: target.checked,
    }));
  }

  markTouched(field: TextFieldKey): void {
    this.touched.update((prev) => ({
      ...prev,
      [field]: true,
    }));
  }

  onSubmit(event?: Event): void {
    event?.preventDefault();
    if (!this.canSubmit()) {
      return;
    }

    this.status.set('submitting');
    this.errorMessage.set(null);

    this.cfpService.submit(this.form()).subscribe({
      next: (created) => {
        this.submittedTalkTitle.set(created.talkTitle);
        this.status.set('success');
        this.form.set({ ...INITIAL_CFP_FORM });
        this.touched.set({});
      },
      error: (err: unknown) => {
        this.status.set('error');
        this.errorMessage.set(this.extractErrorMessage(err));
      },
    });
  }

  private clearFeedbackStatus(): void {
    const current = this.status();
    if (current === 'success' || current === 'error') {
      this.status.set('idle');
      this.errorMessage.set(null);
    }
  }

  private extractErrorMessage(err: unknown): string {
    if (typeof err === 'object' && err !== null && 'error' in err) {
      const payload = (err as { error?: unknown }).error;
      if (typeof payload === 'object' && payload !== null && 'message' in payload) {
        const message = (payload as { message?: unknown }).message;
        if (Array.isArray(message)) {
          const text = message.filter((item): item is string => typeof item === 'string').join(' • ');
          if (text) {
            return text;
          }
        } else if (typeof message === 'string' && message.trim()) {
          return message;
        }
      }
    }
    return 'Não foi possível registrar sua palestra. Verifique os campos e tente novamente.';
  }
}

export default CfpSubmissionComponent;
