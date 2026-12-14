import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Trip } from '../models/trip';
import { AuthResponse } from '../models/auth-response';
import { LoginCredentials, RegisterCredentials } from '../models/user';

@Injectable({
  providedIn: 'root'
})
export class TripDataService {
  private readonly apiBaseUrl = 'http://localhost:3001/api';

  constructor(private http: HttpClient) {}

  getTrips(): Observable<Trip[]> {
    return this.http.get<Trip[]>(`${this.apiBaseUrl}/trips`);
  }

  addTrip(trip: Trip): Observable<Trip> {
    return this.http.post<Trip>(
      `${this.apiBaseUrl}/trips`,
      trip
    );
  }

  getTrip(tripCode: string): Observable<Trip[]> {
    const url =
      `${this.apiBaseUrl}/trips/${encodeURIComponent(tripCode)}`;

    return this.http.get<Trip[]>(url);
  }

  updateTrip(trip: Trip): Observable<Trip> {
    const url =
      `${this.apiBaseUrl}/trips/${encodeURIComponent(trip.code)}`;

    return this.http.put<Trip>(url, trip);
  }

  deleteTrip(tripCode: string): Observable<void> {
    const url =
      `${this.apiBaseUrl}/trips/${encodeURIComponent(tripCode)}`;

    return this.http.delete<void>(url);
  }


  login(credentials: LoginCredentials): Observable<AuthResponse> {
  return this.http.post<AuthResponse>(
    `${this.apiBaseUrl}/login`,
    credentials
  );
  }

  register(credentials: RegisterCredentials): Observable<AuthResponse> {
  return this.http.post<AuthResponse>(
    `${this.apiBaseUrl}/register`,
    credentials
  );
  }

}