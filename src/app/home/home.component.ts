import { Component, inject } from '@angular/core';
import { Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { GeminiService } from '../services/gemini.service';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [FormsModule],
  template: `
    <div class="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center p-4">
      <div class="bg-white rounded-2xl shadow-xl p-8 w-full max-w-md space-y-6">
        <h1 class="text-3xl font-bold text-gray-800 text-center">AI Travel Guide 🌍</h1>
        
        <div class="space-y-4">
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">Destination</label>
            <input [(ngModel)]="destination" placeholder="e.g., Tokyo, Paris" 
                   class="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none" />
          </div>

          <div class="grid grid-cols-2 gap-4">
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-1">Days</label>
              <input type="number" [(ngModel)]="days" min="1" max="14"
                     class="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none" />
            </div>
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-1">Interests</label>
              <input [(ngModel)]="interests" placeholder="Food, History" 
                     class="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none" />
            </div>
          </div>

          <div class="pt-4 border-t border-gray-100">
            <label class="block text-sm font-medium text-gray-700 mb-1">Gemini API Key</label>
            <input type="password" [(ngModel)]="apiKey" placeholder="Enter your API Key" 
                   class="w-full px-4 py-2 border rounded-lg bg-gray-50 focus:ring-2 focus:ring-blue-500 outline-none text-sm" />
            <p class="text-xs text-gray-500 mt-1">Stored locally in your browser.</p>
          </div>

          <button (click)="generatePlan()" [disabled]="!isValid()"
                  class="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed">
            Plan My Trip 🚀
          </button>
        </div>
      </div>
    </div>
  `
})
export class HomeComponent {
  destination = '';
  days = 3;
  interests = '';
  apiKey = localStorage.getItem('gemini_api_key') || '';

  private router = inject(Router);
  private geminiService = inject(GeminiService);

  isValid(): boolean {
    return !!this.destination && this.days > 0 && !!this.apiKey;
  }

  generatePlan() {
    if (!this.isValid()) return;
    
    this.geminiService.init(this.apiKey);
    // Navigate with query params
    this.router.navigate(['/plan'], { 
      queryParams: { 
        dest: this.destination, 
        days: this.days, 
        interests: this.interests 
      } 
    });
  }
}
