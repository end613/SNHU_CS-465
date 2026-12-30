import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { trips } from '../data/trips';
import { TripDataService } from './trip-data.service';

describe('TripDataService', () => {
  let service: TripDataService;
  let http: HttpTestingController;
  const url = 'http://localhost:3001/api/trips';

  beforeEach(() => {
    TestBed.configureTestingModule({ imports: [HttpClientTestingModule] });
    service = TestBed.inject(TripDataService);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it('retrieves the trip collection', () => {
    service.getTrips().subscribe(result => expect(result).toEqual(trips));
    http.expectOne({ method: 'GET', url }).flush(trips);
  });

  it('encodes trip codes in the URL and preserves the update body', () => {
    const trip = { ...trips[0], code: 'A/B 1' };
    service.updateTrip(trip).subscribe();
    const request = http.expectOne({ method: 'PUT', url: url + '/A%2FB%201' });
    expect(request.request.body).toEqual(trip);
    request.flush(trip);
  });
});
