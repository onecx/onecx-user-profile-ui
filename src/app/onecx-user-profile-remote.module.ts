import { provideHttpClient, withInterceptorsFromDi } from '@angular/common/http'
import { DoBootstrap, Injector, NgModule, inject, provideAppInitializer } from '@angular/core'
import { BrowserAnimationsModule } from '@angular/platform-browser/animations'
import { RouterModule, Routes, Router } from '@angular/router'
import { provideMissingTranslationHandler, provideTranslateLoader, provideTranslateService } from '@ngx-translate/core'

import { AngularAcceleratorModule, providePortalDialogService } from '@onecx/angular-accelerator'
import { AngularAuthModule } from '@onecx/angular-auth'
import { AppStateService, ConfigurationService } from '@onecx/angular-integration-interface'
import { SLOT_SERVICE, SlotService } from '@onecx/angular-remote-components'
import {
  MultiLanguageMissingTranslationHandler,
  OnecxTranslateLoader,
  providePermissionService,
  provideTranslationConnectionService,
  provideTranslationPathFromMeta
} from '@onecx/angular-utils'
import { provideThemeConfig } from '@onecx/angular-utils/theme/primeng'
import { createAppEntrypoint, initializeRouter, startsWith } from '@onecx/angular-webcomponents'

import { Configuration } from './shared/generated'
import { AppEntrypointComponent } from './app-entrypoint.component'
import { LabelResolver } from './shared/label.resolver'
import { apiConfigProvider } from './shared/apiConfigProvider.utils'

const routes: Routes = [
  {
    matcher: startsWith(''),
    loadChildren: () => import('./user-profile/user-profile.module').then((m) => m.UserProfileModule)
  }
]
@NgModule({
  imports: [
    AppEntrypointComponent,
    AngularAcceleratorModule,
    AngularAuthModule,
    BrowserAnimationsModule,
    RouterModule.forRoot(routes)
  ],
  providers: [
    LabelResolver,
    ConfigurationService,
    { provide: Configuration, useFactory: apiConfigProvider, deps: [Injector] },
    { provide: SLOT_SERVICE, useExisting: SlotService },
    provideAppInitializer(() => {
      const router = inject(Router)
      const appStateService = inject(AppStateService)
      return initializeRouter(router, appStateService)()
    }),
    provideHttpClient(withInterceptorsFromDi()),
    providePermissionService(),
    providePortalDialogService(),
    provideThemeConfig(),
    provideTranslationConnectionService(),
    provideTranslationPathFromMeta(import.meta.url, 'assets/i18n/'),
    provideTranslateService({
      defaultLanguage: 'en',
      loader: provideTranslateLoader(OnecxTranslateLoader),
      missingTranslationHandler: provideMissingTranslationHandler(MultiLanguageMissingTranslationHandler)
    })
  ]
})
export class OneCXUserProfileModule implements DoBootstrap {
  private readonly injector = inject(Injector)

  ngDoBootstrap(): void {
    createAppEntrypoint(AppEntrypointComponent, 'ocx-user-profile-component', this.injector)
  }
}
