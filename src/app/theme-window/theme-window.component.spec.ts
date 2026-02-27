import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { NoopAnimationsModule } from '@angular/platform-browser/animations';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { IGX_BUTTON_GROUP_DIRECTIVES, IgxButtonDirective, IgxIconComponent, IGX_SIMPLE_COMBO_DIRECTIVES, IGX_INPUT_GROUP_DIRECTIVES, IGX_CARD_DIRECTIVES, IgxIconButtonDirective, IGX_DATE_PICKER_DIRECTIVES, IgxSwitchComponent, IgxCheckboxComponent, IgxRadioComponent, IgxRadioGroupDirective } from '@infragistics/igniteui-angular';
import { ThemeWindowComponent } from './theme-window.component';

describe('ThemeWindowComponent', () => {
  let component: ThemeWindowComponent;
  let fixture: ComponentFixture<ThemeWindowComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ThemeWindowComponent, NoopAnimationsModule, FormsModule, ReactiveFormsModule, HttpClientTestingModule, IGX_BUTTON_GROUP_DIRECTIVES, IgxButtonDirective, IgxIconComponent, IGX_SIMPLE_COMBO_DIRECTIVES, IGX_INPUT_GROUP_DIRECTIVES, IGX_CARD_DIRECTIVES, IgxIconButtonDirective, IGX_DATE_PICKER_DIRECTIVES, IgxSwitchComponent, IgxCheckboxComponent, IgxRadioComponent, IgxRadioGroupDirective]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ThemeWindowComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
