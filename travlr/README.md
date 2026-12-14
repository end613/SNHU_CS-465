# Travlr Getaways — Module 7 Security

## Security Implementation

The application implements Passport.js local authentication, salted password hashing using PBKDF2, and JSON Web Token (JWT) authentication. Administrative API operations require a valid JWT.

The Angular administrative application provides login and logout functionality, conditional administrative controls, protected routes, and an HTTP authentication interceptor.

## Application Setup

### Backend

From the `travlr` directory, install the dependencies:

```bash
npm ci
```

Create a `.env` file containing a unique JWT signing secret:

```bash
printf 'JWT_SECRET=%s\n' "$(openssl rand -hex 64)" > .env
```

Ensure MongoDB is running and the Travlr database contains the required trip data.

Start the Express server:

```bash
PORT=3001 npm start
```

### Angular Frontend

Open a separate terminal:

```bash
cd app_admin
npm ci
npx ng serve --port 4200
```

The applications are accessible at:

- Customer-facing website: http://localhost:3001/travel
- Administrative SPA: http://localhost:4200

### Administrator Registration

Using Postman, send a POST request to:

`http://localhost:3001/api/register`

Select a raw JSON request body and provide a name, email address, and password for a local test account.

Use the registered email address and password to authenticate through the Angular login interface.

### Security Considerations

The `.env` file is intentionally excluded from version control. Passwords are stored as salted hashes rather than plaintext.

The course implementation permits authenticated users to perform administrative operations. Separate role-based authorization would be necessary in a production deployment.