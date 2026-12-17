# Gilded Rose

This is the Gilded Rose kata in TypeScript.

## Getting started

Install dependencies

```sh
npm install
```

## Verify locally (supported invocation)

Run every command from this `TypeScript/` directory with Node.js 18 or newer.
Install the dev dependencies too. If `NODE_ENV=production` is set, plain `npm install` skips them,
so run `npm install --include=dev` instead.

```sh
npm install --include=dev
npm run typecheck              # tsc --noEmit --skipLibCheck: type-checks app/ and test/
npm run test:jest -- --ci      # detailed characterization + golden master (fails on snapshot drift)
npm run test:mocha             # Mocha smoke checks
npm run test:vitest -- --run   # Vitest smoke checks + golden master
```

`npm run typecheck` uses `--skipLibCheck` because the bundled third-party type declarations
(`@types/mocha` and `@types/jest` both declare test globals, plus older `type-fest`/`vite` typings)
clash under TypeScript 4.x. The same clash makes a plain `npm run compile` fail. The errors come only from
`node_modules` declaration files, not from this project's code.

### What the tests cover

* `test/jest/gilded-rose.spec.ts` characterizes the current `updateQuality` behaviour: ordinary items
  (sell-in 1, 0 and below, quality floor 0), Aged Brie (before and after expiry, ceiling 50), backstage
  passes (sell-in 11, 10, 6, 5, 1, 0, ceiling 50 and the drop to 0 after the concert), Sulfuras (quality 80,
  sell-in unchanged), and in-place updates of a mixed inventory that return the same array.
* `test/jest/approvals.spec.ts` and `test/vitest/approvals.spec.ts` are golden-master tests. They compare
  30 days of `test/golden-master-text-test.ts` output with the committed snapshots in
  `test/*/__snapshots__/`. To review the golden master, read those `.snap` files. After an intentional
  behaviour change, update them with `npx jest --ci=false -u` or `npx vitest run -u` and review the diff.
* `test/mocha` and `test/vitest/gilded-rose.spec.ts` hold a few smoke checks so that every runner asserts
  real behaviour.

## Run the unit tests from the Command-Line

There are two unit test frameworks to choose from, Jest and Mocha.

```sh
npm run test:jest
```

To run all tests in watch mode

```sh
npm run test:jest:watch
```

Mocha

```sh
npm run test:mocha
```


## Run the TextTest fixture from the Command-Line

_You may need to install `ts-node`_

```sh
npx ts-node test/golden-master-text-test.ts
```

Or with number of days as args:
```sh
npx ts-node test/golden-master-text-test.ts 10
```

You should make sure the command shown above works when you execute it in a terminal before trying to use TextTest (see below).


## Run the TextTest approval test that comes with this project

There are instructions in the [TextTest Readme](../texttests/README.md) for setting up TextTest. You will need to specify the Python executable and interpreter in [config.gr](../texttests/config.gr). Uncomment these lines:

    executable:${TEXTTEST_HOME}/python/texttest_fixture.py
    interpreter:python


