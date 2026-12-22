import { NO_ERRORS_SCHEMA } from '@angular/core'
import { ComponentFixture, fakeAsync, flushMicrotasks, TestBed, waitForAsync } from '@angular/core/testing'
import { provideHttpClient } from '@angular/common/http'
import { provideHttpClientTesting } from '@angular/common/http/testing'
import { TranslateService } from '@ngx-translate/core'
import { of } from 'rxjs'
import * as countriesInfo from 'i18n-iso-countries'

import { PortalMessageService, UserService } from '@onecx/angular-integration-interface'
import { provideTranslateTestingService } from '@onecx/angular-testing'

import { PhoneType, UserProfile, UserPerson } from 'src/app/shared/generated'
import { PersonalDataComponent } from './personal-data.component'

describe('PersonalDataComponent', () => {
  let component: PersonalDataComponent
  let fixture: ComponentFixture<PersonalDataComponent>

  const defaultPerson: UserPerson = {
    firstName: 'John',
    lastName: 'Doe',
    displayName: 'John Doe Display Name',
    email: 'john.doe@example.com',
    address: {
      street: 'Candy Lane',
      streetNo: '12',
      city: 'Candy Town',
      postalCode: '80243',
      country: 'GB'
    },
    phone: { type: PhoneType.Mobile, number: '123456789' }
  }
  const testPerson: UserPerson = {
    firstName: 'newName',
    lastName: 'newLastName',
    displayName: 'newDisplayName',
    email: 'newmail@example.com',
    address: {
      street: 'newStreet',
      streetNo: 'newStreetNo',
      city: 'newCity',
      postalCode: 'newCode',
      country: 'DE'
    },
    phone: { type: PhoneType.Mobile, number: '+00123456789' }
  }
  const defaultProfile: UserProfile = {
    id: 'id',
    userId: 'userId',
    tenantId: 'tenantId',
    identityProvider: 'keycloak',
    issuer: 'http://keycloak/realms/OneCX',
    person: defaultPerson
  }
  const messageServiceMock: jasmine.SpyObj<PortalMessageService> = jasmine.createSpyObj<PortalMessageService>(
    'PortalMessageService',
    ['success', 'error']
  )
  const countriesInfoMock = jasmine.createSpyObj('countriesInfo', ['registerLocale', 'getNames'])
  const userServiceSpy = {
    hasPermission: jasmine.createSpy('hasPermission').and.returnValue(of()),
    lang$: { getValue: jasmine.createSpy('getValue').and.returnValue('en') }
  }

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      imports: [PersonalDataComponent],
      schemas: [NO_ERRORS_SCHEMA],
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        provideTranslateTestingService({
          de: require('src/assets/i18n/de.json'),
          en: require('src/assets/i18n/en.json')
        }),
        { provide: PortalMessageService, useValue: messageServiceMock },
        { provide: UserService, useValue: userServiceSpy }
      ]
    })
      .overrideComponent(PersonalDataComponent, {
        set: {
          template: '',
          imports: []
        }
      })
      .compileComponents()

    const translate = TestBed.inject(TranslateService)
    translate.setFallbackLang('en')
    userServiceSpy.hasPermission.and.returnValue(true)

    countriesInfoMock.getNames.and.returnValue({
      DE: 'Germany',
      GB: 'United Kingdom',
      US: 'United States'
    })
  }))

  beforeEach(() => {
    fixture = TestBed.createComponent(PersonalDataComponent)
    component = fixture.componentInstance
    fixture.detectChanges()
  })

  it('should create', async () => {
    expect(component).toBeTruthy()
  })

  describe('initialize component: user mode', () => {
    it('should if person was provided then fill form and call createCountryList', () => {
      component.componentInUse = true
      component.userId = undefined
      component.userProfile = defaultProfile
      const spyCreateCountry = spyOn<any>(component, 'createCountryList').and.returnValue(Promise.resolve())

      fixture.detectChanges()
      component.ngOnChanges()

      expect(component.person?.phone).toEqual(component.formGroup?.value.phone)
      expect(spyCreateCountry).toHaveBeenCalled()
    })

    it('should log an error when createCountryList rejects', fakeAsync(() => {
      const error = new Error('country list failed')
      const consoleSpy = spyOn(console, 'error')
      component.componentInUse = true
      component.userId = undefined
      component.userProfile = defaultProfile
      spyOn<any>(component, 'createCountryList').and.returnValue(Promise.reject(error))

      fixture.detectChanges()
      component.ngOnChanges()
      flushMicrotasks()

      expect(consoleSpy).toHaveBeenCalledWith(error)
    }))

    it('should log an error when createCountryList fails', async () => {
      const error = new Error('country list failed')
      const consoleSpy = spyOn(console, 'error')
      const originalRegisterLocale = countriesInfo.registerLocale

      component.componentInUse = true
      component.userId = undefined
      component.userProfile = defaultProfile
      ;(countriesInfo as any).registerLocale = jasmine.createSpy('registerLocale').and.callFake(() => {
        throw error
      })

      await component['createCountryList']()

      expect(consoleSpy).toHaveBeenCalledWith(error)
      ;(countriesInfo as any).registerLocale = originalRegisterLocale
    })
  })

  describe('initialize component: admin mode', () => {
    it('should if person was provided then fill form and call createCountryList', () => {
      component.componentInUse = true
      component.userProfile = defaultProfile
      const spyCreateCountry = spyOn<any>(component, 'createCountryList').and.returnValue(Promise.resolve())

      fixture.detectChanges()
      component.ngOnChanges()

      expect(component.person?.phone).toEqual(component.formGroup?.value.phone)
      expect(spyCreateCountry).toHaveBeenCalled()
    })

    it('should if person was not provided then no form is filled and countries not filled', () => {
      component.componentInUse = true
      component.userId = undefined

      fixture.detectChanges()
      component.ngOnChanges()

      expect(component.person?.firstName).toBeUndefined()
      expect(component.formGroup?.value.phone).toEqual({ type: 'MOBILE', number: null })
      expect(component.countries).toEqual([])
    })

    it('should reset main objects used to fill the dialog in case dialog is not active or an exception occurs', () => {
      component.userId = 'uid'
      component.userProfile = defaultProfile
      component.componentInUse = false

      component.ngOnChanges()

      expect(component.person).toBeUndefined()
    })

    it('should reset main objects used to fill the dialog in case dialog is not active or an exception occurs', () => {
      component.userId = 'uid'
      component.userProfile = defaultProfile
      component.componentInUse = true
      component.exceptionKey = 'EXCEPTIONS.HTTP_STATUS_403.PROFILE'

      component.ngOnChanges()

      expect(component.person).toBeUndefined()
    })
  })

  describe('Manage address', () => {
    it('should change the Address when Address is not empty', () => {
      component.componentInUse = true
      component.userProfile = defaultProfile
      fixture.detectChanges()

      component.ngOnChanges()
      // change address
      component.onToggleAddressEdit()
      component.formGroup?.patchValue({ address: testPerson.address })

      fixture.detectChanges()
      component.updateAddress()

      // new address
      expect(component.person?.address).toEqual(testPerson.address)
      expect(component.formGroup?.get('address')?.disabled).toBeTrue()
    })

    it('should cancel the Address editing', () => {
      // initially the defaultPerson was filled into form
      component.componentInUse = true
      component.userProfile = defaultProfile
      fixture.detectChanges()
      component.ngOnChanges()
      // now change address
      component.onToggleAddressEdit()
      component.formGroup?.patchValue({ address: testPerson.address })

      fixture.detectChanges()
      component.onCancelAddressEdit()

      // old address
      expect(component.person?.address).toEqual(defaultPerson.address)
      expect(component.formGroup?.get('address')?.disabled).toBeTrue()
    })
  })

  describe('Manage Phone Number', () => {
    it('should change the phone number if not empty', () => {
      // initially the defaultPerson was filled into form
      component.componentInUse = true
      component.userProfile = defaultProfile
      fixture.detectChanges()

      component.ngOnChanges()
      // change phone number
      component.onTogglePhoneEdit()
      component.formGroup?.patchValue({ phone: testPerson.phone })

      fixture.detectChanges()
      component.updatePhone()

      expect(component.person?.phone).toEqual(testPerson.phone)
      expect(component.formGroup?.get('phone')?.disabled).toBeTrue()
    })

    it('should cancel the Phone editing', () => {
      // initially the defaultPerson was filled into form
      component.componentInUse = true
      component.userProfile = defaultProfile
      fixture.detectChanges()

      component.ngOnChanges()
      // change phone
      component.onTogglePhoneEdit()
      component.formGroup?.patchValue({ phone: testPerson.phone })

      fixture.detectChanges()
      component.onCancelPhoneEdit()

      // old address
      expect(component.person?.phone).toEqual(defaultPerson.phone)
      expect(component.formGroup?.get('phone')?.disabled).toBeTrue()
    })

    it('should set phone number to empty', () => {
      // initially the defaultPerson was filled into form
      component.componentInUse = true
      component.userProfile = defaultProfile
      fixture.detectChanges()

      component.ngOnChanges()
      // change phone number
      component.onTogglePhoneEdit()
      const phone = { type: PhoneType.Mobile, number: '' }
      component.formGroup?.patchValue({ phone: phone })

      fixture.detectChanges()
      component.updatePhone()

      // New phone number
      expect(component.person?.phone).toEqual(phone)
      expect(component.formGroup?.get('phone')?.disabled).toBeTrue()
    })

    it('should choose a landline phone number', () => {
      // initially the defaultPerson was filled into form
      component.componentInUse = true
      component.userProfile = defaultProfile
      fixture.detectChanges()

      component.ngOnChanges()
      // change phone number
      component.onTogglePhoneEdit()
      const phone = { type: PhoneType.Landline, number: '' }
      component.formGroup?.patchValue({ phone: phone })

      fixture.detectChanges()
      component.updatePhone()

      // New phone number
      expect(component.person?.phone).toEqual(phone)
      expect(component.formGroup?.get('phone')?.disabled).toBeTrue()
    })
  })
})
