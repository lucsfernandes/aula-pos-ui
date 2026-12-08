import { HttpErrorResponse } from '@angular/common/http';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { SpeakerDTO } from '@org/shared-types';
import { Subject } from 'rxjs';
import { CfpService, CreateSpeakerPayload } from './cfp.service';
import { CfpSubmissionComponent, INITIAL_CFP_FORM } from './cfp-submission.component';

describe('CfpSubmissionComponent', () => {
  let fixture: ComponentFixture<CfpSubmissionComponent>;
  let component: CfpSubmissionComponent;
  let submitMock: ReturnType<typeof vi.fn>;
  let response$: Subject<SpeakerDTO>;

  const validPayload: CreateSpeakerPayload = {
    name: 'Ada Lovelace',
    email: 'ada@example.com',
    talkTitle: 'Signals na prática',
    isGDE: true,
  };

  beforeEach(async () => {
    response$ = new Subject<SpeakerDTO>();
    submitMock = vi.fn().mockReturnValue(response$.asObservable());

    await TestBed.configureTestingModule({
      imports: [CfpSubmissionComponent],
      providers: [provideRouter([]), { provide: CfpService, useValue: { submit: submitMock } }],
    }).compileComponents();

    fixture = TestBed.createComponent(CfpSubmissionComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  const getSubmitButton = (): HTMLButtonElement =>
    fixture.nativeElement.querySelector('button[type="submit"]') as HTMLButtonElement;

  const getFormElement = (): HTMLFormElement =>
    fixture.nativeElement.querySelector('form') as HTMLFormElement;

  it('should initialize Signals in idle invalid state with no feedback banners', () => {
    expect(component.form()).toEqual(INITIAL_CFP_FORM);
    expect(component.status()).toBe('idle');
    expect(component.isValid()).toBe(false);
    expect(component.canSubmit()).toBe(false);

    const root = fixture.nativeElement as HTMLElement;
    expect(root.querySelector('[role="status"]')).toBeNull();
    expect(root.querySelector('[role="alert"]')).toBeNull();
  });

  it('should disable the submit button in the initial empty state', () => {
    expect(getSubmitButton().disabled).toBe(true);
  });

  it('should provide a navigation link to the dashboard', () => {
    const dashboardLink = fixture.nativeElement.querySelector('a[routerLink="/dashboard"]') as HTMLAnchorElement;

    expect(dashboardLink).not.toBeNull();
    expect(dashboardLink.textContent).toContain('Ver palestras submetidas');
  });

  it('should keep the submit button disabled when name contains only whitespace', () => {
    component.form.set({
      ...validPayload,
      name: '   ',
    });
    fixture.detectChanges();

    expect(component.isValid()).toBe(false);
    expect(component.canSubmit()).toBe(false);
    expect(getSubmitButton().disabled).toBe(true);
  });

  it('should enable the submit button when the form is valid', () => {
    component.form.set({ ...validPayload });
    fixture.detectChanges();

    expect(component.isValid()).toBe(true);
    expect(component.canSubmit()).toBe(true);
    expect(getSubmitButton().disabled).toBe(false);
  });

  it('should disable submit button and set aria-busy="true" while submitting', () => {
    component.form.set({ ...validPayload });
    fixture.detectChanges();

    getFormElement().dispatchEvent(new Event('submit'));
    fixture.detectChanges();

    expect(submitMock).toHaveBeenCalledTimes(1);
    expect(submitMock).toHaveBeenCalledWith(validPayload);
    expect(component.status()).toBe('submitting');
    expect(component.canSubmit()).toBe(false);
    expect(getSubmitButton().disabled).toBe(true);
    expect(getFormElement().getAttribute('aria-busy')).toBe('true');
  });

  it('should show role="status" and reset the form on submission success', () => {
    component.form.set({ ...validPayload });
    fixture.detectChanges();

    getFormElement().dispatchEvent(new Event('submit'));
    fixture.detectChanges();

    response$.next({ id: 'uuid-1', ...validPayload });
    response$.complete();
    fixture.detectChanges();

    const root = fixture.nativeElement as HTMLElement;
    const statusRegion = root.querySelector('[role="status"]');
    expect(component.status()).toBe('success');
    expect(statusRegion).not.toBeNull();
    expect(statusRegion?.getAttribute('aria-live')).toBe('polite');
    expect(root.querySelector('[role="alert"]')).toBeNull();
    expect(component.form()).toEqual(INITIAL_CFP_FORM);
    expect(getFormElement().getAttribute('aria-busy')).toBe('false');
  });

  it('should show role="alert" and preserve form values on submission failure', () => {
    component.form.set({ ...validPayload });
    fixture.detectChanges();

    getFormElement().dispatchEvent(new Event('submit'));
    fixture.detectChanges();

    response$.error(
      new HttpErrorResponse({
        status: 400,
        error: { statusCode: 400, message: ['email must be an email'] },
      })
    );
    fixture.detectChanges();

    const root = fixture.nativeElement as HTMLElement;
    const alertRegion = root.querySelector('[role="alert"]');
    expect(component.status()).toBe('error');
    expect(alertRegion).not.toBeNull();
    expect(alertRegion?.textContent).toContain('email must be an email');
    expect(root.querySelector('[role="status"]')).toBeNull();
    expect(component.form()).toEqual(validPayload);
  });

  it('should expose aria-invalid="true" and aria-describedby when touched email is invalid', () => {
    const emailInput = fixture.nativeElement.querySelector('#speaker-email') as HTMLInputElement;
    emailInput.value = 'ada-at-example';
    emailInput.dispatchEvent(new Event('input'));
    emailInput.dispatchEvent(new Event('blur'));
    fixture.detectChanges();

    expect(emailInput.getAttribute('aria-invalid')).toBe('true');
    const describedBy = emailInput.getAttribute('aria-describedby');
    expect(describedBy).toBe('speaker-email-error');

    const errorElement = fixture.nativeElement.querySelector(`#${describedBy}`);
    expect(errorElement).not.toBeNull();
    expect(errorElement?.textContent?.trim().length).toBeGreaterThan(0);
  });

  it('should associate visible labels and aria-required with every form field', () => {
    const root = fixture.nativeElement as HTMLElement;
    const nameLabel = root.querySelector('label[for="speaker-name"]');
    const emailLabel = root.querySelector('label[for="speaker-email"]');
    const titleLabel = root.querySelector('label[for="talk-title"]');
    const gdeLabel = root.querySelector('label[for="speaker-gde"]');

    expect(nameLabel?.textContent).toContain('Nome completo');
    expect(emailLabel?.textContent).toContain('E-mail');
    expect(titleLabel?.textContent).toContain('Título da palestra');
    expect(gdeLabel?.textContent?.trim()).toBe('Sou GDE');

    expect(root.querySelector('#speaker-name')?.getAttribute('aria-required')).toBe('true');
    expect(root.querySelector('#speaker-email')?.getAttribute('aria-required')).toBe('true');
    expect(root.querySelector('#talk-title')?.getAttribute('aria-required')).toBe('true');
  });
});
