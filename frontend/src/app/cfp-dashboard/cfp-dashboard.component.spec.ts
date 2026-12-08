import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { CfpDashboardComponent } from './cfp-dashboard.component';

describe('CfpDashboardComponent', () => {
  let fixture: ComponentFixture<CfpDashboardComponent>;
  let httpMock: HttpTestingController;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CfpDashboardComponent],
      providers: [provideHttpClient(), provideHttpClientTesting(), provideRouter([])],
    }).compileComponents();

    fixture = TestBed.createComponent(CfpDashboardComponent);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('should show a loading status while the list is pending', () => {
    fixture.detectChanges();

    expect(fixture.componentInstance.loading()).toBe(true);
    expect(fixture.nativeElement.querySelector('[role="status"]')?.textContent).toContain(
      'Carregando palestras',
    );
    httpMock.expectOne('/api/speakers').flush([]);
  });

  it('should render a semantic table with submissions', () => {
    fixture.detectChanges();
    const request = httpMock.expectOne('/api/speakers');
    request.flush([
      {
        id: 'speaker-1',
        name: 'Ada Lovelace',
        email: 'ada@example.com',
        talkTitle: 'Signals na prática',
        isGDE: true,
      },
    ]);
    fixture.detectChanges();

    const table = fixture.nativeElement.querySelector('table') as HTMLTableElement;
    expect(table).not.toBeNull();
    expect(table.querySelector('caption')?.textContent).toContain('Lista de palestras');
    expect(table.querySelectorAll('thead th')).toHaveLength(4);
    expect(table.querySelector('tbody')?.textContent).toContain('Ada Lovelace');
    expect(table.querySelector('tbody')?.textContent).toContain('Sim');
  });

  it('should show an empty state when the API returns no submissions', () => {
    fixture.detectChanges();
    httpMock.expectOne('/api/speakers').flush([]);
    fixture.detectChanges();

    expect(fixture.componentInstance.submissions()).toEqual([]);
    expect(fixture.nativeElement.querySelector('[role="status"]')?.textContent).toContain(
      'Ainda não há palestras submetidas',
    );
    expect(fixture.nativeElement.querySelector('table')).toBeNull();
  });

  it('should provide a navigation link back to the submission form', () => {
    fixture.detectChanges();
    httpMock.expectOne('/api/speakers').flush([]);
    fixture.detectChanges();

    const submissionLink = fixture.nativeElement.querySelector('a[routerLink="/"]') as HTMLAnchorElement;
    expect(submissionLink).not.toBeNull();
    expect(submissionLink.textContent).toContain('Submeter nova palestra');
  });

  it('should show an alert when the API request fails', () => {
    fixture.detectChanges();
    httpMock.expectOne('/api/speakers').flush('server error', {
      status: 500,
      statusText: 'Server Error',
    });
    fixture.detectChanges();

    expect(fixture.componentInstance.loading()).toBe(false);
    expect(fixture.nativeElement.querySelector('[role="alert"]')?.textContent).toContain(
      'Não foi possível carregar',
    );
  });
});
