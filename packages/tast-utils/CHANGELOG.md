# @nimoh-digital-solutions/tast-utils

## 1.2.0

### Minor Changes

- 5bc88fb: Run error interceptors for every non-2xx response, not only for network errors. Automatic session refresh and error messages depend on this. An interceptor now gets the error the previous one threw, and the last error reaches the caller. Interceptors can leave notes for each other in `context.meta`.
- 1d910a9: Export `serializeBody`, for interceptors that repeat a request. It keeps `FormData` intact.

## 1.1.6

### Patch Changes

- 65e1657: Fix 415 error when uploading files via FormData.

  The HTTP client was unconditionally setting `Content-Type: application/json` on every request and passing the body through `JSON.stringify`, which overwrote the browser's automatic `multipart/form-data; boundary=...` header and corrupted the payload for any `FormData` body.

  When the body is a `FormData` instance the `Content-Type` header is now omitted entirely (so the browser sets the correct boundary), and the body is passed through to `fetch` directly rather than being JSON-serialised.

## 1.1.5

### Patch Changes

- 66f32de: CI: auto-update lockfile after changesets version bump

## 1.1.4

### Patch Changes

- 0f46762: Republish packages with MIT LICENSE files included

## 1.1.3

### Patch Changes

- 39fa9d2: Add MIT LICENSE files and license field to all packages

## 1.1.2

### Patch Changes

- d7e3f4d: docs: add comprehensive README documentation for all packages

## 1.1.1

### Patch Changes

- 27506fa: fix(tast-utils): update HTTP utility types and exports
  - Updated HTTP utility types for generic auth token handling
  - Adjusted exports for consistency with app-level service layer

## 1.1.0

### Minor Changes

- 44e6d12: feat: add 'dim' theme to Theme type and 3-way toggle cycle
  - tast-utils: Theme type extended to 'light' | 'dark' | 'dim'
  - tast-ui: ThemeContext toggleTheme cycles light → dim → dark → light
    instead of the previous binary light ↔ dark toggle

## 1.0.1

### Patch Changes

- fc84d62: fix: add .npmignore to ensure dist/ is included in published packages

  Previously the root .gitignore excluded dist/ and with no package-level
  .npmignore, npm was falling back to .gitignore rules and omitting the built
  output from the tarball. Adding .npmignore to each publishable package causes
  npm to use it instead of .gitignore, so dist/ is correctly included.
