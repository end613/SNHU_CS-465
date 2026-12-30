import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { NEVER } from 'rxjs';
import { trips } from '../data/trips';
import { TripDataService } from '../services/trip-data.service';
import { AddTripComponent } from './add-trip.component';

describe('AddTripComponent', () => {
  let component: AddTripComponent;
  let api: jasmine.SpyObj<TripDataService>;

  beforeEach(async () => {
    api = jasmine.createSpyObj('TripDataService', ['addTrip']);
    api.addTrip.and.returnValue(NEVER);
    await TestBed.configureTestingModule({
      imports: [AddTripComponent],
      providers: [provideRouter([]), { provide: TripDataService, useValue: api }]
    }).compileComponents();
    const fixture = TestBed.createComponent(AddTripComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('rejects whitespace-only names and prices with extra decimals', () => {
    component.addForm.patchValue({ ...trips[0], name: '  ', perPerson: '2.345' });
    component.onSubmit();
    expect(component.f['name'].invalid).toBeTrue();
    expect(component.f['perPerson'].invalid).toBeTrue();
    expect(api.addTrip).not.toHaveBeenCalled();
  });

  it('submits a valid trip only once while saving', () => {
    component.addForm.patchValue(trips[0]);
    component.onSubmit();
    component.onSubmit();
    expect(api.addTrip).toHaveBeenCalledOnceWith(trips[0]);
  });
});
