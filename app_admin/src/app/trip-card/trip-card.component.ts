import {
  Component,
  EventEmitter,
  Input,
  OnInit,
  Output
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { Trip } from '../models/trip';

@Component({
  selector: 'app-trip-card',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './trip-card.component.html',
  styleUrl: './trip-card.component.css'
})
export class TripCardComponent implements OnInit {
  @Input('trip') trip!: Trip;
  @Input() busy = false;
  @Input() canManage = false;

  @Output() deleteRequested = new EventEmitter<Trip>();

  constructor(private router: Router) {}

  ngOnInit(): void {}

  public editTrip(trip: Trip): void {
    if (this.busy || !this.canManage) {
      return;
    }

    localStorage.setItem('tripCode', trip.code);
    this.router.navigate(['/edit-trip']);
  }

  public requestDelete(): void {
    if (!this.busy && this.canManage) {
      this.deleteRequested.emit(this.trip);
    }
  }
}