### Getting Started

#### Language
We love Node.js, to keep your code of high-quality, scalable, and maintainable that is easier to debug and test we have opted TypeScript as the main programming language.

#### Prerequisites
Please make sure that Node.js (version 26 or later) is installed on your operating system. With nvm, run `nvm install` in the project folder to get the version in `.nvmrc`.

#### Setup
Well we do not have CLI as yet, but something we can eventually look forward TO DO.
```
$ git clone https://github.com/prajyotpro/muffin-app.git <project-name>
$ cd <project-name>

$ npm install
```

The project-name directory will be created, node modules and a few other boilerplate files will be installed, and a `app/` directory will be created and populated with several core folder and files.

```
app/
    controller/
        greeting.ts
    core/
        httpStatus.ts
        result.ts
    ioc/
        inversify-container.ts
        types.ts
    usecase/
        getGreetingUseCase.ts
    service/
    utils/
```


### Build and run
```
$ npm run build
$ NODE_ENV=production npm start
```

`npm run build` compiles to `.build` and rewrites the `@/` import aliases so Node can resolve them. The server listens on `PORT`, or 3000 if it is not set.

### TEST
#### BDD
Mocha BDD

You should be able to write BDD tests in `test/integration` directory.

Invoke test `npm run test:integration`

#### Unit

You should be able to write Unit tests in `test/unit` directory.

Invoke test `npm run test:test`

### Benchmark
```
$ npm ci && npm run build
$ cd benchmark && npm ci
$ npm start
```

This compares muffin app with other frameworks and prints markdown tables. Pass rounds and seconds per round to change the length: `npm start -- 3 3`. Close other programs first, because they affect the results.

### Versioning
This project follows [Semantic Versioning](https://semver.org/spec/v2.0.0.html). While the version is below 1.0.0, breaking changes raise the minor version and everything else raises the patch version.

Add each notable change to the `Unreleased` section of the [changelog](CHANGELOG.md) in the same pull request.

To release:

1. In the release pull request, move the `Unreleased` entries under a new version heading with the release date.
2. Run `npm version <minor|patch> --no-git-tag-version` to update `package.json` and `package-lock.json`, then commit.
3. After merging, tag the merge commit on `main`:

```
$ git switch main && git pull
$ git tag -a v<version> -m "v<version>"
$ git push origin v<version>
```
