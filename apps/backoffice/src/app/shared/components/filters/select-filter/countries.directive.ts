import { Directive } from '@angular/core';
import { CountryService } from '@bo/core/services/country.service';
import { Observable } from 'rxjs';
import { map, startWith } from 'rxjs/operators';
import { ISelectDirective, SelectDirective } from './base-select';

@Directive({
  selector: '[beCountries]',
  providers: [
    {
      provide: SelectDirective,
      useExisting: CountriesDirective
    }
  ]
})
export class CountriesDirective implements ISelectDirective {

  constructor(
    private countryService: CountryService
  ) { }

  options$: Observable<{ key: string; label: string }[]> = this.countryService.getCountries()
    .pipe(
      map(countries => countries.map(c => ({ label: c.name, key: c.code }))),
      startWith([]),
    )
}
