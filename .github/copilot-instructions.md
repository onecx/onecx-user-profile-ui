# Copilot Instructions — onecx-user-profile-ui

All code changes and architectural decisions must follow the project [coding_standards.md](../coding_standards.md), which is the detailed source of truth for this repository.

## Project overview

- Angular 20 OneCX user-profile micro-frontend with standalone UI components and OnPush change detection.
- Existing root/feature NgModules remain in use; do not introduce unrelated architectural migrations.
- Testing framework: Karma + Jasmine. Do not replace it with Jest or add Jest dependencies.
- The application uses Angular CLI configuration in `angular.json`; do not assume this repository is an Nx project.

## Before changing code

- Read `package.json` and `angular.json` before making project or dependency changes.
- Follow the existing implementation style and check a relevant in-repository example before adding a new pattern.
- After changing a component, inspect its template, spec, and usages of its public API.
- Remove unused imports only after verifying they are not needed by the template.
- Explain breaking changes before making them.
- Use English for comments and documentation.

## Core implementation rules

- Make new UI components standalone and use `ChangeDetectionStrategy.OnPush`.
- Prefer `inject()` for dependency injection.
- Use Angular signal APIs for new local component state and inputs/outputs where compatible. Preserve decorator-based `@Input()` contracts on OneCX remote/custom-element components.
- Prefer Angular control-flow syntax (`@if`, `@for`, `@switch`) in new template code.
- Keep computed signals pure; use `takeUntilDestroyed()` for subscriptions that need lifecycle cleanup.
- Use `PortalMessageService` for user-visible messages. Do not add a local PrimeNG toast outlet.
- Do not edit `src/app/shared/generated/` manually; update the configured OpenAPI source and run the existing API-generation script instead.

## Testing

- Require 100% statement, branch, function, and line coverage for new or changed code.
- Use `TestBed.createComponent()` with real templates. Do not use `NO_ERRORS_SCHEMA`, shallow rendering, or blank-template overrides.
- Mock dependencies using Jasmine spies and the provider scope actually resolved by the component. Use component-level `overrideComponent(..., { add: { providers: [...] } })` only when root TestBed providers do not supply the instance resolved by the component injector.
- Use `provideNoopAnimations()` and `providePermissionService()` for relevant PrimeNG/OneCX component tests.
- Flush or match pending HTTP requests before `HttpTestingController.verify()`.
- Use translations from `src/assets/i18n`, reset mocks before fixture creation, and keep each `it()` focused on one behavior.
- Prefer native `async`/`await` and `fixture.whenStable()`; use `fakeAsync` only where the existing behavior requires it.
- Before running Karma in this WSL environment, export `CHROME_BIN="/mnt/c/Program Files/Google/Chrome/Application/chrome.exe"`.

## Validation commands

Use the existing project scripts:

- `npm run build`
- `npm run lint`
- `npm run test -- --watch=false --code-coverage`
