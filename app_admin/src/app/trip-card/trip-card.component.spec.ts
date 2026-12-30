import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { trips } from '../data/trips';
import { TripCardComponent } from './trip-card.component';

describe('TripCardComponent', () => {
  let fixture: ComponentFixture<TripCardComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TripCardComponent],
      providers: [provideRouter([])]
    }).compileComponents();
    fixture = TestBed.createComponent(TripCardComponent);
    fixture.componentRef.setInput('trip', trips[0]);
    fixture.detectChanges();
  });

  it('displays trip details without management controls for guests', () => {
    expect(fixture.nativeElement.textContent).toContain(trips[0].name);
    expect(fixture.nativeElement.querySelector('button')).toBeNull();
  });

  it('emits the selected trip once and blocks repeat clicks while busy', () => {
    const requested = jasmine.createSpy('requested');
    fixture.componentInstance.deleteRequested.subscribe(requested);
    fixture.componentRef.setInput('canManage', true);
    fixture.detectChanges();
    const button: HTMLButtonElement = fixture.nativeElement.querySelector('.btn-outline-danger');
    button.click();
    fixture.componentRef.setInput('busy', true);
    fixture.detectChanges();
    button.click();
    expect(requested).toHaveBeenCalledOnceWith(trips[0]);
  });
});
