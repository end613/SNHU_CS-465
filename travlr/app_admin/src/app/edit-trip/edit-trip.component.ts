import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';
import {
  FormBuilder,
  FormGroup,
  ReactiveFormsModule,
  Validators
} from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { TripDataService } from '../services/trip-data.service';
import { Trip } from '../models/trip';

@Component({
  selector: 'app-edit-trip',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    RouterLink
  ],
  templateUrl: './edit-trip.component.html',
  styleUrl: './edit-trip.component.css'
})
export class EditTripComponent implements OnInit {
  editForm!: FormGroup;
  loadedTrip: Trip | null = null;
  submitted = false;
  loading = true;
  saving = false;
  errorMessage = '';

  constructor(
    private formBuilder: FormBuilder,
    private router: Router,
    private tripService: TripDataService
  ) {}

  ngOnInit(): void {
    const requiredText = [
      Validators.required,
      Validators.pattern(/\S/)
    ];

    this.editForm = this.formBuilder.nonNullable.group({
      code: ['', requiredText],
      name: ['', requiredText],
      length: ['', requiredText],
      start: ['', Validators.required],
      resort: ['', requiredText],
      perPerson: [
        '',
        [
          Validators.required,
          Validators.pattern(/^\d+(\.\d{1,2})?$/)
        ]
      ],
      image: ['', requiredText],
      description: ['', requiredText]
    });

    const tripCode = localStorage.getItem('tripCode');

    if (!tripCode) {
      this.loading = false;
      this.errorMessage = 'Select a trip from the listing to edit.';
      return;
    }

    this.tripService.getTrip(tripCode).subscribe({
      next: (trips) => {
        const trip = trips[0];

        if (!trip) {
          this.loading = false;
          this.errorMessage = 'Trip not found.';
          return;
        }

        this.editForm.patchValue({
          ...trip,
          start: trip.start.slice(0, 10)
        });

        this.loadedTrip = trip;
        this.loading = false;
      },
      error: (error: HttpErrorResponse) => {
        this.loading = false;

        this.errorMessage =
          typeof error.error?.message === 'string'
            ? error.error.message
            : 'Unable to load this trip. Return to the listing and try again.';

        console.error('Error loading trip:', error);
      }
    });
  }

  public onSubmit(): void {
    const originalTrip = this.loadedTrip;

    if (this.loading || this.saving || !originalTrip) {
      return;
    }

    this.submitted = true;
    this.errorMessage = '';
    this.editForm.markAllAsTouched();

    if (this.editForm.invalid) {
      return;
    }

    const trip: Trip = {
      ...this.editForm.getRawValue(),
      code: originalTrip.code
    };

    // Preserve the original timestamp when the date is unchanged.
    if (trip.start === originalTrip.start.slice(0, 10)) {
      trip.start = originalTrip.start;
    }

    this.saving = true;

    this.tripService.updateTrip(trip).subscribe({
      next: (updatedTrip) => {
        console.log('Trip updated:', updatedTrip);
        this.router.navigate(['/']);
      },
      error: (error: HttpErrorResponse) => {
        this.saving = false;

        this.errorMessage =
          typeof error.error?.message === 'string'
            ? error.error.message
            : 'Unable to update the trip. Please try again.';

        console.error('Error updating trip:', error);
      }
    });
  }

  get f() {
    return this.editForm.controls;
  }
}