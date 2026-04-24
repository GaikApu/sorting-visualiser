import { Routes } from '@angular/router';
import { VisualiserComponent } from './features/visualiser/visualiser.component';

export const routes: Routes = [
  { path: '', component: VisualiserComponent },
  { path: '**', redirectTo: '' },
];
