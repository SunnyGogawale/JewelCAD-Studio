# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: tests/e2e/application-shell.spec.js >> Application shell — desktop layout >> renders the active Dashboard navigation item
- Location: tests/e2e/application-shell.spec.js:1244:3

# Error details

```
Error: Browser console errors

expect(received).toEqual(expected) // deep equality

- Expected  -  1
+ Received  + 27

- Array []
+ Array [
+   Object {
+     "location": Object {
+       "column": 18,
+       "columnNumber": 18,
+       "line": 7007,
+       "lineNumber": 7007,
+       "url": "http://127.0.0.1:5173/node_modules/.vite/deps/chunk-CQ5Y3BJS.js?v=61db58b3",
+     },
+     "message": "%o
+
+ %s
+
+ %s
+  AppProviderError: Service \"storage\" must implement \"clearUserData\".
+     at requireServiceMethod (http://127.0.0.1:5173/src/providers/AppProviders.jsx:170:11)
+     at validateApplicationServices (http://127.0.0.1:5173/src/providers/AppProviders.jsx:490:5)
+     at createApplicationServices (http://127.0.0.1:5173/src/providers/AppProviders.jsx:532:3)
+     at getDefaultApplicationRuntime (http://127.0.0.1:5173/src/providers/AppProviders.jsx:1280:20)
+     at AppProvidersContent (http://127.0.0.1:5173/src/providers/AppProviders.jsx:2041:38)
+     at Object.react_stack_bottom_frame (http://127.0.0.1:5173/node_modules/.vite/deps/chunk-CQ5Y3BJS.js?v=61db58b3:19991:20)
+     at renderWithHooks (http://127.0.0.1:5173/node_modules/.vite/deps/chunk-CQ5Y3BJS.js?v=61db58b3:5650:24)
+     at updateFunctionComponent (http://127.0.0.1:5173/node_modules/.vite/deps/chunk-CQ5Y3BJS.js?v=61db58b3:7495:21)
+     at beginWork (http://127.0.0.1:5173/node_modules/.vite/deps/chunk-CQ5Y3BJS.js?v=61db58b3:8575:20)
+     at runWithFiberInDEV (http://127.0.0.1:5173/node_modules/.vite/deps/chunk-CQ5Y3BJS.js?v=61db58b3:865:72) The above error occurred in the <AppProvidersContent> component. React will try to recreate this component tree from scratch using the error boundary you provided, AppProviderErrorBoundary.",
+   },
+ ]
```

```
Error: expect(locator).toBeAttached() failed

Locator: getByTestId('jewelcad-application-root')
Expected: attached
Error: element(s) not found

Call log:
  - Expect "toBeAttached" getByTestId('jewelcad-application-root') with timeout 20000ms
  - waiting for getByTestId('jewelcad-application-root')
  - Test ended.

```

```yaml
- alert:
  - heading "JewelCAD Studio could not start" [level=1]
  - paragraph: Reload the application to try again.
  - button "Reload Application"
```

# Test source

```ts
  243 | 
  244 | function getHeader(page) {
  245 |   return page.getByTestId(TEST_IDS.header);
  246 | }
  247 | 
  248 | function getSidebar(page) {
  249 |   return page.getByTestId(TEST_IDS.sidebar);
  250 | }
  251 | 
  252 | function getContent(page) {
  253 |   return page.getByTestId(TEST_IDS.content);
  254 | }
  255 | 
  256 | function getFooter(page) {
  257 |   return page.getByTestId(TEST_IDS.footer);
  258 | }
  259 | 
  260 | function getSidebarToggle(page) {
  261 |   return getHeader(page).getByTestId(TEST_IDS.sidebarToggle);
  262 | }
  263 | 
  264 | function getMobileMenuToggle(page) {
  265 |   return getHeader(page).getByTestId(TEST_IDS.mobileMenuToggle);
  266 | }
  267 | 
  268 | function getThemeSwitcher(page) {
  269 |   return getHeader(page).getByTestId(TEST_IDS.themeSwitcher);
  270 | }
  271 | 
  272 | function getDesktopNavigation(page) {
  273 |   return getSidebar(page).getByRole("navigation").first();
  274 | }
  275 | 
  276 | function getDashboardLink(page) {
  277 |   return getDesktopNavigation(page).getByRole("link", {
  278 |     name: ACCESSIBLE_NAMES.dashboard,
  279 |   });
  280 | }
  281 | 
  282 | function getMobileDrawer(page) {
  283 |   return page.getByTestId(TEST_IDS.mobileDrawerPaper);
  284 | }
  285 | 
  286 | function getMobileNavigation(page) {
  287 |   return getMobileDrawer(page).getByRole("navigation").first();
  288 | }
  289 | 
  290 | function getSearchTrigger(page) {
  291 |   return getHeader(page)
  292 |     .getByRole("button", {
  293 |       name: ACCESSIBLE_NAMES.search,
  294 |     })
  295 |     .first();
  296 | }
  297 | 
  298 | function getSearchDialog(page) {
  299 |   return page.getByRole("dialog", {
  300 |     name: ACCESSIBLE_NAMES.searchDialog,
  301 |   });
  302 | }
  303 | 
  304 | function getSearchInput(page) {
  305 |   return getSearchDialog(page)
  306 |     .getByRole("textbox")
  307 |     .or(getSearchDialog(page).getByRole("searchbox"))
  308 |     .or(getSearchDialog(page).getByRole("combobox"))
  309 |     .first();
  310 | }
  311 | 
  312 | function getSkipNavigationLink(page) {
  313 |   return page
  314 |     .getByRole("link", {
  315 |       name: ACCESSIBLE_NAMES.skipNavigation,
  316 |     })
  317 |     .first();
  318 | }
  319 | 
  320 | /* =========================================================
  321 |  * 3. Navigation helpers
  322 |  * ======================================================= */
  323 | 
  324 | function createPathPattern(path) {
  325 |   const escapedPath = path.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  326 | 
  327 |   return new RegExp(`${escapedPath}/?(?:\\?[^#]*)?(?:#.*)?$`);
  328 | }
  329 | 
  330 | async function getCurrentPath(page) {
  331 |   return new URL(page.url()).pathname;
  332 | }
  333 | 
  334 | async function expectCurrentPath(page, path) {
  335 |   await expect
  336 |     .poll(() => getCurrentPath(page), {
  337 |       timeout: TIMEOUTS.navigation,
  338 |     })
  339 |     .toBe(path);
  340 | }
  341 | 
  342 | async function waitForApplication(page) {
> 343 |   await expect(getApplication(page)).toBeAttached({
      |                                      ^ Error: expect(locator).toBeAttached() failed
  344 |     timeout: TIMEOUTS.application,
  345 |   });
  346 | 
  347 |   await expect(page.locator("html")).toHaveAttribute(
  348 |     "data-jewelcad-mounted",
  349 |     "true",
  350 |     {
  351 |       timeout: TIMEOUTS.application,
  352 |     },
  353 |   );
  354 | }
  355 | 
  356 | async function waitForDashboard(page) {
  357 |   await waitForApplication(page);
  358 | 
  359 |   await expectCurrentPath(page, ROUTES.dashboard);
  360 | 
  361 |   await expect(getLayout(page)).toBeVisible({
  362 |     timeout: TIMEOUTS.application,
  363 |   });
  364 | 
  365 |   await expect(getHeader(page)).toBeVisible();
  366 | 
  367 |   await expect(getContent(page)).toBeVisible();
  368 | 
  369 |   await expect(
  370 |     getContent(page)
  371 |       .getByRole("heading", {
  372 |         name: /dashboard/i,
  373 |       })
  374 |       .first(),
  375 |   ).toBeVisible({
  376 |     timeout: TIMEOUTS.application,
  377 |   });
  378 | 
  379 |   await expect(page.getByTestId(TEST_IDS.routeLoader)).toHaveCount(0);
  380 | }
  381 | 
  382 | async function openDashboard(page, options = {}) {
  383 |   const { viewport, colorScheme, reducedMotion = "reduce" } = options;
  384 | 
  385 |   if (viewport) {
  386 |     await page.setViewportSize(viewport);
  387 |   }
  388 | 
  389 |   await page.emulateMedia({
  390 |     reducedMotion,
  391 | 
  392 |     ...(colorScheme ? { colorScheme } : {}),
  393 |   });
  394 | 
  395 |   const response = await page.goto(ROUTES.dashboard, {
  396 |     waitUntil: "domcontentloaded",
  397 |   });
  398 | 
  399 |   expect(response, "Dashboard document response must exist").not.toBeNull();
  400 | 
  401 |   expect(
  402 |     response.status(),
  403 |     "Dashboard document must load successfully",
  404 |   ).toBeLessThan(400);
  405 | 
  406 |   await waitForDashboard(page);
  407 | }
  408 | 
  409 | async function openRoot(page) {
  410 |   await page.goto(ROUTES.root, {
  411 |     waitUntil: "domcontentloaded",
  412 |   });
  413 | 
  414 |   await waitForDashboard(page);
  415 | }
  416 | 
  417 | async function reloadDashboard(page) {
  418 |   await page.reload({
  419 |     waitUntil: "domcontentloaded",
  420 |   });
  421 | 
  422 |   await waitForDashboard(page);
  423 | }
  424 | 
  425 | async function openUnknownRoute(page) {
  426 |   await page.goto(ROUTES.unknown, {
  427 |     waitUntil: "domcontentloaded",
  428 |   });
  429 | 
  430 |   await waitForApplication(page);
  431 | 
  432 |   await expect(
  433 |     page
  434 |       .getByRole("heading", {
  435 |         name: ACCESSIBLE_NAMES.notFound,
  436 |       })
  437 |       .first(),
  438 |   ).toBeVisible({
  439 |     timeout: TIMEOUTS.application,
  440 |   });
  441 | }
  442 | 
  443 | async function returnToDashboard(page) {
```