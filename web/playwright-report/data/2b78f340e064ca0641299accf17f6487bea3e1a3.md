# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: tests/e2e/application-shell.spec.js >> Application shell — initialization >> removes the route loading indicator after initialization
- Location: tests/e2e/application-shell.spec.js:1214:3

# Error details

```
Error: expect(locator).toBeAttached() failed

Locator: getByTestId('jewelcad-application-root')
Expected: attached
Timeout: 20000ms
Error: element(s) not found

Call log:
  - Expect "toBeAttached" getByTestId('jewelcad-application-root') with timeout 20000ms
  - waiting for getByTestId('jewelcad-application-root')

```

```yaml
- alert:
  - heading "JewelCAD Studio could not start" [level=1]
  - paragraph: Reload the application to try again.
  - button "Reload Application"
```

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

# Test source

```ts
  1058 |       response.request().resourceType() === "script" &&
  1059 |       response.status() >= 400
  1060 |     ) {
  1061 |       failedScripts.push({
  1062 |         url: response.url(),
  1063 | 
  1064 |         status: response.status(),
  1065 |       });
  1066 |     }
  1067 |   };
  1068 | 
  1069 |   page.on("pageerror", onPageError);
  1070 | 
  1071 |   page.on("console", onConsole);
  1072 | 
  1073 |   page.on("requestfailed", onRequestFailed);
  1074 | 
  1075 |   page.on("response", onResponse);
  1076 | 
  1077 |   return {
  1078 |     errors,
  1079 | 
  1080 |     consoleErrors,
  1081 | 
  1082 |     failedScripts,
  1083 | 
  1084 |     dispose() {
  1085 |       page.off("pageerror", onPageError);
  1086 | 
  1087 |       page.off("console", onConsole);
  1088 | 
  1089 |       page.off("requestfailed", onRequestFailed);
  1090 | 
  1091 |       page.off("response", onResponse);
  1092 |     },
  1093 |   };
  1094 | }
  1095 | 
  1096 | /* =========================================================
  1097 |  * 12. Test lifecycle
  1098 |  * ======================================================= */
  1099 | 
  1100 | test.describe.configure({
  1101 |   mode: "parallel",
  1102 | });
  1103 | 
  1104 | test.beforeEach(async ({ page }) => {
  1105 |   const monitor = createRuntimeMonitor(page);
  1106 | 
  1107 |   runtimeMonitors.set(page, monitor);
  1108 | 
  1109 |   await page.emulateMedia({
  1110 |     reducedMotion: "reduce",
  1111 |   });
  1112 | });
  1113 | 
  1114 | test.afterEach(async ({ page }, testInfo) => {
  1115 |   const monitor = runtimeMonitors.get(page);
  1116 | 
  1117 |   if (!monitor) {
  1118 |     return;
  1119 |   }
  1120 | 
  1121 |   try {
  1122 |     const diagnostics = {
  1123 |       project: testInfo.project.name,
  1124 | 
  1125 |       browser: page.context().browser()?.browserType().name(),
  1126 | 
  1127 |       url: page.url(),
  1128 | 
  1129 |       errors: monitor.errors,
  1130 | 
  1131 |       consoleErrors: monitor.consoleErrors,
  1132 | 
  1133 |       failedScripts: monitor.failedScripts,
  1134 |     };
  1135 | 
  1136 |     await testInfo.attach("application-runtime-diagnostics", {
  1137 |       body: JSON.stringify(diagnostics, null, 2),
  1138 | 
  1139 |       contentType: "application/json",
  1140 |     });
  1141 | 
  1142 |     if (testInfo.status !== testInfo.expectedStatus) {
  1143 |       if (!page.isClosed()) {
  1144 |         await testInfo.attach("application-shell-failure", {
  1145 |           body: await page.screenshot({
  1146 |             fullPage: true,
  1147 |           }),
  1148 | 
  1149 |           contentType: "image/png",
  1150 |         });
  1151 |       }
  1152 |     }
  1153 | 
  1154 |     expect
  1155 |       .soft(monitor.errors, "Uncaught application runtime errors")
  1156 |       .toEqual([]);
  1157 | 
> 1158 |     expect.soft(monitor.consoleErrors, "Browser console errors").toEqual([]);
       |                                                                  ^ Error: Browser console errors
  1159 | 
  1160 |     expect
  1161 |       .soft(monitor.failedScripts, "Failed JavaScript resource requests")
  1162 |       .toEqual([]);
  1163 |   } finally {
  1164 |     monitor.dispose();
  1165 | 
  1166 |     runtimeMonitors.delete(page);
  1167 |   }
  1168 | });
  1169 | 
  1170 | /* =========================================================
  1171 |  * 13. Application initialization
  1172 |  * ======================================================= */
  1173 | 
  1174 | test.describe("Application shell — initialization", () => {
  1175 |   test("loads the root route and redirects to Dashboard", async ({ page }) => {
  1176 |     await openRoot(page);
  1177 | 
  1178 |     await expect(page).toHaveURL(createPathPattern(ROUTES.dashboard));
  1179 |   });
  1180 | 
  1181 |   test("loads Dashboard directly", async ({ page }) => {
  1182 |     await openDashboard(page);
  1183 | 
  1184 |     await expect(getApplication(page)).toHaveCount(1);
  1185 | 
  1186 |     await expect(getLayout(page)).toHaveCount(1);
  1187 |   });
  1188 | 
  1189 |   test("mounts the application successfully", async ({ page }) => {
  1190 |     await openDashboard(page);
  1191 | 
  1192 |     await expect(page.locator("html")).toHaveAttribute(
  1193 |       "data-jewelcad-mounted",
  1194 |       "true",
  1195 |     );
  1196 |   });
  1197 | 
  1198 |   test("renders a single Header and content container", async ({ page }) => {
  1199 |     await openDashboard(page);
  1200 | 
  1201 |     await expect(getHeader(page)).toHaveCount(1);
  1202 | 
  1203 |     await expect(getContent(page)).toHaveCount(1);
  1204 |   });
  1205 | 
  1206 |   test("sets the application document title", async ({ page }) => {
  1207 |     await openDashboard(page);
  1208 | 
  1209 |     await expect(page).toHaveTitle(/JewelCAD/i);
  1210 | 
  1211 |     await expect(page).toHaveTitle(/Dashboard/i);
  1212 |   });
  1213 | 
  1214 |   test("removes the route loading indicator after initialization", async ({
  1215 |     page,
  1216 |   }) => {
  1217 |     await openDashboard(page);
  1218 | 
  1219 |     await expect(page.getByTestId(TEST_IDS.routeLoader)).toHaveCount(0);
  1220 |   });
  1221 | 
  1222 |   test("renders the application brand", async ({ page }) => {
  1223 |     await openDashboard(page);
  1224 | 
  1225 |     await expect(getHeader(page)).toContainText(/JewelCAD/i);
  1226 |   });
  1227 | });
  1228 | 
  1229 | /* =========================================================
  1230 |  * 14. Desktop application shell
  1231 |  * ======================================================= */
  1232 | 
  1233 | test.describe("Application shell — desktop layout", () => {
  1234 |   test.beforeEach(async ({ page }) => {
  1235 |     await openDashboard(page, {
  1236 |       viewport: VIEWPORTS.desktop,
  1237 |     });
  1238 |   });
  1239 | 
  1240 |   test("renders desktop navigation", async ({ page }) => {
  1241 |     await expectDesktopLayout(page);
  1242 |   });
  1243 | 
  1244 |   test("renders the active Dashboard navigation item", async ({ page }) => {
  1245 |     const link = getDashboardLink(page);
  1246 | 
  1247 |     await expect(link).toBeVisible();
  1248 | 
  1249 |     await expect(link).toHaveAttribute("href", ROUTES.dashboard);
  1250 | 
  1251 |     await expect(link).toHaveAttribute("aria-current", "page");
  1252 |   });
  1253 | 
  1254 |   test("keeps the Header within the viewport", async ({ page }) => {
  1255 |     await expectElementInsideViewport(page, getHeader(page));
  1256 |   });
  1257 | 
  1258 |   test("keeps the Sidebar within the viewport", async ({ page }) => {
```