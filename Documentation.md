### Getting Started

#### Language
We love Node.js, to keep your code of high-quality, scalable, and maintainable that is easier to debug and test we have opted TypeScript as the main programming language.

#### Prerequisites
Please make sure that Node.js (version 20, or 22 and later) is installed on your operating system.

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


### TEST
#### BDD
Mocha BDD

You should be able to write BDD tests in `test/integration` directory.

Invoke test `npm run unit:integration`

#### Unit

You should be able to write Unit tests in `test/unit` directory.

Invoke test `npm run test:test`
