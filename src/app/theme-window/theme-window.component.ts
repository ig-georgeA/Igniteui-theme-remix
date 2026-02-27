import { Component, OnDestroy, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { IGX_BUTTON_GROUP_DIRECTIVES, IGX_CARD_DIRECTIVES, IGX_DATE_PICKER_DIRECTIVES, IGX_INPUT_GROUP_DIRECTIVES, IGX_SIMPLE_COMBO_DIRECTIVES, IgxButtonDirective, IgxCheckboxComponent, IgxIconButtonDirective, IgxIconComponent, IgxRadioComponent, IgxRadioGroupDirective, IgxSwitchComponent } from '@infragistics/igniteui-angular';
import { Subject, takeUntil } from 'rxjs';
import { CountriesType } from '../models/country-names-dropdown/countries-type';
import { CountryNamesDropdownService } from '../services/country-names-dropdown.service';

@Component({
  selector: 'app-theme-window',
  imports: [IGX_BUTTON_GROUP_DIRECTIVES, IGX_SIMPLE_COMBO_DIRECTIVES, IGX_INPUT_GROUP_DIRECTIVES, IGX_DATE_PICKER_DIRECTIVES, IGX_CARD_DIRECTIVES, IgxIconButtonDirective, IgxRadioGroupDirective, IgxButtonDirective, IgxIconComponent, IgxSwitchComponent, IgxCheckboxComponent, IgxRadioComponent, FormsModule],
  templateUrl: './theme-window.component.html',
  styleUrls: ['./theme-window.component.scss']
})
export class ThemeWindowComponent implements OnInit, OnDestroy {
  private destroy$: Subject<void> = new Subject<void>();
  public value = '#0099FF';
  public value1 = '#0099FF';
  public value2 = '#0099FF';
  public value3 = '#0099FF';
  public value4 = '#0099FF';
  public value5 = '#0099FF';
  public value6 = '#0099FF';
  public value7?: string;
  public checked = true;
  public checked1 = true;
  public value8 = '1';
  public countryNamesDropdownCountries: CountriesType[] = [];

  constructor(
    public countryNamesDropdownService: CountryNamesDropdownService,
  ) {}


  ngOnInit() {
    this.countryNamesDropdownService.getCountries().pipe(takeUntil(this.destroy$)).subscribe(
      data => this.countryNamesDropdownCountries = data
    );
  }

  ngOnDestroy() {
    this.destroy$.next();
    this.destroy$.complete();
  }
}
