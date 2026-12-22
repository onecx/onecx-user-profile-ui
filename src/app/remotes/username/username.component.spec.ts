import { TestBed, waitForAsync } from '@angular/core/testing'
import { ReplaySubject, firstValueFrom } from 'rxjs'
import { TranslateService } from '@ngx-translate/core'

import { UserService } from '@onecx/angular-integration-interface'
import { UserServiceMock, provideUserServiceMock } from '@onecx/angular-integration-interface/mocks'
import { provideTranslateTestingService } from '@onecx/angular-testing'
import { REMOTE_COMPONENT_CONFIG, RemoteComponentConfig, TranslationConnectionService } from '@onecx/angular-utils'
import { UserProfile } from '@onecx/integration-interface'

import { OneCXUsernameComponent } from './username.component'

const profile: UserProfile = {
  userId: '123',
  person: {
    displayName: 'OneCX Admin'
  }
}

describe('OneCXUsernameComponent', () => {
  let mockUserService: UserServiceMock
  const rcConfigSubject = new ReplaySubject<RemoteComponentConfig>(1)
  const defaultRCConfig = {
    productName: 'prodName',
    appId: 'appId',
    baseUrl: 'base',
    permissions: ['permission']
  }
  rcConfigSubject.next(defaultRCConfig)

  function setUp() {
    const fixture = TestBed.createComponent(OneCXUsernameComponent)
    const component = fixture.componentInstance
    fixture.detectChanges()
    return { fixture, component }
  }

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      imports: [OneCXUsernameComponent],
      providers: [
        provideUserServiceMock(),
        provideTranslateTestingService({
          de: require('src/assets/i18n/de.json'),
          en: require('src/assets/i18n/en.json')
        }),
        { provide: TranslationConnectionService, useValue: {} },
        { provide: REMOTE_COMPONENT_CONFIG, useValue: rcConfigSubject }
      ]
    }).compileComponents()

    const translate = TestBed.inject(TranslateService)
    translate.setFallbackLang('en')
    mockUserService = TestBed.inject(UserService) as unknown as UserServiceMock
    mockUserService.profile$.publish(profile)
  }))

  describe('initialize', () => {
    it('should create', async () => {
      const { component } = await setUp()
      expect(component).toBeTruthy()
    })

    it('should call ocxInitRemoteComponent with the correct config', async () => {
      const { component } = await setUp()
      const mockConfig: RemoteComponentConfig = defaultRCConfig

      component.ocxRemoteComponentConfig = mockConfig

      const rcConfigValue = await firstValueFrom(rcConfigSubject)
      expect(rcConfigValue).toEqual(mockConfig)
    })
  })

  describe('username', () => {
    it('should show username', async () => {
      mockUserService.profile$.publish(profile as UserProfile)

      const { component } = await setUp()

      const username = await firstValueFrom(component.username$)
      expect(username).toEqual('OneCX Admin')
    })

    it('should have empty username', async () => {
      const profile = { person: { displayName: '' } } as UserProfile
      mockUserService.profile$.publish(profile)

      const { component } = await setUp()

      const username = await firstValueFrom(component.username$)

      expect(username).toEqual('')
    })
  })
})
