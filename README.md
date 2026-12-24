# Exercise 1 — Customer HTTP

## Run in VS Code

Open the folder containing app.js and this README. Use Node.js 24 with npm.
Start both PowerShell terminals in this folder. The first installation downloads Express and the Webpack tools.
The HTTP client is included in this repository.

**Terminal 1 — install, build, test and start the server**

```powershell
npm.cmd ci
npm.cmd run build
npm.cmd test
npm.cmd start
```

Webpack creates dist/app.cjs and dist/index.cjs. The test runs both bundles on a temporary
port, verifies the six client requests and checks that an invalid PATCH leaves the original
record intact. It stops its own server. For the manual demo, leave Terminal 1 running
after npm start prints the listening address. Rebuild after editing source files.

**Terminal 2 — client**

```powershell
npm.cmd run client
```

Expected statuses are 201, 200, 200, 200, 404 and 400. The last two are intentional.
A successful run ends with `[client] all checks passed`. Stop the server with Ctrl+C.
Restarting clears the in-memory records. If port 3000 is busy, stop the previous demo first.

## Application code and library code

Application code decides what happens to a customer. Library code handles the mechanics
of sending a request and reading its response. The customer-specific classes connect
these two layers. They know the API contract but do not choose which operation happens next.

| File or folder | Responsibility |
| --- | --- |
| webpack.config.js | Builds the two Node.js entry points and includes lib-http in the client bundle. |
| app.js | Owns the records, assigns IDs and handles create, read and update routes. |
| server/validation.js | Checks IDs, permitted fields, required fields and email format. |
| server/middleware.js | Logs requests and statuses and handles Express errors. |
| index.js | Creates Ada, reads her record, changes her email and checks the result and two error cases. |
| dev_modules/lib-http/index.js | Exports the package's public classes. Importing it never starts the server or demo. |
| dev_modules/lib-http/HttpClient.js | Sends one native Request and reads the response body once. |
| dev_modules/lib-http/HttpError.js | Carries the response and status for a non-2xx result. |
| dev_modules/lib-http/request/ | CustomRequest handles headers and JSON. Each subclass selects a method, path and response type. |
| dev_modules/lib-http/response/ | CustomResponse parses JSON. CustomerResponse shares customer accessors across the three named response types. |

## Trace an update

1. The application selects an ID and the new email.
2. UpdateCustomerRequest chooses PATCH and the customer URL. Its setter returns the same request for chaining.
3. HttpClient.send calls toRequest, sends the request and waits for the server.
4. The server checks the ID and fields before changing the stored customer.
   It sends the updated record back as JSON.
5. HttpClient reads the response text once. The request's createResponse method constructs UpdateCustomerResponse.
   This keeps type selection out of HttpClient. No chain of instanceof checks is needed.
6. The application reads the record again. A successful PATCH alone cannot prove the next GET returns the saved email.

A network failure has a cause. An HTTP failure has a response and status.
For malformed JSON, getText preserves the original text and getCustomer throws the parse error.

## Local npm dependency

The root package.json declares `"lib-http": "file:./dev_modules/lib-http"`.
The path is relative to the root package.json. The second package.json names the library
and exposes its index.js through exports. The application imports by package name.
No npm account or publishing step is needed. The library uses only built-in APIs.

Commit both package.json files, the root package-lock.json and all source files together.
Keep node_modules and dist out of Git. After cloning, npm ci recreates the locked dependencies.
To reuse the library in a different project, copy dev_modules/lib-http there and run
`npm install ./dev_modules/lib-http` from that project's root. The generic classes can serve other APIs.
Only the customer-specific classes assume these particular routes and response fields.

[npm documentation — Local Paths](https://docs.npmjs.com/cli/v11/configuring-npm/package-json/#local-paths)
