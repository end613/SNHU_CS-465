import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';
import { Router } from '@angular/router';
import { TripCardComponent } from '../trip-card/trip-card.component';
import { TripDataService } from '../services/trip-data.service';
import { Trip } from '../models/trip';
import { AuthenticationService } from '../services/authentication.service';

@Component({
  selector: 'app-trip-listing',
  standalone: true,
  imports: [CommonModule, TripCardComponent],
  templateUrl: './trip-listing.component.html',
  styleUrl: './trip-listing.component.css'
})
export class TripListingComponent implements OnInit {
  trips: Trip[] = [];
  message = '';
  errorMessage = '';
  loading = false;
  deleting = false;

  constructor(
    private tripDataService: TripDataService,
    private router: Router,
    public authenticationService: AuthenticationService
  ) {}

  ngOnInit(): void {
    this.loadTrips();
  }

  public addTrip(): void {
    if (this.authenticationService.isLoggedIn()) {
      this.router.navigate(['/add-trip']);
    }
  }

  public deleteTrip(trip: Trip): void {
    if (
      !this.authenticationService.isLoggedIn() ||
      this.loading ||
      this.deleting
    ) {
      return;
    }

    const confirmed = window.confirm(
      `Delete "${trip.name}" (${trip.code})?`
    );

    if (!confirmed) {
      return;
    }

    this.errorMessage = '';
    this.deleting = true;

    this.tripDataService.deleteTrip(trip.code).subscribe({
      next: () => {
        this.deleting = false;
        this.loadTrips();
      },
      error: (error: HttpErrorResponse) => {
        this.deleting = false;

        this.errorMessage =
          typeof error.error?.message === 'string'
            ? error.error.message
            : 'Unable to delete the trip. Please try again.';

        console.error('Error deleting trip:', error);
      }
    });
  }

  private loadTrips(): void {
    this.loading = true;
    this.errorMessage = '';

    this.tripDataService.getTrips().subscribe({
      next: (trips) => {
        this.trips = trips;
        this.loading = false;

        this.message = trips.length > 0
          ? `There are ${trips.length} trips available.`
          : 'There are no trips available.';

        console.log(this.message);
      },
      error: (error: HttpErrorResponse) => {
        this.loading = false;
        this.message = '';
        this.errorMessage =
          'Unable to load trips. Please refresh the page and try again.';

        console.error('Error loading trips:', error);
      }
    });
  }
}