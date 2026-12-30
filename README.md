# Travlr Express

**A travel catalog and an Angular editor that share one MongoDB database.**

A trip editor can change a price in the admin app and see the new price on the public site after a refresh. I built the API that connects the two views, added sign-in and tested the full edit flow from the browser to the database.

[API routes](app_api/routes/index.js) · [Trip controller](app_api/controllers/trips.js) · [Angular data service](app_admin/src/app/services/trip-data.service.ts) · [Run locally](#run-locally)

| Public catalog | Signed-in editor |
| --- | --- |
| [![Gale Reef and Dawson’s Reef displayed with prices and photos](docs/catalog.jpg)](docs/catalog.jpg) | [![Angular trip cards with edit and delete controls](docs/admin.jpg)](docs/admin.jpg) |
| Express renders the catalog with Handlebars. | Angular loads the same trips and lets an editor add, update or delete a listing. |

## How an edit reaches the catalog

1. The [edit form](app_admin/src/app/edit-trip/edit-trip.component.ts) loads a trip by its code, validates the input and preserves the original timestamp when the date is unchanged.
2. The [HTTP interceptor](app_admin/src/app/interceptors/authentication.interceptor.ts) attaches a bearer token to trip writes. Express independently checks the token before calling the controller.
3. [Mongoose](app_api/models/travlr.js) checks the updated fields and saves the trip. The API rejects a change to the trip code so existing links keep working.
4. On the next page load, the [catalog controller](app_server/controllers/travel.js) reads the latest trips from the API and sends formatted prices and escaped paragraph text to the [view](app_server/views/travel.hbs).

```mermaid
flowchart TD
    A["Angular editor"] -->|POST, PUT, DELETE| B["Verify token"]
    B -->|Valid| C["Trip controller"]
    B -->|Missing or invalid| D["401 Unauthorized"]
    E["Public catalog"] -->|GET| C
    A -->|GET| C
    C --> F["Mongoose"]
    F --> G["MongoDB"]
```

## Run locally

Use Node.js with npm and a local MongoDB instance. The portfolio build was checked with Node.js 24, MongoDB 7 and Angular 17. Keep the backend on port 3001 and the Angular server on port 4200. The client and cross-origin settings use those ports.

### 1. Start the API and catalog

Run these commands in a new working directory. The Node command generates a local signing key and refuses to overwrite an existing `.env` file.

```sh
git clone https://github.com/end613/SNHU_CS-465.git
cd SNHU_CS-465
npm ci
node -e "require('fs').writeFileSync('.env', 'JWT_SECRET=' + require('crypto').randomBytes(64).toString('hex') + '\n', { flag: 'wx', mode: 0o600 })"
```

Start MongoDB locally. The connection defaults to `127.0.0.1:27017`. To use a different local port, add a line such as `DB_HOST=127.0.0.1:27018` to `.env`.

**Use an isolated development database.** Seeding replaces every document in `travlr.trips` with the [five sample trips](data/trips.json). Skip seeding if you want to keep existing trips.

```sh
npm run seed
npm start
```

Open the [catalog](http://localhost:3001/travel) or inspect [the Gale Reef record](http://localhost:3001/api/trips/GALR210214).

### 2. Start the editor

In a second terminal, start from the repository root.

```sh
cd app_admin
npm ci
npm start
```

Open the [Angular app](http://localhost:4200). You can read the listings before signing in.

### 3. Try a price change

From the repository root in a third terminal, run this command once. It creates an account on the local server and prints a generated password.

```sh
node scripts/demo-user.js
```

Sign in with `sam@example.com` and the printed password. Open **Edit Trip** on Gale Reef, change the price from **$799.00** to **$849.50** and save. Refresh the public catalog to see the same price.

## Build and test

From `app_admin`, run the production build and 12 Angular tests. The tests use a local Chrome or Chromium installation and mock the API. They cover validation, duplicate submissions, guest and editor controls, sign-out, changes to a trip and the HTTP requests.

```sh
npm run build
npm test -- --watch=false --browsers=ChromeHeadless
```

## API behavior

| Request | Access | Successful response |
| --- | --- | --- |
| `GET /api/trips` | Public | 200 with the collection |
| `GET /api/trips/:tripCode` | Public | 200 with a matching trip in an array |
| `POST /api/register` and `POST /api/login` | Public | 201 and 200, respectively, with a signed token |
| `POST /api/trips` | Signed in | 201 with the created trip |
| `PUT /api/trips/:tripCode` | Signed in | 200 with the saved trip |
| `DELETE /api/trips/:tripCode` | Signed in | 204 with no body |

The local verification covered account creation, sign-in, the three write operations, a lookup after deletion, and a price change through the Angular interface. Unauthenticated writes returned 401. A lookup for a deleted trip returned 404.

## Scope and credits

This is a local demonstration built for Southern New Hampshire University’s CS 465 full-stack development course. Passport handles login, and tokens expire after one hour. Any registered user can edit listings in this version. A production deployment would need separate staff permissions and controlled enrollment.

The public site uses the course-provided [Free Website Templates](https://freewebsitetemplates.com/) layout and imagery. My work includes the database integration, REST endpoints, Angular editing flow and authentication. The original course milestones remain on the module branches.
