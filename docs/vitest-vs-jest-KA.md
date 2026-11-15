# Vitest-ისა და Jest-ის შედარება

თსუ-ის Node.js ვორკშოპი · სესია 9 · საკითხავი მასალა

## 1. მოკლედ

1. ახალი TypeScript პროექტისთვის, რომელიც ES module-ებს იყენებს, აირჩიეთ **Vitest**. ასეთია ვორკშოპის API-ც.
2. **Vitest** გამოიყენეთ, თუ ტესტებშიც გჭირდებათ Vite-ის პროექტის იგივე plugin-ები და alias-ები.
3. არსებულ პროექტში დატოვეთ **Jest**, თუ მისი preset-ები, mock-ები და snapshot-ები უკვე გამართულად მუშაობს.
4. თუ React Native-ის პროექტს **Jest**-ის preset მოჰყვა, დაიწყეთ მისით.
5. ორივე შემთხვევაში გატესტეთ ის ქცევა, რომლის შენარჩუნებაც კოდის შეცვლის შემდეგ გინდათ.

## 2. რატომ ვიყენებთ Vitest-ს ვორკშოპზე

Express-ისა და TypeScript-ის საწყის შაბლონში Vitest და Supertest უკვე დაყენებულია. Books API-შიც იმავე runner-ს ვიყენებთ. `vitest run` TypeScript-ისა და ES module-ების გასაშვებად Vite-ს იყენებს. ძველ Jest-ის კონფიგურაციას სჭირდებოდა Node-ის VM flag, TS ფაილების გაფართოების მითითება ESM-ისთვის და ტრანსფორმაციის წესის არჩევა. Vitest-ში ეს ნაბიჯები ქრება. Watch რეჟიმი ცვლილების შედეგს სწრაფად გვიჩვენებს, იმავე runner-ით კი იუნიტ, HTTP და მონაცემთა ბაზის ტესტებს ვუშვებთ. ორივე შემთხვევაში `tsc --noEmit` ცალკე გაუშვით.

გაკვეთილზე პრაქტიკულად ვეღარ განვიხილავთ Jest-ის preset-ებს, plugin-ებსა და module mock-ებს, მათ შორის React Native-ის აწყობას. რამდენიმე პატარა მაგალითის გაშვების დრო წარმადობის საზომად არ გამოდგება. საკუთარ პროექტში ცალ-ცალკე გაზომეთ პირველი და შემდეგი გაშვებები ერთი და იმავე ტესტებით, worker-ების რაოდენობითა და coverage-ის პარამეტრებით.

## 3. შესაძლებლობების შედარება

| შესაძლებლობა | Vitest | Jest |
|---|---|---|
| წარმოშობა და მხარდაჭერა | ღია კოდის პროექტი `vitest-dev/vitest`, შექმნილი Vite-ის ეკოსისტემისთვის. | დაიწყო Facebook-ში. ღია კოდის პროექტია `jestjs/jest` და OpenJS Foundation-ის ნაწილია. |
| კონფიგურაცია | საწყისი პარამეტრებითაც მუშაობს. შეგიძლიათ გამოიყენოთ `vite.config.*` ან ცალკე `vitest.config.*`. | ბევრ JS პროექტში საწყისი პარამეტრებიც საკმარისია. შეგიძლიათ გამოიყენოთ `jest.config.*`, პაკეტის კონფიგურაცია ან preset. |
| TypeScript | ტესტებს Vite გარდაქმნის. პროექტის ტიპები ცალკე შეამოწმეთ `tsc`-ით. | გამოიყენეთ Babel-ის მსგავსი transformer ან Jest-ის დოკუმენტაციაში აღწერილი Node-ის მიერ ტიპების მოცილება. ტიპები ცალკე შეამოწმეთ `tsc`-ით. |
| ES module-ები | TS/ESM კოდს Vite-ის module runner უშვებს. Node-ის VM flag არ სჭირდება. | Native ESM-ს VM flag და ESM ფორმატი სჭირდება. ჩვენს მაგალითში კონფიგურაციაში `.ts` ESM-ად მიუთითეთ. |
| გაშვების სიჩქარე | იყენებს Vite-ის ტრანსფორმაციებსა და ქეშს. შედეგი პროექტზეა დამოკიდებული. | შედეგზე მოქმედებს ტრანსფორმაცია და worker-ების პარამეტრები. შეადარეთ ერთი და იგივე suite და კონფიგურაცია. |
| Watch რეჟიმი | ტერმინალში `vitest` ცვლილებებს აკვირდება. `vitest run` ტესტებს ერთხელ უშვებს. | `jest --watch` Git-ის ან Mercurial-ის მიხედვით არჩევს შეცვლილ ფაილებს. `--watchAll` ყველა ტესტს აკვირდება. |
| ტესტების API | ფუნქციები პირდაპირ შემოიტანეთ `vitest`-იდან, ან ჩართეთ `globals: true`. | ტესტის ფუნქციები საწყისად გლობალურია. მათი შემოტანა `@jest/globals`-იდანაც შეგიძლიათ. ორივეს აქვს `test.each` და setup/teardown hook-ები. |
| ფუნქციები და spy-ები | `vi.fn`, `vi.spyOn`. | `jest.fn`, `jest.spyOn`. |
| Module mock-ები | ტრანსფორმაცია `vi.mock`-ს import-მდე ამუშავებს. Factory-დან დააბრუნეთ ექსპორტების ობიექტი. | CommonJS-სა და ტრანსფორმირებულ კოდში ხშირად `jest.mock` გამოიყენება. ჩვენს Native ESM მაგალითში დინამიკურ import-მდე `jest.unstable_mockModule` გამოიძახეთ. |
| Fake timer-ები | `vi.useFakeTimers`, `vi.setSystemTime`, `vi.useRealTimers`. | თანამედროვე fake timer-ებთან იგივე მეთოდები აქვს `jest`-ს. შეამოწმეთ საწყისი პარამეტრები და ტესტის შემდეგ რეალური საათი აღადგინეთ. |
| Snapshot-ები | ფაილში ან ტესტის კოდში. მიგრაციისას გადაამოწმეთ ფორმატი და სათაური. | ფაილში ან ტესტის კოდში. განახლებამდე თითოეული ცვლილება გადაამოწმეთ. |
| Coverage | საწყისი provider V8-ია. სჭირდება `@vitest/coverage-v8`. Istanbul-ს თავისი პაკეტი აქვს. | საწყისი provider Babel-ია. V8 აირჩიეთ `coverageProvider`-ით. |
| პარალელიზმი და იზოლაცია | ფაილებს უშვებს worker thread-ებში ან ცალკე პროცესებში. შეგიძლიათ შეცვალოთ ფაილების იზოლაცია და worker-ების რაოდენობა. | ჩვეულებრივ იყენებს შვილობილ პროცესებს. შეგიძლიათ აირჩიოთ worker thread-ებიც. `--runInBand` ტესტებს ერთ პროცესში მიმდევრობით უშვებს. |
| ბრაუზერი და კომპონენტები | Browser Mode-ს შეუძლია ნამდვილ ბრაუზერში გაშვება. DOM-ის ემულატორიც შეგიძლიათ აირჩიოთ. | Node ან DOM-ის ემულატორი, მაგალითად `jest-environment-jsdom`. ნამდვილი ბრაუზერისთვის ხშირად ცალკე ხელსაწყოს იყენებენ. |
| Reporter-ები და UI | ჩაშენებული reporter-ები. `@vitest/ui` აჩვენებს შედეგებს ბრაუზერში. VS Code-ის ოფიციალური გაფართოება ტესტებს რედაქტორში აერთიანებს. | ჩაშენებული და დამატებითი reporter-ები, ასევე ინტერაქტიული watch რეჟიმი ტერმინალში. |
| ეკოსისტემა და გამოცდილება | მოსახერხებელია Vite-ის კონფიგურაციისა და plugin-ების გაზიარებისას. რედაქტორების მხარდაჭერა იხილეთ ოფიციალურ სახელმძღვანელოში. | დიდი ხნის test runner-ია. JavaScript-ის ეკოსისტემაში ბევრი preset და უკვე დაწერილი suite აქვს. |
| React Native და სხვა პლატფორმები | გამოიყენება Node-სა და Vite-ის ვებპროექტებში. React Native-ის აწყობა აქ არ შემოწმებულა. | აქვს React Native-ის ოფიციალური სახელმძღვანელო და preset. გამოიყენება Node-ისა და jsdom-ზე დაფუძნებულ ვებტესტებშიც. |
| Node-ის ვერსიები | Vitest 5.1 მხარს უჭერს Node 22-ის შტოს 22.12-იდან, Node 24-ს ან Node 26-სა და უფრო ახალ ვერსიებს. თავსებადია Vite 6.4-თან, 7-თან და 8-თან. შეამოწმეთ არჩეული Vite-ის მოთხოვნებიც. | Jest 30.5.2 მხარს უჭერს Node 18-ის შტოს 18.14-იდან, Node 20-ს, Node 22-ს ან Node 24-სა და უფრო ახალ ვერსიებს. ამ აწყობისთვის საჭიროა უფრო ახალი Node, რომელსაც ტიპების მოცილება შეუძლია. |
| ხშირი შეცდომები | გაუშვებელი HTTP მოთხოვნა, გამორჩენილი mock export ან typecheck, ჩართული დარჩენილი fake timer-ები. | არასწორი module რეჟიმი, transformer-ის არასწორი ფორმატი, import-ის შემდეგ ჩართული ESM mock ან ჩართული დარჩენილი fake timer-ები. |

## 4. ერთი და იგივე ტესტი ორივე ხელსაწყოში

Assertions იგივე რჩება. შეადარეთ import-ები, timer-ების მეთოდები და module mock-ის თანმიმდევრობა. HTTP მაგალითს აქვს fake store. Supertest თვითონ ხსნის დროებით პორტს, ამიტომ დეველოპმენტის სერვერის გაშვება არ გჭირდებათ.

### 1. slug-ის შემავალი მონაცემების ცხრილი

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

### 2. JWT-ის ვადის გასვლა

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

### 3. HTTP და fake store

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

### 4. ES module-ის mock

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

### როგორ გაუშვათ მაგალითები

გამოიყენეთ Node 24 ან 26 და შექმენით ცალკე საქაღალდე, სადაც `package.json`-ში წერია `"type": "module"`. დააყენეთ ორივე runner და მაგალითებისთვის საჭირო პაკეტები.

```sh
npm install -D vitest@5.1.0 jest@30.5.2 @jest/globals@30.5.2
npm install express@5.3.0 supertest@7.3.2 jsonwebtoken@9.0.3
```

წყვილები შეინახეთ ფაილებად `<example>.vitest.test.ts` და `<example>.jest.test.ts`. შემდეგი კოდი შეინახეთ `jest.config.js`-ში.

```js
export default {
  transform: {},
  extensionsToTreatAsEsm: [".ts"],
  testMatch: ["**/*.jest.test.ts"],
};
```

`npx vitest run .vitest.test.ts` უშვებს Vitest-ის მაგალითებს. Jest-ისთვის გაუშვით `node --experimental-vm-modules node_modules/jest/bin/jest.js`.

საერთო ფაილი `http.ts`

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

საერთო ფაილები `clock.ts` და `stamp.ts` ამავე თანმიმდევრობით

```ts
export const now = () => Date.now();
```

```ts
import { now } from "./clock.ts";
export const stamp = () => ({ at: now() });
```

**გაშვების შედეგები.** გამოვიყენეთ Node 26.13.0, Vite 8.3.8, Vitest 5.1.0 და Jest 30.5.2. ორივე runner-ში ხუთივე ტესტი წარმატებით გაიარა: slug-ის ცხრილის ორი სტრიქონი, JWT-ის ვადა, fake store-ის HTTP პასუხი Supertest-ით და ES module-ის mock. Jest-ის გაშვებისას Node-მა დაბეჭდა VM Modules-ის გაფრთხილება. Flag-ის გარეშე გაშვება შეწყდა შეცდომით `Must use import to load ES Module`. Vitest-მა აჩვენა ფაილებისა და ტესტების რაოდენობა, Jest-მა კი ცალ-ცალკე შეაჯამა suite-ები და ტესტები.

## 5. მიგრაცია

**Jest-იდან Vitest-ზე**

1. დააყენეთ Vitest და აირჩიეთ Node-ის ან ბრაუზერის გარემო. გადაიტანეთ alias-ები, setup ფაილები და ტესტების მოძებნის წესები Vite-ის ან Vitest-ის კონფიგურაციაში.
2. შემოიტანეთ ტესტის ფუნქციები და `vi` პაკეტიდან `vitest`, ან დააკონფიგურირეთ globals და მათი ტიპები. mock-ები, spy-ები და timer-ები `jest.*`-იდან `vi.*`-ზე გადაიტანეთ.
3. გადაამოწმეთ factory-ების გამოძახების მიმდევრობა, default export-ები და mock reset. Vitest-ის გაშვების ბრძანებიდან ამოიღეთ Jest-ის VM flag და TS ტრანსფორმაციის წესები.
4. დააყენეთ coverage provider, გადაიტანეთ include/exclude წესები და შეადარეთ ანგარიშები. snapshot-ის განახლებამდე ნახეთ diff.
5. CI-ში გაუშვით `vitest run` და TypeScript-ის შემოწმება. გადაამოწმეთ გამოტოვებული ტესტები და სატესტო ბაზის იზოლაცია.

**Vitest-იდან Jest-ზე**

1. მიუთითეთ Jest-ის ტესტების ფაილები, alias-ები, გარემო, setup ფაილები და საჭირო preset. აირჩიეთ CommonJS, ტრანსფორმირებული კოდი ან Native ESM.
2. გამოიყენეთ Jest-ის globals ან import-ები `@jest/globals`-იდან. ჩაანაცვლეთ `vi.*` Jest-ის API-ით. გადაამოწმეთ თითოეული mock factory და cleanup hook.
3. Native ESM-ისთვის შეამოწმეთ Node-ის VM flag, გაფართოებები და transformer-ის შედეგი. mock factory დაარეგისტრირეთ სატესტო კოდის დინამიკურ import-მდე.
4. აირჩიეთ Babel ან V8 coverage და განაახლეთ ფაილების შერჩევის წესები. შეამოწმეთ snapshot-ები და serializer-ები.
5. CI-ში გაუშვით Jest და `tsc`. გადაამოწმეთ worker-ების ლიმიტები, გამოტოვებული ტესტები და სატესტო ბაზის კონფიგურაცია.

## 6. რას მიაქციოთ ყურადღება

- ვორკშოპის ძველ Jest ESM კონფიგურაციაში `--experimental-vm-modules`-ის გარეშე შეიძლება მიიღოთ `Must use import to load ES Module`. Flag-ის გამოყენებისას Node-მა შეიძლება დაბეჭდოს `ExperimentalWarning`. CommonJS-სა და ტრანსფორმირებულ კონფიგურაციას სხვა მოთხოვნები აქვს.
- `Book`-ის მსგავსი ტიპისთვის დაწერეთ `import type`. Node ტიპებს შლის, მაგრამ ჩვეულებრივ import-ს ტოვებს. ტიპს შესრულების დროს ექსპორტი არ აქვს. ჩართული `verbatimModuleSyntax`-ით `npm run typecheck` ამ შეცდომას გიჩვენებთ.
- Supertest-ის მოთხოვნაზე დაწერეთ `await` ან დააბრუნეთ ის ტესტიდან. `resolves`-სა და `rejects`-თანაც გამოიყენეთ `await`. გაუშვებელი მოთხოვნის მოსალოდნელ შედეგს runner ვერ გამოიცნობს.
- JWT-ის ხელმოწერამდე დააყენეთ სატესტო საათი. შემოწმებამდე გადააცილეთ ვადას, ბოლოს კი აღადგინეთ რეალური დრო. Argon2-ის ტესტი რეალურ timer-ებზე გაუშვით.
- Vitest-ის ოფიციალურ UI-ში შედეგების ნახვა და ტესტების ხელახლა გაშვება შეგიძლიათ. VS Code-ის გაფართოება ტესტებს რედაქტორის Testing განყოფილებაში აჩვენებს. ორივე დამატებითია და CI-სა თუ ვორკშოპს არ სჭირდება.

## 7. რა რჩება იგივე

იუნიტ ტესტი ერთ ქცევას იზოლირებულად ამოწმებს. ინტეგრაციული ტესტი ნაწილებს ერთად ამოწმებს რეალური ინტერფეისით, მაგალითად HTTP-ით ან SQL-ით. Fake store თითოეულ ტესტს ახალ მდგომარეობას აძლევს. ცალკე სატესტო PostgreSQL-ის ბაზა რეალურ SQL-ს ამოწმებს. Coverage გიჩვენებთ, რა შესრულდა, assertions კი გეუბნებათ, რა შეამოწმეთ.

Node-ის მესამე არჩევანია ჩაშენებული `node:test`. გამოიყენეთ `node:assert/strict` და გაუშვით `node --test`. გამოგადგებათ, როცა ჩაშენებული runner-ის hook-ები და mock-ები პროექტისთვის საკმარისია.

## 8. დამატებითი საკითხავი

- Vitest: [დაწყება](https://vitest.dev/guide/), [მიგრაცია](https://vitest.dev/guide/migration/jest.html), [coverage](https://vitest.dev/guide/coverage.html), [ბრაუზერის რეჟიმი](https://vitest.dev/guide/browser/), [UI](https://vitest.dev/guide/ui.html), [IDE-ში ინტეგრაცია](https://vitest.dev/guide/ide.html), [პარალელიზმი](https://vitest.dev/guide/parallelism.html), [Snapshot-ები](https://vitest.dev/guide/snapshot.html).
- Jest: [დაწყება](https://jestjs.io/docs/getting-started), [ES module-ები](https://jestjs.io/docs/ecmascript-modules), [კონფიგურაცია](https://jestjs.io/docs/configuration), [mock-ები და timer-ები](https://jestjs.io/docs/jest-object), [Snapshot-ები](https://jestjs.io/docs/snapshot-testing), [React Native](https://jestjs.io/docs/tutorial-react-native), [CLI](https://jestjs.io/docs/cli), [OpenJS Foundation-ის განცხადება](https://openjsf.org/blog/openjs-foundation-welcomes-jest).
- Node.js: [ჩაშენებული test runner](https://nodejs.org/api/test.html).
