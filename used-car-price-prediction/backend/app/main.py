from pathlib import Path

import sys
import joblib
import numpy as np
import pandas as pd
from app.custom_transformers import DataFrameSelector
from fastapi import FastAPI, Depends, HTTPException, status
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session
from sklearn.base import BaseEstimator, TransformerMixin
from app.database import Base, engine, get_db
from app import models, schemas
from app.auth import (
    hash_password,
    verify_password,
    create_access_token,
    get_current_user
)

# Tạo bảng database nếu chưa tồn tại
Base.metadata.create_all(bind=engine)

app = FastAPI(
    title="Used Car Price Prediction API",
    description="API dự đoán giá xe ô tô cũ có đăng ký, đăng nhập và JWT",
    version="1.0.0"
)

# Cho phép React frontend gọi API
origins = [
    "http://localhost:5173",
    "http://127.0.0.1:5173",
    "http://localhost:3000",
    "http://127.0.0.1:3000",
]


app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=False,
    allow_methods=["*"],
    allow_headers=["*"],
)

class DataFrameSelector(BaseEstimator, TransformerMixin):
    """
    Class này phải giống class trong notebook lúc train model.
    """

    def __init__(self, attribute_names):
        self.attribute_names = attribute_names

    def fit(self, X, y=None):
        return self

    def transform(self, X):
        return X[self.attribute_names].values


sys.modules["__main__"].DataFrameSelector = DataFrameSelector
# Đường dẫn model pipeline
BASE_DIR = Path(__file__).resolve().parent.parent
MODEL_PATH = BASE_DIR / "models" / "car_price_pipeline.pkl"

print("BASE_DIR:", BASE_DIR)
print("MODEL_PATH:", MODEL_PATH)
print("MODEL EXISTS:", MODEL_PATH.exists())

try:
    pipeline = joblib.load(MODEL_PATH)
    print("Load model thành công")
except Exception as e:
    pipeline = None
    print("Lỗi khi load model:", repr(e))

# Load model một lần khi server khởi động
try:
    pipeline = joblib.load(MODEL_PATH)
except Exception as e:
    pipeline = None
    print(f"Lỗi khi load model: {e}")


@app.get("/")
def root():
    return {
        "message": "Used Car Price Prediction API is running"
    }


@app.post("/auth/register", response_model=schemas.UserResponse)
def register(
    user_data: schemas.UserCreate,
    db: Session = Depends(get_db)
):
    """
    Đăng ký tài khoản mới.
    """

    existing_user = db.query(models.User).filter(
        models.User.username == user_data.username
    ).first()

    if existing_user:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Tên đăng nhập đã tồn tại"
        )

    new_user = models.User(
        username=user_data.username,
        hashed_password=hash_password(user_data.password)
    )

    db.add(new_user)
    db.commit()
    db.refresh(new_user)

    return new_user


@app.post("/auth/login", response_model=schemas.Token)
def login(
    user_data: schemas.UserCreate,
    db: Session = Depends(get_db)
):
    """
    Đăng nhập và trả về JWT token.
    """

    user = db.query(models.User).filter(
        models.User.username == user_data.username
    ).first()

    if not user:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Sai tên đăng nhập hoặc mật khẩu"
        )

    if not verify_password(user_data.password, user.hashed_password):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Sai tên đăng nhập hoặc mật khẩu"
        )

    access_token = create_access_token(
        data={"sub": user.username}
    )

    return {
        "access_token": access_token,
        "token_type": "bearer"
    }


@app.post("/predict", response_model=schemas.PredictResponse)
def predict_price(
    car_data: schemas.CarInput,
    current_user: models.User = Depends(get_current_user)
):
    if pipeline is None:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Không thể load model. Kiểm tra file car_price_pipeline.pkl"
        )

    try:
        # Tạo car_age giống notebook
        car_age = 2026 - car_data.Year

        # Tạo age_groups giống notebook
        if car_age <= 3:
            age_groups = "New"
        elif car_age <= 8:
            age_groups = "Mid-age"
        else:
            age_groups = "Old"

        # Tạo mileage_groups giống notebook
        if car_data.Kms_Driven <= 15000:
            mileage_groups = "Low"
        elif car_data.Kms_Driven <= 50000:
            mileage_groups = "Moderate"
        else:
            mileage_groups = "High"

        # Tạo car_segment giống notebook
        if car_data.Fuel_Type == "Diesel" and car_data.Transmission == "Automatic":
            car_segment = "Premium Diesel"
        elif car_data.Transmission == "Automatic":
            car_segment = "Standard Automatic"
        else:
            car_segment = "Normal Manual"

        # DataFrame phải có đúng các cột mà model đã train
        input_df = pd.DataFrame([{
            "Present_Price": float(car_data.Present_Price),
            "Kms_Driven": int(car_data.Kms_Driven),
            "Fuel_Type": str(car_data.Fuel_Type),
            "Seller_Type": str(car_data.Seller_Type),
            "Transmission": str(car_data.Transmission),
            "Owner": int(car_data.Owner),
            "car_age": int(car_age),
            "age_groups": str(age_groups),
            "mileage_groups": str(mileage_groups),
            "car_segment": str(car_segment)
        }])

        print("INPUT_DF:")
        print(input_df)
        print("DTYPES:")
        print(input_df.dtypes)

        raw_prediction = pipeline.predict(input_df)

        # Notebook train trực tiếp Selling_Price, không phải log10
        predicted_price = round(float(raw_prediction[0]), 2)

        return {
            "predicted_price": predicted_price
        }

    except Exception as e:
        print("PREDICT ERROR:", repr(e))

        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Lỗi khi dự đoán: {str(e)}"
        )


@app.get("/me", response_model=schemas.UserResponse)
def get_me(
    current_user: models.User = Depends(get_current_user)
):
    """
    Kiểm tra người dùng hiện tại từ token.
    """
    return current_user