from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker, declarative_base
from app.config import DATABASE_URL

# SQLite cần thêm connect_args để chạy ổn với FastAPI
engine = create_engine(
    DATABASE_URL,
    connect_args={"check_same_thread": False}
)

# Tạo session làm việc với database
SessionLocal = sessionmaker(
    autocommit=False,
    autoflush=False,
    bind=engine
)

# Base class để các model kế thừa
Base = declarative_base()


# Dependency dùng trong FastAPI để lấy DB session
def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()