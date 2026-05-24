# Used Car Price Prediction Backend

This is the backend for the Used Car Price Prediction application, built with FastAPI.

## Features

- User authentication (register, login, JWT-based)
- Protected endpoints
- Car price prediction endpoint (uses a pre-trained model)

## Setup

1. Create a virtual environment:
   ```
   python -m venv venv
   source venv/bin/activate  # On Windows: venv\Scripts\activate
   ```

2. Install dependencies:
   ```
   pip install -r requirements.txt
   ```

3. Run the server:
   ```
   uvicorn app.main:app --reload
   ```

4. The server will be available at `http://localhost:8000`

## API Endpoints

- `POST /register` - Register a new user
- `POST /token` - Login and get access token
- `GET /users/me` - Get current user info (protected)
- `POST /predict` - Predict car price (protected)

## Model

The model pipeline is expected to be in `models/car_price_pipeline.pkl`.
Currently, it's a placeholder. Replace it with your actual trained model pipeline.

## Environment Variables

You can set the following environment variables (or create a `.env` file):

- `SECRET_KEY`: Secret key for JWT signing
- `ALGORITHM`: Algorithm for JWT (default: HS256)
- `ACCESS_TOKEN_EXPIRE_MINUTES`: Token expiration time (default: 30)
- `DATABASE_URL`: Database URL (default: sqlite:///./cars.db)
- `BACKEND_CORS_ORIGINS`: Comma-separated list of allowed CORS origins
