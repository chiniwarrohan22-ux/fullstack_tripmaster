# TripMaster

TripMaster is a local travel-booking mini project built with React, Express,
Node.js, and MongoDB through Mongoose. It demonstrates destination and package
cards, customer registration and sign-in, Google sign-in, account-owned
bookings, and a role-protected admin view.

## Requirements

- Node.js and npm
- MongoDB Community Server running locally
- Internet access to load the destination and hero images from Unsplash
- A Google OAuth Web Client ID to enable Google sign-in

No online database or payment service is used. Sample package prices are
displayed in INR, and booking a trip does not take a payment.

## Run locally on Windows

Open two PowerShell terminals from the project folder.

**Terminal 1 — backend**

```powershell
Set-Location .\backend
npm install
if (-not (Test-Path .env)) { Copy-Item .env.example .env }
npm start
```

The backend connects to the local `tripmaster` database before listening at
`http://127.0.0.1:5000`. Keep the existing `.env` if you already configured
one; the example file is only a starting point. Set `JWT_SECRET` to a
private random value at least 32 characters long. Do not commit or share
`backend/.env`. Generate a secret with:

```powershell
node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
```

Paste the generated value into `JWT_SECRET` in `backend/.env`.

**Terminal 2 — frontend**

```powershell
Set-Location .\frontend
npm install
npm run dev
```

Open the local URL printed by Vite (normally `http://localhost:5173`). Vite
forwards `/api` requests to the local Express server.

### Configure Google sign-in

Email/password registration works locally without Google configuration. To
enable Google:

1. Create a **Web application** OAuth client in Google Cloud Console.
2. Add `http://localhost:5173` and `http://127.0.0.1:5173` as authorized
   JavaScript origins.
3. Copy the same client ID into `GOOGLE_CLIENT_ID` in `backend/.env` and
   `VITE_GOOGLE_CLIENT_ID` in `frontend/.env`. Use
   `backend/.env.example` and `frontend/.env.example` as templates.
4. Restart both development servers after changing the environment files.

The browser sends Google's ID token to Express; the backend verifies it with
`google-auth-library` before creating a local session. No Google client secret
is used by the frontend.

MongoDB creates the `tripmaster` database and collections as they are first
used: `users` on registration and `bookings` on the first booking. To verify
the API is up, open
`http://127.0.0.1:5000/api/health`.

## Try the features

1. Browse destinations and sample packages without signing in.
2. Register with a name, email, and password (at least 8 characters), or sign
   in with Google once it is configured.
3. Select a package, choose a future date and traveller count, then submit.
   The confirmation shows the saved booking ID.
4. **My bookings** displays only records owned by the signed-in account.
   Customers can cancel their own bookings.
5. To grant admin access, first register the account, then run this from
   PowerShell in the backend folder:

   ```powershell
   npm run make-admin -- admin@example.com
   ```

   Only an administrator can load the all-bookings list or delete any booking.
   Sign out and back in if the admin link does not appear immediately.

Sessions use a signed JWT in an HttpOnly cookie. Customer booking routes check
the signed-in account, and admin routes check the account's role on the server.
This remains a localhost teaching/demo application: do not expose the server
or admin panel to a public network or use it for real customer data.

## API

| Method | Path | Purpose |
| --- | --- | --- |
| `GET` | `/api/health` | Check that the API is responding |
| `POST` | `/api/auth/register` | Register and sign in a customer |
| `POST` | `/api/auth/login` | Sign in with email and password |
| `POST` | `/api/auth/google` | Verify a Google ID token and sign in |
| `GET` | `/api/auth/me` | Get the current signed-in account |
| `POST` | `/api/auth/logout` | Clear the session cookie |
| `POST` | `/api/bookings` | Save a booking for the signed-in customer |
| `GET` | `/api/bookings/mine` | List the signed-in customer's bookings |
| `GET` | `/api/bookings` | List all bookings (admin only) |
| `GET` | `/api/bookings/:id` | Retrieve an owned booking (or any booking as admin) |
| `DELETE` | `/api/bookings/:id` | Cancel an owned booking (or delete any booking as admin) |

Booking records contain `customerName`, `email`, `destination`, `travellers`,
`travelDate`, `packagePrice`, and `bookingDate`. Mongoose validates the fields
and supplies the booking date.

## Project guide

### Frontend

| File | Purpose |
| --- | --- |
| `frontend/index.html` | HTML document and React mount element. |
| `frontend/src/main.jsx` | Mounts `App` inside React Strict Mode and imports the stylesheet. |
| `frontend/src/App.jsx` | Defines sample data, hash navigation for login/register, account actions, and the one-page sections. |
| `frontend/src/App.css` | Page layout, component styling, responsive rules, and hover effects. |
| `frontend/src/api.js` | Shared Axios client for `/api` requests and same-origin session cookies. |
| `frontend/src/auth/AuthContext.jsx` | Loads the current session and provides register, login, Google login, and logout actions. |
| `frontend/src/auth/AuthPage.jsx` | Shared login/register form with validation and clear API errors. |
| `frontend/src/auth/GoogleSignInButton.jsx` | Loads Google's Identity Services button and sends the returned ID token to Express. |
| `frontend/vite.config.js` | Enables the React plugin and forwards local API requests to Express. |
| `frontend/.env.example` | Template for the public Google OAuth Web Client ID used by Vite. |
| `frontend/src/components/DestinationCard.jsx` | Renders one destination image, category, country, and name. |
| `frontend/src/components/PackageCard.jsx` | Renders package duration, highlights, price, and booking link. |
| `frontend/src/components/BookingForm.jsx` | Requires a signed-in customer, calculates the total, submits through Axios, and displays booking status. |
| `frontend/src/components/BookingManagement.jsx` | Loads the current customer's bookings and conditionally renders admin-only list management. |
| `frontend/src/components/BookingCard.jsx` | Reusable booking summary with formatted dates and a cancel/delete button. |

Key frontend functions:

- `App` renders the site and maps the sample destination and package arrays to
  their card components.
- `getLocalDate` sets the booking date input's minimum to the user's local
  date. `clearSubmissionStatus` clears old messages, and `handleSubmit`
  validates form data, calculates the total, calls the create API, and shows
  the result.
- `getErrorMessage` extracts an API error for display. `loadAdminBookings`
  retrieves the admin list; `handleAdminToggle` loads it the first time the
  panel is opened; `handleMyBookingsSubmit` searches by email; and
  `handleDeleteBooking` asks for confirmation, deletes the record, and updates
  both visible lists.
- `formatDate` displays a booking date in a readable local format.
- `AuthProvider` restores the HttpOnly-cookie session and supplies account actions
  to `App`, `AuthPage`, and protected customer features.

### Backend

| File | Purpose |
| --- | --- |
| `backend/server.js` | Loads environment settings, installs cookie/CORS middleware and routes, checks the JWT secret, connects to MongoDB, and starts the API on loopback. |
| `backend/config/database.js` | Connects Mongoose to the configured MongoDB database. |
| `backend/models/User.js` | Defines account fields, normalized unique emails, optional Google ID, and customer/admin roles. |
| `backend/models/Booking.js` | Defines booking validation, the optional owner reference for existing data, and default booking date. |
| `backend/controllers/authController.js` | Implements password registration/login, Google ID-token verification, session cookies, current-user lookup, and logout. |
| `backend/middleware/auth.js` | Validates JWT sessions and enforces administrator roles on protected routes. |
| `backend/routes/authRoutes.js` | Maps authentication endpoints to their controllers. |
| `backend/controllers/bookingController.js` | Validates create input, binds bookings to the signed-in user, and enforces ownership/admin checks. |
| `backend/routes/bookingRoutes.js` | Maps booking routes and applies customer/admin authentication middleware. |
| `backend/routes/healthRoutes.js` | Implements the API health endpoint. |
| `backend/scripts/makeAdmin.js` | Grants the admin role to an already registered account from the local command line. |
| `backend/tests/Booking.test.js`, `backend/tests/User.test.js`, and `backend/tests/auth.test.js` | Test model defaults/validation and authentication/role guards. |
| `backend/.env.example` | Template for local MongoDB, JWT signing secret, frontend origin, and Google client ID settings. |
| `backend/.env` | Your local settings; ignored by Git and must not be shared. |
| `backend/package.json` and `backend/package-lock.json` | Backend dependencies and reproducible dependency versions. |
| `frontend/package.json` and `frontend/package-lock.json` | Frontend dependencies and development/build scripts with locked versions. |
| `.gitignore` | Excludes dependencies, build output, and local environment files. |
| `README.md` | Setup, usage, API, and code guide (this file). |

Key backend functions:

- `register` hashes passwords before storing them. `login` verifies the hash;
  `googleLogin` verifies Google's ID token on the server. Successful sign-in
  issues a short-lived signed JWT in an HttpOnly cookie.
- `requireAuth` loads the account from the verified token. `requireAdmin`
  rejects requests unless the account has the admin role.
- `getBookingInput` validates allowed booking fields. `createBooking` sets the
  owner and customer details from the authenticated account;
  `getMyBookings` returns only that account's records; `getBookings` is
  admin-only; detail and delete handlers enforce record ownership.
- `makeAdmin.js` promotes an existing account without exposing an admin
  promotion endpoint to public requests.
- `connectDatabase` requires `MONGODB_URI`. In `server.js`, `startServer`
  validates the JWT secret, connects to MongoDB, then starts Express.

## Tests and production build

From the project folder:

```powershell
Set-Location .\backend
npm test
```

```powershell
Set-Location .\frontend
npm run build
```

