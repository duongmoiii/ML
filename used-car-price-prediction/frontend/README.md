# Used Car Price Prediction Frontend

This is the frontend for the Used Car Price Prediction application, built with React.

## Features

- User authentication (login, registration)
- Protected routes (price prediction form only accessible when logged in)
- Car price prediction form
- Responsive design with Tailwind CSS

## Setup

1. Install dependencies:
   ```
   npm install
   ```

2. Start the development server:
   ```
   npm start
   ```

3. The application will be available at `http://localhost:3000`

## Components

- `Navbar`: Navigation bar with login/logout links
- `CarForm`: Form to input car details and get price prediction
- `Login`: User login form
- `Register`: User registration form
- `AuthContext`: React context for managing authentication state
- `api.js`: Axios instance configured with backend URL

## Environment

The frontend is configured to connect to the backend at `http://localhost:8000`.
Make sure the backend is running before starting the frontend.

## Styling

This project uses Tailwind CSS for styling. The configuration is in `tailwind.config.js`.