import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { of } from 'rxjs';
import { trips } from '../data/trips';
import { AuthenticationService } from '../services/authentication.service';
import { TripDataService } from '../services/trip-data.service';
import { TripListingComponent } from './trip-listing.component';

describe('TripListingComponent', () => {
  let api: jasmine.SpyObj<TripDataService>;
  let auth: jasmine.SpyObj<AuthenticationService>;

  beforeEach(async () => {
    api = jasmine.createSpyObj('TripDataService', ['getTrips', 'deleteTrip']);
    auth = jasmine.createSpyObj('AuthenticationService', ['isLoggedIn']);
    auth.isLoggedIn.and.returnValue(false);
    api.getTrips.and.returnValue(of(trips));
    await TestBed.configureTestingModule({
      imports: [TripListingComponent],
      providers: [
        provideRouter([]),
        { provide: TripDataService, useValue: api },
        { provide: AuthenticationService, useValue: auth }
      ]
    }).compileComponents();
  });

  it('renders every trip and prevents guest deletions', () => {
    const fixture = TestBed.createComponent(TripListingComponent);
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelectorAll('app-trip-card').length).toBe(trips.length);
    fixture.componentInstance.deleteTrip(trips[0]);
    expect(api.deleteTrip).not.toHaveBeenCalled();
  });

  it('reloads the listing after a signed-in user confirms deletion', () => {
    auth.isLoggedIn.and.returnValue(true);
    spyOn(window, 'confirm').and.returnValue(true);
    api.deleteTrip.and.returnValue(of(undefined));
    api.getTrips.and.returnValues(of([trips[0]]), of([]));
    const fixture = TestBed.createComponent(TripListingComponent);
    fixture.detectChanges();
    fixture.componentInstance.deleteTrip(trips[0]);
    fixture.detectChanges();
    expect(api.deleteTrip).toHaveBeenCalledOnceWith(trips[0].code);
    expect(fixture.nativeElement.textContent).toContain('There are no trips available.');
  });
});
