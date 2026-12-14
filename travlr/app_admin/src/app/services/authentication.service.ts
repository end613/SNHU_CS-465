
import { Inject, Injectable } from '@angular/core';
import { Observable, tap } from 'rxjs';

import { BROWSER_STORAGE } from '../storage';
import { TripDataService } from './trip-data.service';
import { AuthResponse } from '../models/auth-response';
import {
  User,
  LoginCredentials,
  RegisterCredentials
} from '../models/user';

interface TokenPayload extends User {
  exp: number;
}

@Injectable({
  providedIn: 'root'
})
export class AuthenticationService {
  private readonly tokenKey = 'travlr-token';

  constructor(
    @Inject(BROWSER_STORAGE) private storage: Storage,
    private tripDataService: TripDataService
  ) {}

  getToken(): string | null {
    return this.storage.getItem(this.tokenKey);
  }

  saveToken(token: string): void {
    this.storage.setItem(this.tokenKey, token);
  }

  login(credentials: LoginCredentials): Observable<AuthResponse> {
    return this.tripDataService.login(credentials).pipe(
      tap(response => this.saveToken(response.token))
    );
  }

  register(credentials: RegisterCredentials): Observable<AuthResponse> {
    return this.tripDataService.register(credentials).pipe(
      tap(response => this.saveToken(response.token))
    );
  }

  logout(): void {
    this.storage.removeItem(this.tokenKey);
  }

  private getPayload(): TokenPayload | null {
    const token = this.getToken();

    if (!token) {
      return null;
    }

    try {
      const parts = token.split('.');

      if (parts.length !== 3 || parts.some(part => !part)) {
        return null;
      }

      const base64 = parts[1]
        .replace(/-/g, '+')
        .replace(/_/g, '/');

      const bytes = Uint8Array.from(
        atob(base64),
        char => char.charCodeAt(0)
      );

      const payload = JSON.parse(
        new TextDecoder().decode(bytes)
      ) as TokenPayload;

      if (
        !Number.isFinite(payload.exp) ||
        typeof payload.email !== 'string' ||
        typeof payload.name !== 'string'
      ) {
        return null;
      }

      return payload;
    } catch {
      return null;
    }
  }

  isLoggedIn(): boolean {
    const payload = this.getPayload();

    return payload !== null &&
      payload.exp > Date.now() / 1000;
  }

  getCurrentUser(): User | null {
    const payload = this.getPayload();

    if (!payload || payload.exp <= Date.now() / 1000) {
      return null;
    }

    return {
      email: payload.email,
      name: payload.name
    };
  }
}
