from datetime import datetime
from pydantic import BaseModel, Field


class UserCreate(BaseModel):
    username: str = Field(..., min_length=3, max_length=50)
    password: str = Field(..., min_length=6)


class UserResponse(BaseModel):
    id: int
    username: str

    class Config:
        from_attributes = True


class Token(BaseModel):
    access_token: str
    token_type: str


class CarInput(BaseModel):
    Car_Name: str
    model_name: str

    Present_Price: float
    Year: int
    Kms_Driven: int

    Fuel_Type: str
    Transmission: str
    Seller_Type: str
    Owner: int


class PredictResponse(BaseModel):
    predicted_price: float
    model_name: str


class PredictionHistoryResponse(BaseModel):
    id: int
    car_name: str
    model_name: str

    present_price: float
    year: int
    kms_driven: int

    fuel_type: str
    transmission: str
    seller_type: str
    owner: int

    predicted_price: float
    created_at: datetime

    class Config:
        from_attributes = True