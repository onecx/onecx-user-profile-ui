import { NO_ERRORS_SCHEMA } from '@angular/core'
import { ComponentFixture, TestBed } from '@angular/core/testing'
import { provideHttpClient } from '@angular/common/http'
import { provideHttpClientTesting } from '@angular/common/http/testing'
import { ActivatedRoute, provideRouter } from '@angular/router'
import { TranslateService } from '@ngx-translate/core'
import { BehaviorSubject, of, throwError } from 'rxjs'

import { DataSortDirection, PortalDialogService, RowListGridData } from '@onecx/angular-accelerator'
import { PortalMessageService, UserService } from '@onecx/angular-integration-interface'
import { provideTranslateTestingService } from '@onecx/angular-testing'

import { UserProfile, UserProfileAdminAPIService, UserProfilePageResult } from 'src/app/shared/generated'
import { ProfileSearchComponent } from './profile-search.component'

const userProfile1: UserProfile = {
  id: 'id1',
  modificationCount: 27,
  creationDate: '2024-04-24T09:36:40.439905Z',
  creationUser: '359298f8-716e-459b-8962-7669bcb1faa7',
  modificationDate: '2024-04-25T16:14:08.961755Z',
  modificationUser: '359298f8-716e-459b-8962-7669bcb1faa7',
  userId: 'userId1',
  identityProvider: 'keycloak',
  identityProviderId: '',
  organization: '',
  person: {
    firstName: 'Admin',
    lastName: 'Keycloak',
    displayName: 'Admin Keycloak',
    email: 'onecx@gm.com'
  },
  accountSettings: {
    modificationCount: 27,
    hideMyProfile: false,
    locale: '',
    timezone: ''
  }
}
const userProfile2: UserProfile = {
  id: 'id2',
  modificationCount: 0,
  creationDate: '2024-04-03T13:25:48.378482Z',
  creationUser: '8472e391-4c11-49c2-8df0-100ec571c7fa',
  modificationDate: '2024-04-03T13:25:48.378482Z',
  modificationUser: '8472e391-4c11-49c2-8df0-100ec571c7fa',
  userId: 'userId2',
  identityProvider: 'keycloak',
  identityProviderId: '',
  organization: '',
  person: {
    firstName: 'Max',
    lastName: 'Admin',
    displayName: 'Max Admin',
    email: 'onecx@gm.com'
  },
  accountSettings: {
    modificationCount: 27,
    hideMyProfile: false,
    locale: '',
    timezone: ''
  }
}
const userProfilepageResult: UserProfilePageResult = {
  totalElements: 5,
  number: 0,
  size: 10,
  totalPages: 1,
  stream: [userProfile1, userProfile2]
}

describe('ProfileSearchComponent', () => {
  let component: ProfileSearchComponent
  let fixture: ComponentFixture<ProfileSearchComponent>
  let activatedRoute: ActivatedRoute

  const apiServiceSpy = {
    searchUserProfile: jasmine.createSpy('searchUserProfile').and.returnValue(of({}))
  }
  const msgServiceSpy = jasmine.createSpyObj<PortalMessageService>('PortalMessageService', ['success', 'error', 'info'])
  const mockUserService = {
    lang$: { getValue: jasmine.createSpy('getValue') },
    hasPermission: jasmine.createSpy('hasPermission').and.returnValue(true)
  }
  const mockDialogService = { openDialog: jasmine.createSpy('openDialog').and.returnValue(of({})) }

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ProfileSearchComponent],
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        provideTranslateTestingService({
          de: require('src/assets/i18n/de.json'),
          en: require('src/assets/i18n/en.json')
        }),
        provideRouter([{ path: '', component: ProfileSearchComponent }]),
        { provide: UserProfileAdminAPIService, useValue: apiServiceSpy },
        { provide: PortalMessageService, useValue: msgServiceSpy },
        { provide: UserService, useValue: mockUserService },
        { provide: PortalDialogService, useValue: mockDialogService }
      ],
      schemas: [NO_ERRORS_SCHEMA]
    })
      .overrideComponent(ProfileSearchComponent, {
        set: {
          template: '',
          imports: []
        }
      })
      .compileComponents()

    const translate = TestBed.inject(TranslateService)
    translate.setFallbackLang('en')
  })

  beforeEach(async () => {
    fixture = TestBed.createComponent(ProfileSearchComponent)
    component = fixture.componentInstance
    fixture.detectChanges()
    await fixture.whenStable()
    activatedRoute = TestBed.inject(ActivatedRoute)
  })

  afterEach(() => {
    msgServiceSpy.success.calls.reset()
    msgServiceSpy.error.calls.reset()
    apiServiceSpy.searchUserProfile.calls.reset()
    mockUserService.lang$.getValue.and.returnValue('de')
    mockUserService.hasPermission.and.returnValue(true)
    apiServiceSpy.searchUserProfile.and.returnValue(of({}) as any)
  })

  it('should create', () => {
    expect(component).toBeTruthy()
  })

  describe('actions', () => {
    it('should perform page actions', () => {
      spyOn(component, 'onDetail')
      component.additionalActions[0].callback!({})
      expect(component.onDetail).toHaveBeenCalled()
      expect(component.additionalActions[0].permission).toEqual('USERPROFILE#ADMIN_EDIT')

      spyOn(component, 'onUserPermissions')
      component.additionalActions[1].callback!({})
      expect(component.onUserPermissions).toHaveBeenCalled()

      spyOn(component, 'onDelete')
      component.additionalActions[2].callback!({})
      expect(component.onDelete).toHaveBeenCalled()

      expect(component.hasEditPermission).toBeTrue()
      component.hasEditPermission = false
      component.prepareActionButtons()
      expect(component.additionalActions[0].permission).toEqual('USERPROFILE#ADMIN_VIEW')
    })

    it('should not set array for table actions if user does not have view permissions', () => {
      component.additionalActions = []
      component.hasViewPermission = false

      component.prepareActionButtons()

      expect(component.additionalActions).toEqual([])
    })
  })

  describe('simple searching', () => {
    it('should search user profiles - successfully found', () => {
      apiServiceSpy.searchUserProfile.and.returnValue(
        of({ stream: userProfilepageResult.stream } as UserProfilePageResult)
      )

      component.onSearch()

      if (userProfilepageResult.stream) {
        expect(component.resultData$.getValue()?.length).toEqual(userProfilepageResult.stream.length)
        expect(component.resultData$.getValue()?.at(0)?.['firstName']).toEqual(userProfile1?.person?.firstName)
        expect(component.resultData$.getValue()?.at(1)?.['firstName']).toEqual(userProfile2.person?.firstName)
      }
      expect(apiServiceSpy.searchUserProfile).toHaveBeenCalled()
    })

    it('should omit empty form values before calling the API', () => {
      component.criteriaGroup.patchValue({
        firstName: 'John',
        lastName: 'Doe',
        email: 'john@example.com',
        userId: 'user-1'
      })

      component.onSearch()
      expect(apiServiceSpy.searchUserProfile.calls.mostRecent().args[0]).toEqual({
        userPersonCriteria: {
          firstName: 'John',
          lastName: 'Doe',
          email: 'john@example.com',
          userId: 'user-1'
        }
      })

      component.criteriaGroup.patchValue({
        firstName: '',
        lastName: '',
        email: '',
        userId: ''
      })

      component.onSearch()
      expect(apiServiceSpy.searchUserProfile.calls.mostRecent().args[0]).toEqual({
        userPersonCriteria: {}
      })
    })

    it('should search user profiles - successful empty stream ', () => {
      apiServiceSpy.searchUserProfile.and.returnValue(of({ stream: [] } as UserProfilePageResult))

      component.onSearch()
      expect(component.resultData$.getValue()?.length).toEqual(0)

      expect(apiServiceSpy.searchUserProfile).toHaveBeenCalled()
      expect(msgServiceSpy.success).toHaveBeenCalledWith({
        summaryKey: 'ACTIONS.SEARCH.MESSAGE.SUCCESS',
        detailKey: 'ACTIONS.SEARCH.MESSAGE.NO_PROFILES'
      })
    })

    it('should search user profiles failed', () => {
      const errorResponse = { status: 403, statusText: 'No permission' }
      apiServiceSpy.searchUserProfile.and.returnValue(throwError(() => errorResponse))
      spyOn(console, 'error')

      component.onSearch()

      expect(apiServiceSpy.searchUserProfile).toHaveBeenCalled()
      expect(component.exceptionKey).toEqual('EXCEPTIONS.HTTP_STATUS_' + errorResponse.status + '.PROFILES')
      expect(console.error).toHaveBeenCalledWith('searchUserProfile', errorResponse)
    })

    it('should reset search criteria', () => {
      spyOn(component.criteriaGroup, 'reset')

      component.onResetCriteria()

      expect(component.criteriaGroup.reset).toHaveBeenCalled()
    })

    it('should restore criteria from query params and trigger search', () => {
      activatedRoute.snapshot.queryParams = {
        firstName: 'John',
        lastName: 'Doe',
        email: 'john@example.com',
        userId: 'user-1'
      }

      spyOn(component, 'onSearch')

      const restored = (component as any).restoreStateFromQueryParams()

      expect(restored).toBeTrue()
      expect(component.criteriaGroup.get('firstName')?.value).toBe('John')
      expect(component.criteriaGroup.get('lastName')?.value).toBe('Doe')
      expect(component.criteriaGroup.get('email')?.value).toBe('john@example.com')
      expect(component.criteriaGroup.get('userId')?.value).toBe('user-1')
      expect(component.onSearch).toHaveBeenCalled()
    })
  })

  /**
   * UI EVENTS
   */
  describe('filtering', () => {
    it('should map sorted event data to sort state', () => {
      component.onSorted({ sortColumn: 'lastName', sortDirection: DataSortDirection.ASCENDING })

      expect(component.sortField).toEqual('lastName')
      expect(component.sortDirection).toEqual(DataSortDirection.ASCENDING)
    })

    it('should map layout and displayed columns events', () => {
      component.onDataViewLayoutChange('table')
      component.onDisplayedColumnKeysChange(['firstName', 'lastName'])

      expect(component.layout).toEqual('table')
      expect(component.displayedColumnKeys).toEqual(['firstName', 'lastName'])
    })

    it('should filter table data with global filter input', () => {
      apiServiceSpy.searchUserProfile.and.returnValue(
        of({ stream: userProfilepageResult.stream } as UserProfilePageResult)
      )

      component.onSearch()
      component.onGlobalFilter('max')

      expect(component.tableFilter).toEqual('max')
      expect(component.resultData$.getValue()).toHaveSize(1)
      expect(component.resultData$.getValue()[0]?.['firstName']).toEqual('Max')
    })

    it('should treat undefined global filter value as empty string', () => {
      apiServiceSpy.searchUserProfile.and.returnValue(
        of({ stream: userProfilepageResult.stream } as UserProfilePageResult)
      )

      component.onSearch()
      component.onGlobalFilter(undefined as unknown as string)

      expect(component.tableFilter).toEqual('')
      expect(component.resultData$.getValue()).toHaveSize(2)
    })

    it('should filter rows by numeric values', () => {
      ;(component as any).allResultData = [
        {
          id: 'id-number',
          firstName: null,
          lastName: null,
          email: null,
          userId: 12345,
          tenantId: null,
          person: { displayName: null }
        },
        {
          id: 'id-text',
          firstName: 'Admin',
          lastName: null,
          email: null,
          userId: 'user-text',
          tenantId: null,
          person: { displayName: null }
        }
      ]

      component.onGlobalFilter('12345')

      expect(component.resultData$.getValue()).toHaveSize(1)
      expect(component.resultData$.getValue()[0]?.['id']).toEqual('id-number')
    })

    it('should filter rows by boolean values and ignore unsupported object values', () => {
      ;(component as any).allResultData = [
        {
          id: 'id-bool',
          firstName: null,
          lastName: null,
          email: null,
          userId: null,
          tenantId: true,
          person: { displayName: null }
        },
        {
          id: 'id-object',
          firstName: null,
          lastName: null,
          email: null,
          userId: null,
          tenantId: null,
          person: { displayName: { value: 'Admin' } }
        }
      ]

      component.onGlobalFilter('true')

      expect(component.resultData$.getValue()).toHaveSize(1)
      expect(component.resultData$.getValue()[0]?.['id']).toEqual('id-bool')

      component.onGlobalFilter('admin')

      expect(component.resultData$.getValue()).toHaveSize(0)
    })

    it('should clear global filter and restore full table data', () => {
      apiServiceSpy.searchUserProfile.and.returnValue(
        of({ stream: userProfilepageResult.stream } as UserProfilePageResult)
      )
      const input = document.createElement('input')
      input.value = 'max'

      component.onSearch()
      component.onGlobalFilter('max')
      component.onClearGlobalFilter(input)

      expect(component.tableFilter).toEqual('')
      expect(input.value).toEqual('')
      expect(component.resultData$.getValue()).toHaveSize(2)
    })
  })

  describe('detail', () => {
    it('should display detail dialog', () => {
      const mockEvent = {
        id: 'id',
        userId: 'userId',
        'person.displayName': 'person.displayName',
        imagePath: ''
      } as RowListGridData

      component.onDetail(mockEvent)

      expect(component.userProfile).toEqual({
        id: 'id',
        userId: 'userId',
        person: { displayName: 'person.displayName' }
      })
      expect(component.displayPersonalDataDialog).toBeTrue()
    })

    it('should close detail dialog', () => {
      component.displayPersonalDataDialog = true

      component.onCloseDetail()

      expect(component.displayPersonalDataDialog).toBeFalse()
    })
  })

  describe('onUserPermission', () => {
    it('should display permission dialog', () => {
      mockDialogService.openDialog.and.returnValue(of({}))
      const mockEvent = {
        id: 'id',
        userId: 'userId',
        'person.displayName': 'displayName',
        imagePath: ''
      } as any

      component.onUserPermissions(mockEvent)

      expect(mockDialogService.openDialog).toHaveBeenCalled()
    })
  })

  describe('delete dialog', () => {
    it('should open dialogue and set userProfile when id match', () => {
      const mockEvent = {
        id: 'id',
        userId: 'uid2',
        'person.displayName': 'person.displayName',
        imagePath: ''
      } as any
      const mockResults: any = [
        { id: '123', userId: 'uid1', person: {}, imagePath: '' },
        { id: 'id', userId: 'uid2', person: {}, imagePath: '' }
      ]
      component.resultData$ = new BehaviorSubject(mockResults)

      component.onDelete(mockEvent)

      expect(component.userProfile).toEqual({ id: 'id', userId: 'uid2', person: {} })
      expect(component.displayDeleteDialog).toBeTrue()
    })

    it('should not open dialogue and set userProfile when id does not match', () => {
      const mockEvent = {
        id: 'id',
        userId: 'userId',
        'person.displayName': 'person.displayName',
        imagePath: ''
      } as any
      const mockResults: any = [
        { id: '123', userId: 'uid1', person: {}, imagePath: '' },
        { id: '456', userId: 'uid2', person: {}, imagePath: '' }
      ]
      component.resultData$ = new BehaviorSubject(mockResults)
      component.userProfile = undefined

      component.onDelete(mockEvent)

      expect(component.userProfile).toBeUndefined()
      expect(component.displayDeleteDialog).toBeFalse()
    })
  })

  describe('delete dialog lifecycle', () => {
    it('should hide the delete dialog and clear the selected profile', () => {
      component.userProfile = userProfile1
      component.displayDeleteDialog = true

      component.onProfileDeleteHideDialog()

      expect(component.userProfile).toBeUndefined()
      expect(component.displayDeleteDialog).toBeFalse()
    })

    it('should not clear state when already closed', () => {
      component.onProfileDeleteHideDialog()

      expect(component.userProfile).toBeUndefined()
      expect(component.displayDeleteDialog).toBeFalse()
    })

    it('should refresh the search results when the delete dialog signals completion', () => {
      spyOn(component, 'onSearch')

      component.onProfileDeleteDone()

      expect(component.onSearch).toHaveBeenCalled()
    })
  })

  /**
   * Language tests
   */
  describe('various', () => {
    it('should set a German date format', () => {
      expect(component.dateFormat).toEqual('dd.MM.yyyy HH:mm')
    })

    it('should set default date format', () => {
      mockUserService.lang$.getValue.and.returnValue('en')
      fixture = TestBed.createComponent(ProfileSearchComponent)
      component = fixture.componentInstance
      fixture.detectChanges()
      expect(component.dateFormat).toEqual('M/d/yy, h:mm a')
    })
  })
})
