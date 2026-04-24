import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import type { SortRequest, SortTraceResponse } from '../models/sort-trace.model';

@Injectable({ providedIn: 'root' })
export class SortApiService {
  private readonly http = inject(HttpClient);

  runSort(body: SortRequest): Observable<SortTraceResponse> {
    return this.http.post<SortTraceResponse>(
      `${environment.apiBase}/sort`,
      body,
    );
  }
}
