import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { NEVER, of } from 'rxjs';
import { trips } from '../data/trips';
import { TripDataService } from '../services/trip-data.service';
import { EditTripComponent } from './edit-trip.component';

describe('EditTripComponent', () => {
  let api: jasmine.SpyObj<TripDataService>;

  beforeEach(async () => {
    api = jasmine.createSpyObj('TripDataService', ['getTrip', 'updateTrip']);
    api.getTrip.and.returnValue(of([trips[0]]));
    api.updateTrip.and.returnValue(NEVER);
    await TestBed.configureTestingModule({
      imports: [EditTripComponent],
      providers: [provideRouter([]), { provide: TripDataService, useValue: api }]
    }).compileComponents();
  });

  it('shows a prompt if no trip is selected', () => {
    spyOn(Storage.prototype, 'getItem').and.returnValue(null);
    const fixture = TestBed.createComponent(EditTripComponent);
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('Select a trip');
    expect(api.getTrip).not.toHaveBeenCalled();
  });

  it('changes the price while preserving the original timestamp and code', () => {
    spyOn(Storage.prototype, 'getItem').and.returnValue(trips[0].code);
    const fixture = TestBed.createComponent(EditTripComponent);
    fixture.detectChanges();
    const component = fixture.componentInstance;
    expect(api.getTrip).toHaveBeenCalledWith(trips[0].code);
    component.editForm.patchValue({ perPerson: '899.00', code: 'OTHER' });
    component.onSubmit();
    expect(api.updateTrip).toHaveBeenCalledOnceWith({ ...trips[0], perPerson: '899.00' });
  });
});
