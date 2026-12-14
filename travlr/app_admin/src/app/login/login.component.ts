
import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { HttpErrorResponse } from '@angular/common/http';
import { finalize } from 'rxjs';

import { AuthenticationService } from '../services/authentication.service';
import { LoginCredentials } from '../models/user';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [FormsModule],
  templateUrl: './login.component.html'
})
export class LoginComponent {
  credentials: LoginCredentials = {
    email: '',
    password: ''
  };

  errorMessage = '';
  submitting = false;

  constructor(
    private authenticationService: AuthenticationService,
    private router: Router
  ) {}

  onSubmit(): void {
    if (this.submitting) {
      return;
    }

    this.errorMessage = '';
    this.submitting = true;

    this.authenticationService.login(this.credentials).pipe(
      finalize(() => this.submitting = false)
    ).subscribe({
      next: () => {
        this.credentials.password = '';
        void this.router.navigateByUrl('/');
      },
      error: (err: HttpErrorResponse) => {
        this.errorMessage = err.status === 401
          ? 'Invalid email or password.'
          : 'Unable to log in. Please try again.';
      }
    });
  }
}
