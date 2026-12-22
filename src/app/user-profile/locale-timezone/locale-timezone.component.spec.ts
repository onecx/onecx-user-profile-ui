import { LOCALE_ID, NO_ERRORS_SCHEMA } from '@angular/core'
import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing'
import { provideHttpClient } from '@angular/common/http'
import { provideHttpClientTesting } from '@angular/common/http/testing'
import { By } from '@angular/platform-browser'
import { TranslateService } from '@ngx-translate/core'
import { of, throwError } from 'rxjs'

import { ConfigurationService, UserService } from '@onecx/angular-integration-interface'
import { provideAppStateServiceMock } from '@onecx/angular-integration-interface/mocks'
import { provideTranslateTestingService } from '@onecx/angular-testing'
import { providePermissionService } from '@onecx/angular-utils'

import { LocalAndTimezoneService } from './service/localAndTimezone.service'
import { LocaleTimezoneComponent } from './locale-timezone.component'

describe('LocaleTimezoneComponent', () => {
  let component: LocaleTimezoneComponent
  let fixture: ComponentFixture<LocaleTimezoneComponent>

  const defaultLanguageItems = [
    { label: 'LANGUAGE.EN', value: 'en' },
    { label: 'LANGUAGE.DE', value: 'de' }
  ]
  const configServiceSpy = jasmine.createSpyObj(ConfigurationService, ['getProperty'])

  const userServiceSpy = {
    lang$: of('en', 'en'),
    getPermissions: jasmine.createSpy('getPermissions').and.returnValue(of([])),
    hasPermission: jasmine.createSpy('hasPermission').and.returnValue(Promise.resolve(true))
  }

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      imports: [LocaleTimezoneComponent],
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        provideAppStateServiceMock(),
        providePermissionService(),
        provideTranslateTestingService({
          de: require('src/assets/i18n/de.json'),
          en: require('src/assets/i18n/en.json')
        }),
        { provide: ConfigurationService, useValue: configServiceSpy },
        { provide: UserService, useValue: userServiceSpy },
        { provide: LOCALE_ID, useValue: 'de=DE' }
      ]
    }).compileComponents()

    const translate = TestBed.inject(TranslateService)
    translate.setFallbackLang('en')
    configServiceSpy.getProperty.and.returnValue(Promise.resolve('en, de'))
  }))

  beforeEach(() => {
    userServiceSpy.hasPermission.calls.reset()
    userServiceSpy.hasPermission.and.returnValue(Promise.resolve(true))
    fixture = TestBed.createComponent(LocaleTimezoneComponent)
    component = fixture.componentInstance
    fixture.detectChanges()
  })

  describe('initialize', () => {
    it('should create', waitForAsync(async () => {
      await fixture.whenStable()
      expect(component).toBeTruthy()
      expect(component.locale).toBe('en')
      expect(component.timezone).toBe('Europe/Berlin')

      expect(component.editLanguage).toBe(true)
      expect(component.editTimezone).toBe(true)
      expect(component.timeZones.length).toBeGreaterThan(0)
    }))
  })

  describe('on changes', () => {
    it('should fill form', () => {
      component.localeInput = 'gb'
      component.timezoneInput = 'Europe/Paris'

      component.ngOnChanges()

      expect(component.formGroup.get('locale')?.value).toEqual(component.localeInput)
      expect(component.formGroup.get('timezone')?.value).toEqual(component.timezoneInput)
    })

    it('should using default languages', waitForAsync(async () => {
      configServiceSpy.getProperty.and.returnValue(Promise.resolve(null))

      component.ngOnChanges()
      await fixture.whenStable()

      expect(component.localeSelectItems).toEqual(defaultLanguageItems)
    }))

    it('should fallback to default languages when getProperty throws', waitForAsync(async () => {
      const errorResponse = new Error('configuration failure')
      configServiceSpy.getProperty.and.returnValue(Promise.reject(errorResponse))
      const consoleErrorSpy = spyOn(console, 'error')

      component.ngOnChanges()
      await fixture.whenStable()

      expect(component.localeSelectItems).toEqual(defaultLanguageItems)
      expect(consoleErrorSpy).toHaveBeenCalledWith('getProperty TKIT_SUPPORTED_LANGUAGES', errorResponse)
    }))
  })

  it('should saveLocale', () => {
    component.localeInput = 'gb'
    component.timezoneInput = 'Europe/Paris'
    component.ngOnChanges()
    component.saveLocale()

    expect(component.locale).toEqual('gb')
    expect(component.changedLanguage).toEqual(true)
  })

  it('should saveTimezone', () => {
    component.timezoneInput = 'Europe/Paris'
    component.ngOnChanges()
    component.saveTimezone()

    expect(component.timezone).toEqual('Europe/Paris')
    expect(component.changedTimezone).toEqual(true)
  })

  it('should applyChange', () => {
    spyOn(component.applyChanges, 'emit')

    component.ngOnChanges()
    component.applyChange()

    expect(component.applyChanges.emit).toHaveBeenCalled()
  })

  it('should emit formGroup value on saveTimezone', () => {
    const timezoneRefreshButtonDebugEl = fixture.debugElement.query(By.css('#up_account_timezone_refresh'))
    expect(timezoneRefreshButtonDebugEl).toBeNull()

    const localeTimezoneChangeSpy = spyOn(component.timezoneChange, 'emit')
    const localeTimezoneValue = {
      locale: 'en',
      timezone: 'Europe/Warsaw'
    }
    component.formGroup.patchValue(localeTimezoneValue)

    component.saveTimezone()
    fixture.detectChanges()

    expect(component.timezone).toBe(localeTimezoneValue.timezone)
    expect(localeTimezoneChangeSpy).toHaveBeenCalled()
    expect(component.changedTimezone).toBeTrue()
  })
})

describe('LocaleTimezoneComponent Error', () => {
  let component: LocaleTimezoneComponent
  let fixture: ComponentFixture<LocaleTimezoneComponent>

  const configServiceSpy = jasmine.createSpyObj(ConfigurationService, ['getProperty'])
  const userServiceSpy = { hasPermission: jasmine.createSpy('hasPermission').and.returnValue(true) }
  const localeAndTimezoneServiceSpy = { getTimezoneData: jasmine.createSpy('getTimezoneData').and.returnValue(of({})) }

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      imports: [LocaleTimezoneComponent],
      schemas: [NO_ERRORS_SCHEMA],
      providers: [
        provideHttpClientTesting(),
        provideHttpClient(),
        { provide: ConfigurationService, useValue: configServiceSpy },
        { provide: UserService, useValue: userServiceSpy },
        { provide: LocalAndTimezoneService, useValue: localeAndTimezoneServiceSpy },
        { provide: LOCALE_ID, useValue: 'de=DE' }
      ]
    })
      .overrideComponent(LocaleTimezoneComponent, {
        set: {
          template: '',
          imports: []
        }
      })
      .compileComponents()
    configServiceSpy.getProperty.and.returnValue(Promise.resolve('en, de'))
  }))

  beforeEach(() => {
    fixture = TestBed.createComponent(LocaleTimezoneComponent)
    component = fixture.componentInstance
    fixture.detectChanges()
  })

  afterEach(() => {
    userServiceSpy.hasPermission.calls.reset()
    userServiceSpy.hasPermission.and.returnValue(true)
  })

  it('should throw a timezone error', () => {
    const errorResponse = { status: 404, statusText: 'Not Found' }
    localeAndTimezoneServiceSpy.getTimezoneData.and.returnValue(throwError(() => errorResponse))
    spyOn(console, 'error')
    fixture = TestBed.createComponent(LocaleTimezoneComponent)
    component = fixture.componentInstance
    fixture.detectChanges()

    expect(component.timeZones).toEqual([])
    expect(console.error).toHaveBeenCalledWith('getTimezoneData', errorResponse)
  })
})
