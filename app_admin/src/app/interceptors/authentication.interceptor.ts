import { inject } from '@angular/core';
import { HttpInterceptorFn } from '@angular/common/http';
import { AuthenticationService } from '../services/authentication.service';

export const authenticationInterceptor: HttpInterceptorFn =
  (req, next) => {

    const tripsUrl = 'http://localhost:3001/api/trips';

    const isTripRequest =
      req.url === tripsUrl ||
      req.url.startsWith(`${tripsUrl}/`);

    const isProtectedMethod =
      ['POST', 'PUT', 'DELETE'].includes(req.method);

    if (!isTripRequest || !isProtectedMethod) {
      return next(req);
    }

    const authenticationService = inject(AuthenticationService);
    const token = authenticationService.getToken();

    if (token) {
      const authenticatedRequest = req.clone({
        setHeaders: {
          Authorization: `Bearer ${token}`
        }
      });

      return next(authenticatedRequest);
    }

    return next(req);
  };
