import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../../environments/environment.dev';
import { Observable, of, forkJoin } from 'rxjs';
import { catchError, map, switchMap } from 'rxjs/operators';

@Injectable({
  providedIn: 'root',
})
export class WeatherService {
  private weatherUrl = 'https://api.openweathermap.org/data/2.5/weather';
  private forecastUrl = 'https://api.openweathermap.org/data/2.5/forecast';
  private timemachineUrl = 'https://api.openweathermap.org/data/2.5/onecall/timemachine';

  constructor(private http: HttpClient) {}

  getCurrentWeather(city: string): Observable<any> {
    const url = `${this.weatherUrl}?q=${city}&units=metric&appid=${environment.openWeatherApiKey}`;
    return this.http.get(url).pipe(
      catchError(err => {
        console.error('Error getCurrentWeather', err);
        return of(null);
      })
    );
  }

  getForecast(city: string): Observable<any> {
    const url = `${this.forecastUrl}?q=${city}&units=metric&appid=${environment.openWeatherApiKey}`;
    return this.http.get(url).pipe(
      catchError(err => {
        console.error('Error getForecast', err);
        return of(null);
      })
    );
  }

  getHistoricalWeather(lat: number, lon: number, dt: number): Observable<any> {
    const url = `${this.timemachineUrl}?lat=${lat}&lon=${lon}&dt=${dt}&units=metric&appid=${environment.openWeatherApiKey}`;
    return this.http.get(url).pipe(
      catchError(err => {
        console.error('Error getHistoricalWeather dt =', dt, err);
        return of(null);
      })
    );
  }
}
