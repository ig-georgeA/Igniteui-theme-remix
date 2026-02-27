import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { CountryNamesDropdownService } from './country-names-dropdown.service';

describe('CountryNamesDropdownService', () => {
  let service: CountryNamesDropdownService;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(),
        provideHttpClientTesting()
      ]
    });
    service = TestBed.inject(CountryNamesDropdownService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
