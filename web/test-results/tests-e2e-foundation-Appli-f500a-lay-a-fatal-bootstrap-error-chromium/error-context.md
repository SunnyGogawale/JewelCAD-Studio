# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: tests/e2e/foundation.spec.js >> Application bootstrap >> does not display a fatal bootstrap error
- Location: tests/e2e/foundation.spec.js:916:3

# Error details

```
Error: expect(locator).toHaveAttribute(expected) failed

Locator:  locator('html')
Expected: "mounted"
Received: ""
Timeout:  45000ms

Call log:
  - Expect "toHaveAttribute" locator('html') with timeout 45000ms
  - waiting for locator('html')
    93 × locator resolved to <html lang="en-IN">…</html>
       - unexpected value "null"

```

```yaml
- document:
  - status
```

# Test source

```ts
  84  | 
  85  |     theme: 'data-theme',
  86  | 
  87  |     themeMode: 'data-theme-mode',
  88  | 
  89  |     colorScheme: 'data-color-scheme',
  90  | 
  91  |     reducedMotion: 'data-reduced-motion',
  92  | 
  93  |     networkStatus: 'data-network-status',
  94  |   }),
  95  | 
  96  |   timeouts: Object.freeze({
  97  |     bootstrap: 45000,
  98  | 
  99  |     route: 15000,
  100 | 
  101 |     theme: 10000,
  102 | 
  103 |     network: 15000,
  104 | 
  105 |     worker: 10000,
  106 | 
  107 |     reload: 45000,
  108 |   }),
  109 | 
  110 |   storage: Object.freeze({
  111 |     isolationKey: 'jewelcad-e2e-isolation-probe',
  112 | 
  113 |     databaseName: 'jewelcad-e2e-isolation-db',
  114 | 
  115 |     objectStoreName: 'probe',
  116 | 
  117 |     recordKey: 'test-record',
  118 |   }),
  119 | 
  120 |   layout: Object.freeze({
  121 |     overflowTolerancePx: 2,
  122 | 
  123 |     minimumContentWidthPx: 1,
  124 |   }),
  125 | });
  126 | 
  127 | /* =========================================================
  128 |  * URL helpers
  129 |  *
  130 |  * Relative URLs preserve the configured Vite base path.
  131 |  * ======================================================= */
  132 | 
  133 | function resolveApplicationUrl(baseURL, route = '') {
  134 |   if (!baseURL) {
  135 |     throw new Error('Playwright baseURL is required.');
  136 |   }
  137 | 
  138 |   const base = new URL(baseURL);
  139 | 
  140 |   if (!base.pathname.endsWith('/')) {
  141 |     base.pathname = `${base.pathname}/`;
  142 |   }
  143 | 
  144 |   const relativeRoute = String(route).replace(/^\/+/, '');
  145 | 
  146 |   return new URL(relativeRoute, base).toString();
  147 | }
  148 | 
  149 | function normalizePathname(pathname) {
  150 |   const normalized = pathname.replace(/\/+/g, '/').replace(/\/$/, '');
  151 | 
  152 |   return normalized || '/';
  153 | }
  154 | 
  155 | function getExpectedPathname(baseURL, route) {
  156 |   return normalizePathname(new URL(resolveApplicationUrl(baseURL, route)).pathname);
  157 | }
  158 | 
  159 | async function expectApplicationRoute(page, baseURL, route) {
  160 |   const expectedPathname = getExpectedPathname(baseURL, route);
  161 | 
  162 |   await expect
  163 |     .poll(() => normalizePathname(new URL(page.url()).pathname), {
  164 |       timeout: FOUNDATION_CONFIG.timeouts.route,
  165 | 
  166 |       message: `Expected application route: ${expectedPathname}`,
  167 |     })
  168 |     .toBe(expectedPathname);
  169 | }
  170 | 
  171 | /* =========================================================
  172 |  * Application navigation helpers
  173 |  * ======================================================= */
  174 | 
  175 | async function waitForApplicationBootstrap(page) {
  176 |   const html = page.locator(FOUNDATION_CONFIG.selectors.document);
  177 | 
  178 |   const root = page.locator(FOUNDATION_CONFIG.selectors.root);
  179 | 
  180 |   const application = page.getByTestId(FOUNDATION_CONFIG.selectors.applicationTestId);
  181 | 
  182 |   await expect(root).toHaveCount(1);
  183 | 
> 184 |   await expect(html).toHaveAttribute(FOUNDATION_CONFIG.attributes.bootstrapStatus, 'mounted', {
      |                      ^ Error: expect(locator).toHaveAttribute(expected) failed
  185 |     timeout: FOUNDATION_CONFIG.timeouts.bootstrap,
  186 |   });
  187 | 
  188 |   await expect(html).toHaveAttribute(FOUNDATION_CONFIG.attributes.mounted, 'true', {
  189 |     timeout: FOUNDATION_CONFIG.timeouts.bootstrap,
  190 |   });
  191 | 
  192 |   await expect(application).toHaveCount(1);
  193 | 
  194 |   await expect(application).toBeVisible({
  195 |     timeout: FOUNDATION_CONFIG.timeouts.bootstrap,
  196 |   });
  197 | 
  198 |   await expect(page.locator(FOUNDATION_CONFIG.selectors.bootstrapFailure)).toHaveCount(0);
  199 | 
  200 |   await expect(page.locator(FOUNDATION_CONFIG.selectors.bootstrapLoader)).toHaveCount(0);
  201 | 
  202 |   return application;
  203 | }
  204 | 
  205 | async function navigateToApplication(page, baseURL, route = '') {
  206 |   const url = resolveApplicationUrl(baseURL, route);
  207 | 
  208 |   const response = await page.goto(url, {
  209 |     waitUntil: 'domcontentloaded',
  210 |   });
  211 | 
  212 |   expect(response).not.toBeNull();
  213 | 
  214 |   expect(response.ok(), `Application navigation failed: ${response.status()}`).toBe(true);
  215 | 
  216 |   await waitForApplicationBootstrap(page);
  217 | 
  218 |   return response;
  219 | }
  220 | 
  221 | async function openDashboard(page, baseURL) {
  222 |   await navigateToApplication(page, baseURL, FOUNDATION_CONFIG.routes.dashboard);
  223 | 
  224 |   await expectApplicationRoute(page, baseURL, FOUNDATION_CONFIG.routes.dashboard);
  225 | 
  226 |   const main = page.locator(FOUNDATION_CONFIG.selectors.main);
  227 | 
  228 |   await expect(main).toBeVisible();
  229 | 
  230 |   return main;
  231 | }
  232 | 
  233 | /* =========================================================
  234 |  * Browser diagnostics
  235 |  *
  236 |  * Errors are collected without suppressing browser failures.
  237 |  * No broad console-error allowlist is applied.
  238 |  * ======================================================= */
  239 | 
  240 | function sanitizeDiagnosticText(value) {
  241 |   return String(value ?? '')
  242 |     .replace(/Bearer\s+[A-Za-z0-9._~+/-]+=*/gi, 'Bearer [REDACTED]')
  243 |     .replace(/([?&](?:token|password|secret|api_key|access_token)=)[^&#\s]+/gi, '$1[REDACTED]')
  244 |     .slice(0, 2000);
  245 | }
  246 | 
  247 | function sanitizeDiagnosticUrl(value) {
  248 |   try {
  249 |     const url = new URL(value);
  250 | 
  251 |     url.username = '';
  252 | 
  253 |     url.password = '';
  254 | 
  255 |     url.search = '';
  256 | 
  257 |     url.hash = '';
  258 | 
  259 |     return url.toString();
  260 |   } catch {
  261 |     return '[unavailable URL]';
  262 |   }
  263 | }
  264 | 
  265 | function createBrowserDiagnostics(page) {
  266 |   const consoleErrors = [];
  267 | 
  268 |   const consoleWarnings = [];
  269 | 
  270 |   const pageErrors = [];
  271 | 
  272 |   const failedRequests = [];
  273 | 
  274 |   const httpErrors = [];
  275 | 
  276 |   function handleConsole(message) {
  277 |     const entry = {
  278 |       type: message.type(),
  279 | 
  280 |       text: sanitizeDiagnosticText(message.text()),
  281 | 
  282 |       location: sanitizeDiagnosticUrl(message.location()?.url),
  283 |     };
  284 | 
```