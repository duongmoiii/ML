# 1. Sử dụng Python phiên bản nhẹ (slim)
FROM python:3.10-slim

# 2. Đặt thư mục làm việc trong container là /app
WORKDIR /app

# 3. Cài đặt các thư viện hệ thống cần thiết (nếu mô hình ML cần biên dịch một số gói)
RUN apt-get update && apt-get install -y --no-install-recommends \
    build-essential \
    && rm -rf /var/lib/apt/lists/*

# 4. Copy file requirements.txt vào trước để tận dụng Docker cache
COPY requirements.txt .

# 5. Cài đặt các thư viện Python (numpy, pandas, scikit-learn, fastapi...)
RUN pip install --no-cache-dir -r requirements.txt

# 6. Copy toàn bộ code từ thư mục backend/ ở máy thật vào /app trong container
COPY . .

# 7. Mở cổng 8000 cho Backend
EXPOSE 8000

# 8. Lệnh khởi chạy backend (Giả sử bạn dùng FastAPI và Uvicorn)
# Nếu bạn dùng Flask, hãy đổi thành: CMD ["python", "app/main.py"]
CMD ["uvicorn", "app.main.py:app", "--host", "0.0.0.0", "--port", "8000"]