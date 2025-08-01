# Esusu Confam API

A REST API for Esusu Confam Ltd. built with **NestJS**, **Prisma**, and **PostgreSQL**. The API supports user registration, group creation, joining/inviting users, and managing group memberships with business rules like one group per user and maximum group capacity.

## Table of Contents

- [Prerequisites](#prerequisites)
- [Setup](#setup)
  - [Using Docker (Recommended)](#using-docker-recommended)
  - [Without Docker](#without-docker)
- [Running the Application](#running-the-application)
- [Postman Testing](#postman-testing)
- [Testing](#testing)
- [Environment Variables](#environment-variables)
- [Project Structure](#project-structure)

## Prerequisites

- **Node.js**: v18 or higher
- **npm**: v9 or higher
- **Docker**: (Optional) For running PostgreSQL
- **Postman**: For testing the API
- **Git**: For cloning the repository

## Setup

### Using Docker (Recommended)

1. **Clone the Repository**:

   ```bash
   git clone <repo-url>
   cd esusu-confam
   ```

2. **Install Dependencies**:

   ```bash
   npm install
   ```

3. **Set Up Environment Variables**:
   - Copy `.env.example` to `.env`:
     ```bash
     cp .env.example .env
     ```
   - Update `.env` with your configuration (see [Environment Variables](#environment-variables)).

4. **Start PostgreSQL with Docker**:

   ```bash
   npm run db:dev:start
   ```

   This starts PostgreSQL on port `5438` using the `docker-compose.yml` configuration.

5. **Run Database Migrations**:

   ```bash
   npm run prisma:migrate:dev
   ```

6. **(Optional) Seed the Database**:

   ```bash
   npm run prisma:seed
   ```

7. **Start the Application**:
   ```bash
   npm run start:dev
   ```
   The API will be available at `http://localhost:3000`.

### Without Docker

1. **Clone the Repository**:

   ```bash
   git clone <repo-url>
   cd esusu-confam
   ```

2. **Install Dependencies**:

   ```bash
   npm install
   ```

3. **Set Up Environment Variables**:
   - Copy `.env.example` to `.env`:
     ```bash
     cp .env.example .env
     ```
   - Update `.env` with your PostgreSQL connection details.

4. **Set Up PostgreSQL**:
   - Ensure PostgreSQL (v15) is installed and running locally or on a hosted service.
   - Update `.env` with the appropriate connection string.

5. **Run Database Migrations**:

   ```bash
   npm run prisma:migrate:dev
   ```

6. **(Optional) Seed the Database**:

   ```bash
   npm run prisma:seed
   ```

7. **Start the Application**:
   ```bash
   npm run start:dev
   ```
   The API will be available at `http://localhost:3000` (Port number might differ).

## Running the Application

- **Development Mode** (with hot-reload):
  ```bash
  npm run start:dev
  ```
- **Production Mode**:
  ```bash
  npm run build
  npm run start:prod
  ```
- **Debug Mode**:
  ```bash
  npm run start:debug
  ```
- **Stop Docker Services** (if using Docker):
  ```bash
  npm run db:dev:stop
  ```
- **Restart Docker Services** (if using Docker):
  ```bash
  npm run db:dev:restart
  ```

## Postman Testing

- **Collection URL**: [https://www.postman.com/tegacodes/workspace/tega-dev/environment/47255212-6e8ab0ee-9234-474a-9ccb-2e8969f3b69f?action=share&creator=47255212](https://www.postman.com/tegacodes/workspace/tega-dev/environment/47255212-6e8ab0ee-9234-474a-9ccb-2e8969f3b69f?action=share&creator=47255212)
- **Environment**: Import `Esusu_Confam_Environment.postman_environment.json` into Postman.
- **Usage**:
  1. Set `baseUrl` in the Postman environment to the API URL (e.g., `http://localhost:3000` or deployed URL).
  2. Run requests in the following order:
     - **1. User Registration and Login**: Register and login admin and regular users.
     - **2. Public Group Workflow**: Create a public group, search with pagination, join, and approve a request.
     - **3. Private Group Workflow**: Create a private group and invite a user.
     - **4. Admin Actions**: View and remove group members.
     - **5. Error Cases**: Test business rule violations (e.g., joining multiple groups or a full group).
  3. **Pagination Testing**: The "Search Public Groups with Pagination" request uses `page=1` and `limit=2`. Modify `page` and `limit` to test different pages. Create multiple groups (e.g., "Book Club 1", "Book Club 2") to verify pagination.
  4. **Notes**:
     - Variables like `publicGroupId`, `joinRequestId`, and `memberId` are set automatically by tests.
     - For the "Join Full Group" error case, ensure the group is at capacity by inviting multiple users (modify the `Invite User to Private Group` request and repeat).
     - The `userId: 2` in the "Invite User to Private Group" assumes the regular user is the second user registered. Adjust if necessary.

## Testing

- **Unit Tests**:
  ```bash
  npm run test
  ```
- **Unit Tests with Coverage**:
  ```bash
  npm run test:cov
  ```
- **Watch Mode**:
  ```bash
  npm run test:watch
  ```
- **E2E Tests**:
  ```bash
  npm run test:e2e
  ```
- **Prisma Studio** (to inspect the database):
  ```bash
  npm run prisma:studio
  ```

## Environment Variables

Create a `.env` file based on `.env.example`. Example configuration:

```
DATABASE_URL="postgresql://postgres:1234@localhost:5438/esusu_confam_db?schema=public"
JWT_SECRET="your_jwt_secret"
PORT=3000
```

- `DATABASE_URL`: PostgreSQL connection string (port `5438` when using Docker).
- `JWT_SECRET`: Secret for JWT signing.
- `PORT`: Port for the NestJS application (default: 3000).

## Project Structure

```
esusu-confam/
├── src/
│   ├── auth/                   # Authentication module (register, login)
│   ├── groups/                 # Group management module
│   ├── prisma/                 # Prisma configuration and migrations
│   ├── main.ts                 # Application entry point
├── test/                       # Jest tests (unit and E2E)
├── docker-compose.yml          # Docker configuration for PostgreSQL
├── prisma/
│   ├── schema.prisma           # Prisma schema
│   ├── migrations/             # Database migrations
│   ├── seed.ts                 # Database seeding script
├── .env.example                # Example environment variables
├── package.json                # Project dependencies and scripts
```

### Notes for Reviewers

- **Docker Setup**: The `docker-compose.yml` configures PostgreSQL on port `5438`. Update `DATABASE_URL` in `.env` if using a different port or a non-Docker PostgreSQL instance.
- **Pagination Testing**: To test pagination, create multiple public groups (e.g., repeat the "Create Public Group" request with names like "Book Club 1", "Book Club 2"). Then, use the "Search Public Groups with Pagination" request with different `page` and `limit` values.
- **Postman Collection**: The collection includes a request to test pagination with `page=1` and `limit=2`. Adjust these parameters to explore different pages.
- **Error Cases**: For the "Join Full Group" test, set a low `maxCapacity` (e.g., 1) in the "Create Public Group" request or invite users to fill the group.
- **Dependencies**: The `package.json` includes all necessary dependencies.
