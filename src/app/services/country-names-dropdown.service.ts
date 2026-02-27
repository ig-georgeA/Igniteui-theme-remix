import { Injectable } from '@angular/core';
import { Observable, of } from 'rxjs';
import { CountriesType } from '../models/country-names-dropdown/countries-type';
import { CountryNamesDropdown } from '../static-data/country-names-dropdown';

@Injectable({
  providedIn: 'root'
})
export class CountryNamesDropdownService {
  public getCountries(): Observable<CountriesType[]> {
    return of(CountryNamesDropdown['CountriesType']);
  }
}
