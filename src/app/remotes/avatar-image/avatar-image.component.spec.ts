import { TestBed } from '@angular/core/testing'
import { provideHttpClient } from '@angular/common/http'
import { provideHttpClientTesting } from '@angular/common/http/testing'
import { TranslateService } from '@ngx-translate/core'
import { ReplaySubject } from 'rxjs'

import { provideTranslateTestingService } from '@onecx/angular-testing'
import { REMOTE_COMPONENT_CONFIG, RemoteComponentConfig } from '@onecx/angular-utils'

import { UserAvatarAPIService } from 'src/app/shared/generated'
import { OneCXAvatarImageComponent } from './avatar-image.component'

describe('OneCXAvatarImageComponent', () => {
  let baseUrlSubject: ReplaySubject<RemoteComponentConfig>
  const userAvatarAPIServiceSpy = jasmine.createSpyObj<UserAvatarAPIService>('UserAvatarAPIService', ['configuration'])

  function setUp() {
    const fixture = TestBed.createComponent(OneCXAvatarImageComponent)
    const component = fixture.componentInstance
    fixture.detectChanges()
    return { fixture, component }
  }

  beforeEach(() => {
    baseUrlSubject = new ReplaySubject<RemoteComponentConfig>(1)
    TestBed.configureTestingModule({
      imports: [OneCXAvatarImageComponent],
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        provideTranslateTestingService({
          de: require('src/assets/i18n/de.json'),
          en: require('src/assets/i18n/en.json')
        }),
        { provide: REMOTE_COMPONENT_CONFIG, useValue: baseUrlSubject },
        { provide: UserAvatarAPIService, useValue: userAvatarAPIServiceSpy }
      ]
    }).compileComponents()

    const translate = TestBed.inject(TranslateService)
    translate.setFallbackLang('en')
    baseUrlSubject.next({ baseUrl: 'base_url' } as RemoteComponentConfig)
  })

  describe('initialize', () => {
    it('should create', () => {
      const { component } = setUp()

      expect(component).toBeTruthy()
    })

    it('should initialize remote component', (done: DoneFn) => {
      const { component } = setUp()
      const config = { baseUrl: 'base_url' } as RemoteComponentConfig

      component.ocxInitRemoteComponent(config)

      baseUrlSubject.asObservable().subscribe((item) => {
        expect(item).toEqual(config)
        done()
      })
    })

    it('should call ocxInitRemoteComponent with the correct config', () => {
      const { component } = setUp()
      const mockConfig: RemoteComponentConfig = {
        appId: 'appId',
        productName: 'prodName',
        permissions: ['permission'],
        baseUrl: 'base'
      }
      spyOn(component, 'ocxInitRemoteComponent')

      component.ocxRemoteComponentConfig = mockConfig

      expect(component.ocxInitRemoteComponent).toHaveBeenCalledWith(mockConfig)
    })

    it('should set imagePath to placeholder onImageError', (done) => {
      const { component } = setUp()
      const config = { baseUrl: 'base_url' } as RemoteComponentConfig

      component.ocxInitRemoteComponent(config)

      component.onImageError()
      expect(component.imagePath$).toBeDefined()

      component.imagePath$?.subscribe((res) => {
        expect(res).toEqual(component.placeHolderPath)
        done()
      })
    })

    it('should emit image loaded', () => {
      const { component } = setUp()
      spyOn(component.imageLoaded, 'emit')

      component.onImageLoad()

      expect(component.imageLoaded.emit).toHaveBeenCalled()
    })
  })

  describe('avatar', () => {
    it('should use correct image path', (done) => {
      const { component } = setUp()

      // default image type is small
      component.imagePath$?.subscribe((url) => {
        expect(url).toEqual('http://onecx-user-profile-bff:8080/userProfile/me/avatar?refType=small')
        done()
      })
    })
  })
})
