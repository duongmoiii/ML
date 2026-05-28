from pathlib import Path
import sys

import joblib
import pandas as pd

from sklearn.base import BaseEstimator, TransformerMixin

from fastapi import FastAPI, Depends, HTTPException, status
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session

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
    Class custom phải giống class lúc train model.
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
DATA_PATH = BASE_DIR / "data" / "Car_dataset.csv"

MODEL_FILES = {
    "RandomForest": "top_1_RandomForestRegressor_StandardScaler.pkl",
    "DecisionTree": "top_2_DecisionTreeRegressor_MinMaxScaler.pkl",
    "KNeighbors": "top_3_KNeighborsRegressor_RobustScaler.pkl",
}

loaded_models = {}

for model_display_name, filename in MODEL_FILES.items():
    model_path = BASE_DIR / "models" / filename

    try:
        loaded_models[model_display_name] = joblib.load(model_path)
        print(f"Load model thành công: {model_display_name}")
    except Exception as e:
        print(f"Lỗi khi load model {model_display_name}:", repr(e))

@app.get("/models")
def get_models():
    """
    Trả về danh sách model đang load được.
    """

    return {
        "models": list(loaded_models.keys())
    }

DATA_PATH = BASE_DIR / "data" / "Car_dataset.csv"
@app.get("/cars")
def get_cars():
    """
    Trả về danh sách xe từ Car_dataset.csv.
    """

    try:
        df = pd.read_csv(DATA_PATH)

        cars = []

        for car_name, group in df.groupby("Car_Name"):
            present_price = round(float(group["Present_Price"].mean()), 2)

            fuel_types = sorted(group["Fuel_Type"].dropna().unique().tolist())
            transmissions = sorted(group["Transmission"].dropna().unique().tolist())
            seller_types = sorted(group["Seller_Type"].dropna().unique().tolist())
            owners = sorted(group["Owner"].dropna().unique().tolist())

            cars.append({
                "Car_Name": car_name,
                "Present_Price": present_price,
                "Fuel_Types": fuel_types,
                "Transmissions": transmissions,
                "Seller_Types": seller_types,
                "Owners": owners
            })

        cars = sorted(cars, key=lambda x: x["Car_Name"])

        return {
            "cars": cars
        }

    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail=f"Không thể đọc file Car_dataset.csv: {str(e)}"
        )
        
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
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user)
):
    """
    Dự đoán giá xe bằng model người dùng chọn.
    Sau khi dự đoán xong, lưu vào lịch sử.
    """

    if car_data.model_name not in loaded_models:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Model không hợp lệ hoặc chưa được load"
        )

    selected_model = loaded_models[car_data.model_name]

    try:
        car_age = 2026 - car_data.Year

        if car_age <= 3:
            age_groups = "New"
        elif car_age <= 8:
            age_groups = "Mid-age"
        else:
            age_groups = "Old"

        if car_data.Kms_Driven <= 15000:
            mileage_groups = "Low"
        elif car_data.Kms_Driven <= 50000:
            mileage_groups = "Moderate"
        else:
            mileage_groups = "High"

        if car_data.Fuel_Type == "Diesel" and car_data.Transmission == "Automatic":
            car_segment = "Premium Diesel"
        elif car_data.Transmission == "Automatic":
            car_segment = "Standard Automatic"
        else:
            car_segment = "Normal Manual"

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

        print("MODEL ĐANG CHẠY:", car_data.model_name)
        print(input_df)

        raw_prediction = selected_model.predict(input_df)

        predicted_price = round(float(raw_prediction[0]), 2)

        history = models.PredictionHistory(
            user_id=current_user.id,
            car_name=car_data.Car_Name,
            model_name=car_data.model_name,
            present_price=car_data.Present_Price,
            year=car_data.Year,
            kms_driven=car_data.Kms_Driven,
            fuel_type=car_data.Fuel_Type,
            transmission=car_data.Transmission,
            seller_type=car_data.Seller_Type,
            owner=car_data.Owner,
            predicted_price=predicted_price
        )

        db.add(history)
        db.commit()

        return {
            "predicted_price": predicted_price,
            "model_name": car_data.model_name
        }

    except Exception as e:
        print("PREDICT ERROR:", repr(e))

        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Lỗi khi dự đoán: {str(e)}"
        )
        
@app.get("/prediction-history", response_model=list[schemas.PredictionHistoryResponse])
def get_prediction_history(
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user)
):
    """
    Lấy lịch sử dự đoán của user đang đăng nhập.
    """

    histories = (
        db.query(models.PredictionHistory)
        .filter(models.PredictionHistory.user_id == current_user.id)
        .order_by(models.PredictionHistory.created_at.desc())
        .limit(20)
        .all()
    )

    return histories        


@app.get("/me", response_model=schemas.UserResponse)
def get_me(
    current_user: models.User = Depends(get_current_user)
):
    """
    Kiểm tra người dùng hiện tại từ token.
    """
    return current_user