# Day 4 — Backend Foundation with Node.js, TypeScript and Express.js

## Objective

Set up the initial backend foundation of LinkScale using Node.js, TypeScript and Express.js. The objective was to establish a clean, maintainable project structure and build the first working API endpoint.

## 1. Technology Overview

### Node.js
Node.js is a JavaScript runtime that allows JavaScript to execute outside the browser. It provides an event-driven, non-blocking I/O model, making it suitable for applications that handle multiple network and database operations.

### TypeScript
TypeScript extends JavaScript with static typing. It helps identify type-related errors during development and improves code maintainability.

### Express.js
Express.js is a lightweight web framework for Node.js. It provides routing and middleware functionality for building HTTP APIs.

## 2. Project Dependencies

The following packages were installed:

| Package | Purpose |
|---|---|
| express | Backend HTTP framework |
| typescript | TypeScript compiler |
| tsx | Execute TypeScript during development |
| @types/node | Node.js type definitions |
| @types/express | Express type definitions |

## 3. Project Structure

```text
LinkScale/
│
├── src/
│   ├── config/
│   ├── controllers/
│   │   └── health.controller.ts
│   ├── routes/
│   │   └── health.routes.ts
│   ├── services/
│   ├── middleware/
│   ├── app.ts
│   └── server.ts
│
├── .gitignore
├── package.json
└── tsconfig.json
```

### Responsibilities

- **config:** Application configuration.
- **controllers:** Handle HTTP requests and responses.
- **routes:** Define API endpoints.
- **services:** Contain business logic.
- **middleware:** Handle shared request-processing operations.
- **app.ts:** Configure the Express application.
- **server.ts:** Start the HTTP server.

This layered structure helps keep routing, request handling and business logic separate.

## 4. TypeScript Configuration

Configured TypeScript using `tsconfig.json`.

Important compiler options:

| Option | Purpose |
|---|---|
| target | Specifies the JavaScript version generated |
| module | Defines the module system |
| moduleResolution | Defines how modules are resolved |
| rootDir | Specifies the source directory |
| outDir | Specifies the compiled output directory |
| strict | Enables strict type checking |
| esModuleInterop | Improves compatibility with CommonJS modules |
| skipLibCheck | Skips declaration-file type checking |

The project uses Node16 module resolution to support modern Node.js module resolution behavior while retaining the intended CommonJS setup.

## 5. Backend Architecture

The initial request-processing flow is:

```text
Client Request
      |
      v
Express Application
      |
      v
Route Handler
      |
      v
Controller
      |
      v
HTTP Response
```

### Separation of Responsibilities

**app.ts**

- Creates the Express application.
- Registers middleware.
- Mounts API routes.

**server.ts**

- Imports the configured Express application.
- Starts the HTTP server.
- Listens on the configured port.

Separating application configuration from server startup will make automated testing easier in future development.

## 6. First API Endpoint — Health Check

Implemented:

`GET /health`

The endpoint verifies that the backend application is running and responding to HTTP requests.

### Sample Response

```json
{
  "success": true,
  "message": "LinkScale API is running",
  "timestamp": "2026-12-14T..."
}
```

### HTTP Status Code

`200 OK`

### Request Lifecycle

1. The client sends a GET request to `/health`.
2. Express receives the request.
3. The health router matches the endpoint.
4. The router invokes the health controller.
5. The controller generates a JSON response.
6. The client receives the response with HTTP status 200.

## 7. Development Scripts

Configured the following npm scripts:

| Command | Purpose |
|---|---|
| `npm run dev` | Starts the development server using tsx watch |
| `npm run build` | Compiles TypeScript |
| `npm start` | Runs the compiled JavaScript application |

## 8. Git Ignore Configuration

Added `.gitignore` to exclude:

```gitignore
node_modules/
dist/
.env
```

This prevents generated files, installed dependencies and environment secrets from being committed to the repository.

## 9. Key Concepts Learned

- Node.js runtime and its event-driven architecture.
- Synchronous versus asynchronous execution.
- Non-blocking I/O and the Event Loop.
- TypeScript static typing and compiler configuration.
- Express routing and middleware.
- Separation of routes, controllers and services.
- HTTP request-response lifecycle.
- Difference between application configuration and server startup.

## 10. Current Project Status

**Completed:**

- Initial Node.js project setup.
- Express.js installation.
- TypeScript configuration.
- Backend folder structure.
- Health-check API implementation.
- Development and production npm scripts.
- `.gitignore` configuration.
- Local health endpoint verification.

**Not implemented yet:**

- PostgreSQL integration.
- Redis caching.
- URL creation and redirection.
- Authentication and rate limiting.
- Distributed backend instances.

These components will be introduced incrementally in subsequent development stages.

## Conclusion

Day 4 established the initial backend foundation of LinkScale. A TypeScript-based Express application is now capable of receiving HTTP requests and returning structured JSON responses.

This foundation will be extended into the URL shortening service in the upcoming development days.
