import { Component, inject, OnInit, ChangeDetectorRef } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { CommonModule } from '@angular/common';
import { GeminiService } from '../services/gemini.service';
import { MapComponent } from '../components/map/map.component';

@Component({
  selector: 'app-itinerary',
  standalone: true,
  imports: [CommonModule, MapComponent, RouterLink],
  template: `
    <div class="min-h-screen bg-gray-50 flex flex-col h-screen">

      <!-- HEADER -->
      <header class="bg-white shadow-sm p-4 flex justify-between items-center">
        <h1 class="text-xl font-bold text-gray-800">
          🌍 Trip to {{ destination }}
        </h1>

        <a
          routerLink="/"
          class="text-blue-600 hover:text-blue-800 text-sm font-medium"
        >
          New Trip
        </a>
      </header>

      <!-- LOADING -->
      @if (loading) {
        <div class="flex-1 flex flex-col items-center justify-center">
          <div
            class="animate-spin rounded-full h-16 w-16 border-t-4 border-blue-600"
          ></div>

          <p class="mt-6 text-lg font-semibold">
            Crafting your perfect itinerary...
          </p>
        </div>
      }

      <!-- ERROR -->
      @if (error) {
        <div class="flex-1 flex items-center justify-center">
          <div class="bg-red-50 p-6 rounded-xl text-center">
            <p class="text-red-600 font-bold">Error</p>
            <p>{{ error }}</p>

            <a
              routerLink="/"
              class="mt-4 inline-block bg-red-600 text-white px-4 py-2 rounded"
            >
              Try Again
            </a>
          </div>
        </div>
      }

      <!-- ITINERARY -->
      @if (itinerary) {

        <div class="flex flex-1 overflow-hidden">

          <!-- LEFT PANEL -->
          <div class="w-[420px] overflow-y-auto bg-white border-r">

            <div class="p-6 border-b">
              <h2 class="text-xl font-bold">
                {{ itinerary.days.length }} Days in {{ destination }}
              </h2>
            </div>

            <div class="p-4 space-y-8">

              @for (day of itinerary.days; track day.day) {

                <div>

                  <h3 class="font-bold text-lg mb-3">
                    Day {{ day.day }} — {{ day.theme }}
                  </h3>

                  <div class="space-y-4">

                    @for (activity of day.activities; track activity.location) {

                      <div
                        class="p-3 border rounded-lg hover:bg-blue-50 cursor-pointer"
                        (click)="focusMap(activity)"
                      >

                        <div class="flex justify-between">
                          <b>{{ activity.location }}</b>
                          <span class="text-xs text-gray-500">
                            {{ activity.time }}
                          </span>
                        </div>

                        <p class="text-sm text-gray-600">
                          {{ activity.activity }}
                        </p>

                      </div>

                    }

                  </div>

                </div>

              }

            </div>

          </div>

          <!-- MAP -->
          <div class="flex-1">
            <app-map [locations]="locations"></app-map>
          </div>

        </div>

      }

    </div>
  `
})
export class ItineraryComponent implements OnInit {

  destination = '';
  loading = true;
  error = '';

  itinerary: any = null;
  locations: any[] = [];

  private route = inject(ActivatedRoute);
  private geminiService = inject(GeminiService);
  private cdr = inject(ChangeDetectorRef);

  ngOnInit() {

    this.route.queryParams.subscribe(params => {

      const dest = params['dest'];
      const days = Number(params['days']);   // FIX
      const interests = params['interests']
        ? params['interests'].split(',')
        : [];

      if (dest && days) {
        this.destination = dest;
        this.fetchItinerary(dest, days, interests);
      } else {
        this.error = 'Invalid parameters';
        this.loading = false;
      }

    });

  }

  async fetchItinerary(dest: string, days: number, interests: string[]) {

    try {

      this.loading = true;

      const data = await this.geminiService.generateItinerary(
        dest,
        days,
        interests
      );

      console.log('Gemini response:', data);

      this.itinerary = data;

      this.locations =
        data?.days?.flatMap((d: any) => d.activities) ?? [];

      this.loading = false;

      this.cdr.detectChanges(); // ensure UI refresh

    } catch (e: any) {

      console.error(e);

      this.error = 'Failed to generate itinerary.';
      this.loading = false;

      this.cdr.detectChanges();

    }

  }

  focusMap(activity: any) {

   
  if (activity.coordinates) {

    const [lat, lng] = activity.coordinates;

    const url = `https://www.google.com/maps?q=${lat},${lng}`;

    window.open(url, '_blank');

  }

    // Later you can send event to map component
    // to zoom into selected location

  }

}