import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { App } from './app';

describe('App', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [App],
      providers: [provideRouter([])],
    });
  });

  it('renders the logo and main navigation', () => {
    const fixture = TestBed.createComponent(App);
    fixture.detectChanges();
    const el: HTMLElement = fixture.nativeElement;

    expect(el.querySelector('.logo')?.textContent).toContain('Pulse CRM');
    expect(el.querySelector('nav a')?.getAttribute('href')).toBe('/clients');
    expect(el.querySelector('router-outlet')).toBeTruthy();
  });
});
