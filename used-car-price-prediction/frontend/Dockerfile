# 1. Sử dụng Node.js bản nhẹ
FROM node:20-alpine

# 2. Đặt thư mục làm việc trong container là /app
WORKDIR /app

# 3. Copy các file quản lý thư viện vào trước
COPY package*.json ./

# 4. Cài đặt các thư viện Node.js (React, Vite, Tailwind...)
RUN npm install

# 5. Copy toàn bộ mã nguồn frontend vào container
COPY . .

# 6. Mở cổng 5173 (Cổng mặc định của Vite)
EXPOSE 5173

# 7. Lệnh chạy Frontend ở chế độ Development (để khi sửa code ở máy thật thì web tự cập nhật)
CMD ["npm", "run", "dev", "--", "--host"]