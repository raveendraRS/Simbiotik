import { Component, OnInit } from '@angular/core';
import { WeatherService } from './services/weather';
import { switchMap, forkJoin } from 'rxjs';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-weather',
  standalone: true,
  templateUrl: './weather.html',
  styleUrls: ['./weather.css'],
  imports: [CommonModule, FormsModule]
})
export class Weather implements OnInit {
  currentCity = 'Bengaluru';
  loading = false;
  error = false;

  currentWeather: any = null;
  forecastList: any[] = [];
  last7DaysData: { date: string; avgTemp: number | null }[] = [];

  constructor(private weatherService: WeatherService) {}

  ngOnInit(): void {
    this.fetchAll(this.currentCity);
  }

  fetchAll(city: string) {
    this.loading = true;
    this.error = false;

    this.weatherService.getCurrentWeather(city).pipe(
      switchMap(current => {
        if (!current) {
          throw new Error('No current weather data');
        }

        this.currentWeather = {
          temp: Math.round(current.main.temp),
          feels_like: Math.round(current.main.feels_like),
          description: current.weather[0].description,
          icon: `https://openweathermap.org/img/wn/${current.weather[0].icon}@2x.png`,
          city: current.name,
          country: current.sys.country,
        };

        return forkJoin({
          forecast: this.weatherService.getForecast(city),
          historical: this.fetchHistoricalForLastDays(
            current.coord.lat,
            current.coord.lon,
            this.currentWeather.temp
          )
        });
      })
    ).subscribe({
      next: ({ forecast, historical }) => {
        this.forecastList = forecast?.list || [];
        this.last7DaysData = historical;
        this.loading = false;
      },
      error: err => {
        console.error('Error in fetchAll', err);
        this.error = true;
        this.loading = false;
      }
    });
  }

  fetchHistoricalForLastDays(
    lat: number,
    lon: number,
    todayTemp: number | null
  ): Promise<{ date: string; avgTemp: number | null }[]> {
    const daySecs = 86400;
    const now = Math.floor(Date.now() / 1000);

    const calls: Promise<{ date: string; avgTemp: number | null }>[] = [];

    const maxHistoryDays = 5;

    for (let i = 1; i <= maxHistoryDays; i++) {
      const dt = now - i * daySecs;
      calls.push(
        this.weatherService.getHistoricalWeather(lat, lon, dt).toPromise()
        .then(res => {
          if (res && res.hourly && res.hourly.length) {
            const temps = res.hourly.map((h: any) => h.temp);
            const avg = temps.reduce((a:number, b:number) => a + b, 0) / temps.length;
            return {
              date: new Date(dt * 1000).toISOString().split('T')[0],
              avgTemp: Math.round(avg),
            };
          }
          return {
            date: new Date(dt * 1000).toISOString().split('T')[0],
            avgTemp: null,
          };
        })
        .catch(err => {
          console.error('Historical fetch error for dt', dt, err);
          return {
            date: new Date(dt * 1000).toISOString().split('T')[0],
            avgTemp: null,
          };
        })
      );
    }

    return Promise.all(calls).then(results => {
      const todayDate = new Date().toISOString().split('T')[0];
      const todayEntry = { date: todayDate, avgTemp: todayTemp };
      return [todayEntry, ...results];
    });
  }

  retryWeather() {
    this.fetchAll(this.currentCity);
  }

  searchQuery: string = this.currentCity;

  onSearch() {
    const city = this.searchQuery.trim();
    if (city && city !== this.currentCity) {
      this.currentCity = city;
      this.fetchAll(city);
    }
  }

  getForecastAverages(): { date: string; avgTemp: number }[] {
    const byDate: { [key: string]: number[] } = {};
    this.forecastList.forEach(item => {
      const date = item.dt_txt.split(' ')[0];
      if (!byDate[date]) byDate[date] = [];
      byDate[date].push(item.main.temp);
    });
    return Object.keys(byDate).map(date => {
      const temps = byDate[date];
      const avg = temps.reduce((a, b) => a + b, 0) / temps.length;
      return { date, avgTemp: Math.round(avg) };
    });
  }
}
