import { Component, OnInit, AfterViewInit } from '@angular/core';
import { Subject, debounceTime, switchMap } from 'rxjs';
import * as L from 'leaflet';
import { MapService } from './services/map';
import { environment } from '../../../environments/environment.dev';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-map',
  templateUrl:'./map.html',
  styleUrls: ['./map.css'],
  imports:[CommonModule]
})
export class Map implements OnInit, AfterViewInit {
  map: any;
  showRouteForm: boolean = false;

  fromSubject: Subject<string> = new Subject();
  toSubject: Subject<string> = new Subject();

  fromSuggestions: any[] = [];
  toSuggestions: any[] = [];

  fromLocation: any;
  toLocation: any;

  routeLayer: any;
  routeInfo: { distance?: number; duration?: number } = {};

  fromMarker!: L.Marker | null;
  toMarker!: L.Marker | null;

  fromIcon = L.icon({
    iconUrl: environment.mapfromIcon,
    iconSize: [32, 32],
    iconAnchor: [16, 32],
    popupAnchor: [0, -32]
  });

  toIcon = L.icon({
    iconUrl: environment.mapToIcon,
    iconSize: [32, 32],
    iconAnchor: [16, 32],
    popupAnchor: [0, -32]
  });

  constructor(private mapService: MapService) {}

  ngOnInit(): void {
    this.fromSubject.pipe(
      debounceTime(400),
      switchMap(q => this.mapService.searchLocation(q))
    ).subscribe({
      next: (results) => {
        this.fromSuggestions = results.length ? results : [{ display_name: 'No results found' }];
      },
      error: (err) => {
        console.error(err);
      }
    });

    this.toSubject.pipe(
      debounceTime(400),
      switchMap(q => this.mapService.searchLocation(q))
    ).subscribe({
      next: (results) => {
        this.toSuggestions = results.length ? results : [{ display_name: 'No results found' }];
      },
      error: (err) => {
        console.error(err);
      }
    });
  }

  ngAfterViewInit(): void {
    this.map = L.map('map', { center: [12.9716, 77.5946], zoom: 12 });
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19,
      attribution: '&copy; OpenStreetMap contributors'
    }).addTo(this.map);
  }

  onFromInput(event: any) {
    this.fromSubject.next(event.target.value);
  }

  onToInput(event: any) {
    this.toSubject.next(event.target.value);
  }

  selectFromPlace(type: 'from' | 'to', selectedPlace: any) {
    if (type === 'from') {
      this.fromLocation = selectedPlace;
      this.fromSuggestions = [];
      if (this.fromMarker) this.fromMarker.remove();
      this.fromMarker = L.marker([selectedPlace.lat, selectedPlace.lon], { icon: this.fromIcon }).addTo(this.map);
      this.fromMarker.bindPopup('From: ' + selectedPlace.display_name).openPopup();
    } else {
      this.toLocation = selectedPlace;
      this.toSuggestions = [];
      if (this.toMarker) this.toMarker.remove();
      this.toMarker = L.marker([selectedPlace.lat, selectedPlace.lon], { icon: this.toIcon }).addTo(this.map);
      this.toMarker.bindPopup('To: ' + selectedPlace.display_name).openPopup();
    }
  }

  getRoute() {
    if (!this.fromLocation || !this.toLocation) return;

    if (this.routeLayer) {
      this.map.removeLayer(this.routeLayer);
    }

    this.mapService.getRoute(
      [this.fromLocation.lat, this.fromLocation.lon],
      [this.toLocation.lat, this.toLocation.lon]
    ).subscribe({
      next: (data: any) => {
        const route = data.routes[0];
        const coords = route.geometry.coordinates.map((c: any) => [c[1], c[0]]); // flip lng,lat
        this.routeLayer = L.polyline(coords, { color: 'blue', weight: 4 }).addTo(this.map);
        this.map.fitBounds(this.routeLayer.getBounds());

        this.routeInfo = {
          distance: route.distance / 1000,
          duration: route.duration / 60,
        };

        console.log('Route info:', this.routeInfo);
      },
      error: (err) => {
        console.error('Route error:', err);
      }
    });
  }

  clearRoute() {
    if (this.routeLayer) {
      this.map.removeLayer(this.routeLayer);
      this.routeLayer = undefined;
    }
    this.fromSuggestions = [];
    this.toSuggestions = [];
    this.fromLocation = undefined;
    this.toLocation = undefined;

    if (this.fromMarker) {
      this.fromMarker.remove();
      this.fromMarker = null;
    }

    if (this.toMarker) {
      this.toMarker.remove();
      this.toMarker = null;
    }
  }
}
 