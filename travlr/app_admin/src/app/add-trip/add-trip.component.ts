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
  selector: 'app-add-trip',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    RouterLink
  ],
  templateUrl: './add-trip.component.html',
  styleUrl: './add-trip.component.css'
})
export class AddTripComponent implements OnInit {
  addForm!: FormGroup;
  submitted = false;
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

    this.addForm = this.formBuilder.nonNullable.group({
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
  }

  public onSubmit(): void {
    if (this.saving) {
      return;
    }

    this.submitted = true;
    this.errorMessage = '';
    this.addForm.markAllAsTouched();

    if (this.addForm.invalid) {
      return;
    }

    const trip: Trip = this.addForm.getRawValue();
    this.saving = true;

    this.tripService.addTrip(trip).subscribe({
      next: (savedTrip) => {
        console.log('Trip added:', savedTrip);
        this.router.navigate(['/']);
      },
      error: (error: HttpErrorResponse) => {
        this.saving = false;

        this.errorMessage =
          typeof error.error?.message === 'string'
            ? error.error.message
            : 'Unable to save the trip. Please try again.';

        console.error('Error adding trip:', error);
      }
    });
  }

  get f() {
    return this.addForm.controls;
  }
}