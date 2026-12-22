# Coding Standards — onecx-user-profile-ui

This project is the OneCX user-profile micro-frontend. The standards below describe this repository's actual structure and conventions and are the source of truth for implementation decisions.

---

## Architecture

```text
src/
  app/
    app.module.ts                         # Root application module
    app.component.ts                      # Shell viewport component
    app-entrypoint.component.ts           # Router host entry point
    onecx-user-profile-remote.module.ts   # OneCX remote bootstrap module
    remotes/                              # Module Federation custom elements
      avatar-image/                       # Component, template, styles, tests, main and bootstrap entries
      language-switch/                    # Component, template, styles, tests, main and bootstrap entries
      username/                           # Component, tests, main and bootstrap entries
    shared/
      generated/                          # Generated OpenAPI API client; do not edit manually
      avatar/                             # Shared avatar component
      personal-data/                      # Shared personal-data component
      *.utils.ts                          # Shared utilities and resolvers
    user-profile/
      account-settings/
      layout-theme/
      locale-timezone/
      personal-data-user/
      privacy/
      profile-search/
      user-permissions/
  assets/
    api/                                  # OpenAPI specification
    i18n/                                 # Translation JSON
    images/
  environments/
```

The application uses Angular CLI configuration in `angular.json`; it is not an Nx project. Keep the existing root and feature NgModules where they are used, while implementing new UI components as standalone components.

### Generated API layer

`src/app/shared/generated/` is generated from the OpenAPI specification configured in `package.json`. Do not edit generated files by hand. Update the specification and run the project's `apigen` script when API generation is required.

### Remote components

Components under `src/app/remotes/` expose OneCX custom-element interfaces through their `*.component.main.ts` and `*.component.bootstrap.ts` entries. Preserve the required `@Input()` contract for remote configuration; do not replace those interface inputs with signal inputs.

---

## Angular 20 code style

- Use standalone components for new components and `ChangeDetectionStrategy.OnPush`.
- Prefer `inject()` for dependency injection in new code.
- Import only the standalone pipes, directives, and UI modules used by a component template.
- Do not add `CommonModule` or `BrowserModule` to standalone component imports. Import specific common directives or pipes as needed.
- Follow existing files when changing established code; do not perform unrelated migrations as part of a focused fix.
- Prefer typed code and avoid `any` unless an external API contract requires it.
- Use English for comments and documentation.

### Imports

Keep imports grouped in this order, with a blank line between groups:

1. Angular (`@angular/*`)
2. RxJS interop (`@angular/core/rxjs-interop`)
3. RxJS (`rxjs`)
4. Third-party packages (PrimeNG, ngx-translate, image compression, etc.)
5. OneCX (`@onecx/*`)
6. Local project imports (`src/app/*` or relative imports)

Combine imports from the same package and keep names alphabetized where practical.

### Component API and state

For new non-remote components, prefer the modern signal APIs:

| Decorator API            | Preferred API                        |
| ------------------------ | ------------------------------------ |
| `@Input()`               | `input<T>()` / `input.required<T>()` |
| `@Output() EventEmitter` | `output<T>()`                        |
| Paired input/output      | `model<T>()` / `model.required<T>()` |
| `@ViewChild()`           | `viewChild<T>()`                     |
| `@ViewChildren()`        | `viewChildren<T>()`                  |

Keep decorator inputs/outputs when required by OneCX remote/custom-element contracts or when maintaining an existing public API not in scope for migration.

- Use `signal<T>(initialValue)` for writable local state and `computed(() => ...)` for derived state; mark both `readonly`.
- Keep `computed()` pure: no side effects, signal writes, or DOM access.
- Use `effect()` for side effects that respond to signal changes; prefer effects without signal writes.
- Convert observables used by templates to signals with `toSignal()` where this fits the surrounding component. Existing async-pipe patterns may be retained when changing unrelated code.

### Observables and subscriptions

- Use `takeUntilDestroyed(this.destroyRef)` for subscriptions that need explicit cleanup.
- Prefer a `Subject` plus `switchMap` for cancellable requests rather than a manually managed `Subscription`.
- Single-emission HTTP calls may subscribe directly without extra teardown.
- Do not introduce `@UntilDestroy()` from `@ngneat/until-destroy`; use Angular lifecycle interop.
- Use `EventEmitter` only for `@Output()` or an external integration contract; use `Subject` for internal event streams.

### Templates and styling

- For new template code, prefer `@if`, `@for`, and `@switch`; do not introduce new `*ngIf`, `*ngFor`, or `*ngSwitch` usage.
- Extract multi-part conditions into clearly named state when it improves readability.
- Bind signal values by invoking them, for example `[value]="selectedValue()"`.
- Use the existing PrimeNG, PrimeFlex, and OneCX style conventions; avoid `::ng-deep` overrides of PrimeNG internals.
- Give interactive elements stable IDs and accessible labels/tooltips consistent with adjacent UI.

### OneCX and PrimeNG

- Use `PortalMessageService` from `@onecx/angular-integration-interface` for user-visible notifications.
- Do not add `ToastModule` or `<p-toast>`; the portal shell owns the global toast outlet.
- Do not re-add `BrowserAnimationsModule` or `provideAnimations()` as a workaround for tests. Use `provideNoopAnimations()` in relevant tests.
- Follow the existing OneCX permission and API conventions in the relevant user-profile feature before adding new behavior.

---

## Testing standards — Karma and Jasmine

- Keep Karma + Jasmine. Do not replace them with Jest or add Jest dependencies.
- Require 100% statement, branch, function, and line coverage for new or changed code.
- Use `TestBed.createComponent()` and the real component template. Do not use shallow rendering, `NO_ERRORS_SCHEMA`, or `overrideComponent({ set: { template: '' } })`.
- Configure dependencies explicitly with typed mocks or Jasmine spies. Use `TestBed.providers` for root-scoped dependencies; use `overrideComponent(..., { add: { providers: [...] } })` when the component's injector/provider scope means the root test provider is not the dependency instance resolved by the component.
- Configure HTTP testing with `provideHttpClient()` and `provideHttpClientTesting()` where needed. Flush or explicitly match requests before verifying `HttpTestingController`.
- Use `provideTranslateTestingService()` with translations from `src/assets/i18n` and set the intended fallback language.
- Add `provideNoopAnimations()` and `providePermissionService()` to tests that render components relying on PrimeNG animations or OneCX permissions.
- Reset spy calls and restore default mock return values before creating the fixture for each test.
- Set signal inputs with `fixture.componentRef.setInput('name', value)` and call `fixture.detectChanges()`.
- Prefer `fixture.detectChanges()` over `TestBed.flushEffects()` in zone-based tests.
- Use native `async`/`await` and `await fixture.whenStable()` for asynchronous test behavior. Avoid `fakeAsync`/`tick()` in new tests unless the existing behavior requires them.
- Test one behavior per `it()` and name tests `should <behavior> when <condition>`.
- Verify a method/property exists in the source before writing a test for it; assert observable results and user-visible outcomes rather than internal implementation details when practical.
- Use Jasmine APIs such as `jasmine.createSpyObj()`, `spyOn()`, and typed `useValue` mocks.

---

## Validation

Use the existing project scripts and Angular CLI targets:

- `npm run build`
- `npm run lint`
- `npm run test -- --watch=false --code-coverage`

When running Karma tests in the configured WSL environment, export `CHROME_BIN="/mnt/c/Program Files/Google/Chrome/Application/chrome.exe"` before the test command. Do not change project test configuration merely to work around an unset local browser path.
