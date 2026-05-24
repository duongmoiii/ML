from sqlalchemy import Column, Integer, String
from app.database import Base


class User(Base):
    __tablename__ = "users"

    # Khóa chính
    id = Column(Integer, primary_key=True, index=True)

    # Tên đăng nhập, không được trùng
    username = Column(String, unique=True, index=True, nullable=False)

    # Mật khẩu đã được băm
    hashed_password = Column(String, nullable=False)