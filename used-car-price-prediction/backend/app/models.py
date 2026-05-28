from sqlalchemy import Column, Integer, String, Float, ForeignKey, DateTime
from sqlalchemy.sql import func
from app.database import Base


class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    username = Column(String, unique=True, index=True, nullable=False)
    hashed_password = Column(String, nullable=False)


class PredictionHistory(Base):
    __tablename__ = "prediction_histories"

    id = Column(Integer, primary_key=True, index=True)

    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)

    car_name = Column(String, nullable=False)
    model_name = Column(String, nullable=False)

    present_price = Column(Float, nullable=False)
    year = Column(Integer, nullable=False)
    kms_driven = Column(Integer, nullable=False)

    fuel_type = Column(String, nullable=False)
    transmission = Column(String, nullable=False)
    seller_type = Column(String, nullable=False)
    owner = Column(Integer, nullable=False)

    predicted_price = Column(Float, nullable=False)

    created_at = Column(DateTime(timezone=True), server_default=func.now())