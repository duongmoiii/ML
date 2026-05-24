from datetime import timedelta

# Khóa bí mật dùng để ký JWT.
# Khi deploy thật, nên đưa SECRET_KEY vào biến môi trường.
SECRET_KEY = "your-super-secret-key-change-this"

# Thuật toán ký JWT
ALGORITHM = "HS256"

# Thời gian hết hạn token
ACCESS_TOKEN_EXPIRE_MINUTES = 30

# Đường dẫn database SQLite
DATABASE_URL = "sqlite:///./used_car_app.db"