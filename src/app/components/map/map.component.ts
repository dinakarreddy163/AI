import { Component, ElementRef, Input, OnChanges, SimpleChanges, ViewChild, AfterViewInit } from '@angular/core';
import * as L from 'leaflet';

@Component({
  selector: 'app-map',
  standalone: true,
  template: '<div #mapContainer class="h-full w-full rounded-xl z-0 overflow-hidden shadow-lg border border-gray-200"></div>',
  styles: [':host { display: block; height: 100%; min-height: 400px; }']
})
export class MapComponent implements AfterViewInit, OnChanges {
  @ViewChild('mapContainer', { static: true }) mapContainer!: ElementRef;
  @Input() locations: any[] = [];
  
  private map: L.Map | undefined;
  private markersGroup: L.LayerGroup | undefined;

  ngAfterViewInit() {
    this.initMap();
  }

  ngOnChanges(changes: SimpleChanges) {
    if (changes['locations'] && !changes['locations'].firstChange) {
      this.updateMarkers();
    }
  } 

  private initMap() {
    if (!this.mapContainer) return;

    this.map = L.map(this.mapContainer.nativeElement).setView([0, 0], 2);
    
    L.tileLayer('https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png', {
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>',
      subdomains: 'abcd',
      maxZoom: 20
    }).addTo(this.map);

    this.markersGroup = L.layerGroup().addTo(this.map);
    this.updateMarkers();
  }

  private updateMarkers() {
    if (!this.map || !this.markersGroup) return;
    
    this.markersGroup.clearLayers();
    
    if (!this.locations || this.locations.length === 0) return;

    const latLngs: L.LatLngExpression[] = [];
    
    this.locations.forEach(loc => {
      if (loc.coordinates && loc.coordinates.length === 2) {
        const [lat, lng] = loc.coordinates;
        
        const marker = L.circleMarker([lat, lng], {
          radius: 8,
          fillColor: '#3b82f6',
          color: '#fff',
          weight: 2,
          opacity: 1,
          fillOpacity: 0.8
        }).addTo(this.markersGroup!);
        
        marker.bindPopup(`<b>${loc.activity}</b><br>${loc.location}`);
        
        latLngs.push([lat, lng]);
      }
    });

    if (latLngs.length > 0) {
      const bounds = L.latLngBounds(latLngs);
      this.map.fitBounds(bounds, { padding: [50, 50] });
    }
  }
}
