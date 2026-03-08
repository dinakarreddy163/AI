import { Routes } from '@angular/router';
import { HomeComponent } from './home/home.component';
import { ItineraryComponent } from './itinerary/itinerary.component';

export const routes: Routes = [
  { path: '', component: HomeComponent },
  { path: 'plan', component: ItineraryComponent },
  { path: '**', redirectTo: '' }
];
