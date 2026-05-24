from pydantic import BaseModel, Field


# Schema dùng khi đăng ký / đăng nhập
class UserCreate(BaseModel):
    username: str = Field(..., min_length=3, max_length=50)
    password: str = Field(..., min_length=6)


# Schema trả về thông tin user
class UserResponse(BaseModel):
    id: int
    username: str

    class Config:
        from_attributes = True


# Schema trả về token sau khi login
class Token(BaseModel):
    access_token: str
    token_type: str


# Schema dữ liệu xe đầu vào
class CarInput(BaseModel):
    Present_Price: float
    Year: int
    Kms_Driven: int
    Fuel_Type: str
    Transmission: str
    Seller_Type: str
    Owner: int


# Schema trả về kết quả dự đoán
class PredictResponse(BaseModel):
    predicted_price: float