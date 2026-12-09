# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: tests/e2e/foundation.spec.js >> Dashboard foundation >> does not expose a fatal application state
- Location: tests/e2e/foundation.spec.js:956:3

# Error details

```
Error: Channel closed
```

```
Error: expect(locator).toHaveAttribute(expected) failed

Locator:  locator('html')
Expected: "mounted"
Received: ""

Call log:
  - Expect "toHaveAttribute" locator('html') with timeout 45000ms
  - waiting for locator('html')
    60 × locator resolved to <html lang="en-IN">…</html>
       - unexpected value "null"
  - Target page, context or browser has been closed

```

```yaml
- document:
  - status
```

```
Error: apiRequestContext._wrapApiCall: Target page, context or browser has been closed
```