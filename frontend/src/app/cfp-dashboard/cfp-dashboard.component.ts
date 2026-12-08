import { HttpClient } from '@angular/common/http';
import { ChangeDetectionStrategy, Component, OnInit, WritableSignal, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { SpeakerDTO } from '@org/shared-types';

@Component({
  selector: 'app-cfp-dashboard',
  standalone: true,
  imports: [RouterLink],
  templateUrl: './cfp-dashboard.component.html',
  styleUrl: './cfp-dashboard.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CfpDashboardComponent implements OnInit {
  private readonly http = inject(HttpClient);

  readonly submissions: WritableSignal<SpeakerDTO[]> = signal<SpeakerDTO[]>([]);
  readonly loading = signal(true);
  readonly errorMessage = signal<string | null>(null);

  ngOnInit(): void {
    this.http.get<SpeakerDTO[]>('/api/speakers').subscribe({
      next: (submissions) => {
        this.submissions.set(submissions);
        this.loading.set(false);
      },
      error: () => {
        this.loading.set(false);
        this.errorMessage.set('Não foi possível carregar as palestras submetidas. Tente novamente.');
      },
    });
  }
}

export default CfpDashboardComponent;