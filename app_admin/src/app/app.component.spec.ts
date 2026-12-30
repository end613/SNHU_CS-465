import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { AppComponent } from './app.component';
import { AuthenticationService } from './services/authentication.service';

describe('AppComponent', () => {
  let auth: jasmine.SpyObj<AuthenticationService>;

  beforeEach(async () => {
    auth = jasmine.createSpyObj('AuthenticationService', ['isLoggedIn', 'getCurrentUser', 'logout']);
    auth.isLoggedIn.and.returnValue(false);
    await TestBed.configureTestingModule({
      imports: [AppComponent],
      providers: [provideRouter([]), { provide: AuthenticationService, useValue: auth }]
    }).compileComponents();
  });

  it('shows the admin title and a sign-in link to guests', () => {
    const fixture = TestBed.createComponent(AppComponent);
    fixture.detectChanges();
    const page: HTMLElement = fixture.nativeElement;
    expect(page.querySelector('.navbar-brand')?.textContent?.trim()).toBe('Travlr Getaways Admin!');
    expect(page.querySelector('a[href="/login"]')?.textContent?.trim()).toBe('Login');
  });

  it('welcomes a signed-in user and returns to the listing on logout', () => {
    auth.isLoggedIn.and.returnValue(true);
    auth.getCurrentUser.and.returnValue({ name: 'Alex', email: 'alex@example.com' });
    const navigate = spyOn(TestBed.inject(Router), 'navigateByUrl');
    const fixture = TestBed.createComponent(AppComponent);
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('Welcome, Alex');
    fixture.nativeElement.querySelector('button').click();
    expect(auth.logout).toHaveBeenCalledTimes(1);
    expect(navigate).toHaveBeenCalledWith('/');
  });
});
