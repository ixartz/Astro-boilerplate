---
layout: '@/templates/BasePost.astro'
title: Jest Mock UserAgent
description: How to mock global.navigator.userAgent in Jest for testing browser-specific behavior.
pubDate: 2019-12-21T22:12:03.284Z
skill:
  name: jest-mock-user-agent
  when: 'A Jest test needs to behave as a particular browser or device, or the code under test reads `navigator.userAgent`.'
  brief: 'Make `navigator.userAgent` writable in tests: add the `Object.defineProperty` getter and setter from the post to a Jest setup file, register that file under `setupFiles`, then set the user agent inside each test. Reuse my existing setup file if there is one, and restore the original value between tests.'
---

How does one mock `global.navigator.userAgent` for use inside Jest? <br /> Let's get to it!

# Create configuration method

Create a setup file or append this method to an existing setup file:

```javascript
Object.defineProperty(
  window.navigator,
  'userAgent',
  ((value) => ({
    get() {
      return value
    },
    set(v) {
      value = v
    },
  }))(window.navigator['userAgent'])
)
```

# Setup into Jest

Reference the setup file in the Jest configuration. Below highlights, the standalone configuration file type.

```javascript
  setupFiles: ["<rootDir>/ROUTE_TO_SETUP_FILE"],
```

# Profit

Start leveraging your mocking abilities!

```javascript
test('simple test', () => {
  global.navigator.userAgent = 'bond james bond'
  expect(global.navigator.userAgent).toBe('bond james bond')
})
```

### Helpful Links

- [Example Repo](https://github.com/dmhalejr/jest-user-agent-mock-example)