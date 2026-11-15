# Vitest vs Jest

TSU Node.js workshop · Session 9 · Student reading

## 1. The short answer

1. Choose **Vitest** for a new TypeScript and ES module project like the workshop API.
2. Choose **Vitest** when you want tests to use the same Vite plugins and aliases as your Vite app.
3. Keep **Jest** in an existing project with working Jest presets, mocks, or snapshots.
4. Start with **Jest** when your React Native setup supplies its preset.
5. For either runner, test the behavior you would want to protect after changing the code.

## 2. Why the workshop uses Vitest

The Express + TypeScript starter already uses Vitest and Supertest. With the Books API, the same runner executes TypeScript and ES modules through Vite with `vitest run`. The course's earlier Jest setup needed a Node VM flag, an ESM extension setting, and a decision about transformation. Vitest removes those setup steps. Watch mode gives quick feedback on edits, and the same runner handles unit, HTTP and database tests. We run `tsc --noEmit` separately in either setup.

We give up a hands-on tour of Jest's presets, plugins and module mocks, including the React Native setup. The timings from a few small examples are not a speed benchmark. To compare speed in your project, measure cold and repeat runs with the same tests, workers and coverage settings.

## 3. Feature by feature

| Feature | Vitest | Jest |
|---|---|---|
| Origins and maintainers | Open-source `vitest-dev/vitest`, built around the Vite ecosystem. | Started at Facebook. Open-source `jestjs/jest`, under the OpenJS Foundation. |
| Configuration | Works with defaults. Use `vite.config.*` or a dedicated `vitest.config.*`. | Works with defaults for many JS projects. Uses `jest.config.*`, a package configuration, or a preset. |
| TypeScript | Vite transforms normal TS tests. Run `tsc` for full project type checking. | Use a transformer such as Babel or Jest's documented native stripping path with a compatible Node version. Run `tsc` separately for full checking. |
| ES modules | Runs TS/ESM through the Vite module runner without the Node VM flag. | Native ESM uses the VM flag and ESM output. Treat `.ts` as ESM in the config for this example. |
| Startup and speed | Uses Vite transforms and caches. Startup and reruns depend on the project. | Transform pipeline and worker settings affect startup. Compare with the same suite and settings. |
| Watch mode | `vitest` in a terminal watches edits. `vitest run` runs once. | `jest --watch` targets changed files using Git or Mercurial. `--watchAll` watches all tests. |
| Test API | Explicit imports from `vitest` by default. `globals: true` opts in. | Globals by default, with explicit imports from `@jest/globals` available. Both support `test.each` and setup/teardown hooks. |
| Functions and spies | `vi.fn`, `vi.spyOn`. | `jest.fn`, `jest.spyOn`. |
| Module mocks | `vi.mock` factories are hoisted by the runner transform. Return an exports object. | `jest.mock` is common in CommonJS or transformed suites. Use `jest.unstable_mockModule` before a dynamic import in the native ESM example. |
| Fake timers | `vi.useFakeTimers`, `vi.setSystemTime`, `vi.useRealTimers`. | Equivalent methods on `jest` with modern fake timers. Check defaults and restore timers after the test. |
| Snapshots | File and inline snapshots. Review formatting and headers when migrating. | File and inline snapshots. Review every updated snapshot before accepting it. |
| Coverage | V8 by default with `@vitest/coverage-v8`. Istanbul is available as a different provider package. | Babel by default. V8 is selectable through `coverageProvider`. |
| Parallelism and isolation | Files can use worker threads or forked processes. File isolation and worker limits are configurable. | Usually child workers, with worker threads as an option. `--runInBand` runs serially in one process. |
| Browser and components | Browser Mode can run in a real browser. DOM emulation is available separately. | Node or a DOM emulator such as `jest-environment-jsdom`. Teams often add a separate tool for real browser tests. |
| Reporters and UI | Built-in reporters. Optional `@vitest/ui` gives a browser view of results. The official VS Code extension adds editor integration. | Built-in and custom reporters, plus interactive terminal watch tools. |
| Ecosystem and maturity | Fits projects that share Vite config and plugins. See the official integrations guide for editor tooling. | Long-established runner with presets and existing suites across the JS ecosystem. |
| React Native and other platforms | Common in Node and Vite web projects. React Native setup was not verified here. | Official React Native guide and preset. Also supports Node and jsdom-based web suites. |
| Node support | Vitest 5.1 supports Node 22.12+ on the 22 line, Node 24, or Node 26+. It accepts Vite 6.4, 7 or 8. Check the Vite version's own engine range too. | Jest 30.5.2 supports Node 18.14+ on the 18 line, Node 20, Node 22, or Node 24+. The native TypeScript setup here needs a newer Node with type stripping. |
| Typical failures | Floating HTTP test, missing mock export, omitted type check, leaked fake timers. | Wrong module mode, a transformer emitting the wrong format, an ESM mock registered after import, leaked fake timers. |

## 4. The same test in both tools

The assertions carry over. Compare the imports, timer namespace and module mock order. The small HTTP fixture uses a fake Store, and Supertest starts a temporary listener so you can leave the development server off.

### 1. Table of slug inputs

```ts Vitest
import { expect, test } from "vitest";

const isSlug = (s: string) =>
  /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(s);

test.each([
  ["dune-2", true],
  ["Bad Slug", false],
])("slug %s", (slug, valid) => {
  expect(isSlug(slug)).toBe(valid);
});
```

```ts Jest
import { expect, test } from "@jest/globals";

const isSlug = (s: string) =>
  /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(s);

test.each([
  ["dune-2", true],
  ["Bad Slug", false],
])("slug %s", (slug, valid) => {
  expect(isSlug(slug)).toBe(valid);
});
```

### 2. JWT expiry

```ts Vitest
import { afterEach, expect, vi, test } from "vitest";
import jwt from "jsonwebtoken";

const secret = "test-secret";
afterEach(() => vi.useRealTimers());

test("a token expires", () => {
  vi.useFakeTimers();
  vi.setSystemTime(1_800_000_000_000);
  const token = jwt.sign({ sub: "7" }, secret,
    { expiresIn: "1h", algorithm: "HS256" });
  const verify = () => jwt.verify(token, secret,
    { algorithms: ["HS256"] });
  expect(verify()).toMatchObject({ sub: "7" });

  vi.setSystemTime(1_800_003_601_000);
  expect(verify).toThrow("jwt expired");
});
```

```ts Jest
import { afterEach, expect, jest, test } from "@jest/globals";
import jwt from "jsonwebtoken";

const secret = "test-secret";
afterEach(() => jest.useRealTimers());

test("a token expires", () => {
  jest.useFakeTimers();
  jest.setSystemTime(1_800_000_000_000);
  const token = jwt.sign({ sub: "7" }, secret,
    { expiresIn: "1h", algorithm: "HS256" });
  const verify = () => jwt.verify(token, secret,
    { algorithms: ["HS256"] });
  expect(verify()).toMatchObject({ sub: "7" });

  jest.setSystemTime(1_800_003_601_000);
  expect(verify).toThrow("jwt expired");
});
```

### 3. HTTP and a fake store

```ts Vitest
import { expect, test } from "vitest";
import request from "supertest";
import { createApp } from "./http.ts";

test("returns books from the fake store", async () => {
  const store = { list: () => ["Dune"] };
  const response = await request(createApp(store))
    .get("/books")
    .expect(200);
  expect(response.body).toEqual(["Dune"]);
});
```

```ts Jest
import { expect, test } from "@jest/globals";
import request from "supertest";
import { createApp } from "./http.ts";

test("returns books from the fake store", async () => {
  const store = { list: () => ["Dune"] };
  const response = await request(createApp(store))
    .get("/books")
    .expect(200);
  expect(response.body).toEqual(["Dune"]);
});
```

### 4. An ES module mock

```ts Vitest
import { expect, test, vi } from "vitest";
import { stamp } from "./stamp.ts";

vi.mock("./clock.ts", () => ({
  now: vi.fn(() => 42),
}));

test("uses the mocked clock", () => {
  expect(stamp()).toEqual({ at: 42 });
});
```

```ts Jest
import { expect, jest, test } from "@jest/globals";

jest.unstable_mockModule("./clock.ts", () => ({
  now: jest.fn(() => 42),
}));
const { stamp } = await import("./stamp.ts");

test("uses the mocked clock", () => {
  expect(stamp()).toEqual({ at: 42 });
});
```

### Reproduce the examples

Use Node 24 or 26 and a scratch directory with `"type": "module"`. Install both runners and the sample dependencies.

```sh
npm install -D vitest@5.1.0 jest@30.5.2 @jest/globals@30.5.2
npm install express@5.3.0 supertest@7.3.2 jsonwebtoken@9.0.3
```

Save the pairs as `<example>.vitest.test.ts` and `<example>.jest.test.ts`. Save this as `jest.config.js`:

```js
export default {
  transform: {},
  extensionsToTreatAsEsm: [".ts"],
  testMatch: ["**/*.jest.test.ts"],
};
```

`npx vitest run .vitest.test.ts` selects the Vitest examples. For Jest, use `node --experimental-vm-modules node_modules/jest/bin/jest.js`.

Shared `http.ts`:

```ts
import express from "express";

type Store = { list(): string[] };

export function createApp(store: Store) {
  const app = express();
  app.get("/books", (_req, res) => {
    res.json(store.list());
  });
  return app;
}
```

Shared `clock.ts` and `stamp.ts`, respectively:

```ts
export const now = () => Date.now();
```

```ts
import { now } from "./clock.ts";
export const stamp = () => ({ at: now() });
```

**What ran.** Node 26.13.0, Vite 8.3.8, Vitest 5.1.0 and Jest 30.5.2. All five cases passed in each runner: both slug rows, JWT expiry, the Supertest response from the fake store, and the ES module mock. Jest printed Node's VM Modules warning. A separate run without the flag failed with `Must use import to load ES Module`. Vitest printed a file count and a test count. Jest printed separate suite and test summaries.

## 5. Migrating

**Jest to Vitest**

1. Install Vitest and select a Node or browser environment. Move aliases, setup files, and test discovery into the Vite or Vitest config.
2. Import test functions and `vi` from `vitest`, or configure globals and their types. Change mocks, spies and timers from `jest.*` to `vi.*`.
3. Check hoisted factories, default exports, and reset behavior. Remove the Jest-only VM flag and TS transform settings from the Vitest command.
4. Install the coverage provider, recreate include/exclude rules, and compare reports. Review snapshot diffs before updating.
5. Run `vitest run` and the TypeScript check in CI. Check skipped tests and the database isolation settings.

**Vitest to Jest**

1. Set up Jest test discovery, aliases, environment, setup files and any preset. Choose CommonJS, transformed code, or native ESM deliberately.
2. Use Jest globals or imports from `@jest/globals`. Replace `vi.*` with Jest APIs and review each mock factory and mock cleanup hook.
3. For native ESM, check the Node VM flag, file extensions and transformer output. Register factory mocks before dynamically importing the code under test.
4. Choose Babel or V8 coverage and update collect/exclude settings. Recheck snapshots and serializers.
5. Run the Jest command and `tsc` in CI. Check worker limits, skipped cases and test database setup.

## 6. Pitfalls on both sides

- In the workshop's native Jest ESM setup, omitting `--experimental-vm-modules` can produce `Must use import to load ES Module`. With the flag Node may print an `ExperimentalWarning`. A CommonJS or transformed setup has different requirements.
- Write `import type` for a type such as `Book`. Node type stripping preserves ordinary imports; type-only exports do not exist at runtime. With `verbatimModuleSyntax`, TypeScript flags this during `npm run typecheck`.
- Await or return a Supertest request so it actually runs. Await `resolves` and `rejects` too. A runner cannot tell what an unexecuted request should have asserted.
- Set the fake clock before signing the JWT, advance it before verifying and restore it afterward. Keep the Argon2 test on real timers.
- The official Vitest UI can inspect test results and rerun tests. The VS Code extension integrates with the editor's Testing view. These are optional, and neither is required for CI or the workshop.

## 7. What stays the same

A unit test covers one behavior in isolation. An integration test exercises pieces together through their real boundary, for example HTTP or SQL. A fake store gives each test fresh state. A disposable PostgreSQL database gives you confidence in the SQL. Coverage tells you what executed, and assertions tell you what was checked.

Node ships a third runner, `node:test`, used with `node:assert/strict` and `node --test`. It is a good option when the built-in runner, hooks and mocks fit the project.

## 8. Further reading

- Vitest: [Getting started](https://vitest.dev/guide/), [migration](https://vitest.dev/guide/migration/jest.html), [coverage](https://vitest.dev/guide/coverage.html), [Browser Mode](https://vitest.dev/guide/browser/), [UI](https://vitest.dev/guide/ui.html), [IDE integration](https://vitest.dev/guide/ide.html), [parallelism](https://vitest.dev/guide/parallelism.html), [snapshots](https://vitest.dev/guide/snapshot.html).
- Jest: [Getting started](https://jestjs.io/docs/getting-started), [ES modules](https://jestjs.io/docs/ecmascript-modules), [configuration](https://jestjs.io/docs/configuration), [mocking and timers](https://jestjs.io/docs/jest-object), [snapshots](https://jestjs.io/docs/snapshot-testing), [React Native](https://jestjs.io/docs/tutorial-react-native), [CLI](https://jestjs.io/docs/cli), [OpenJS Foundation announcement](https://openjsf.org/blog/openjs-foundation-welcomes-jest).
- Node.js: [Test runner](https://nodejs.org/api/test.html).
