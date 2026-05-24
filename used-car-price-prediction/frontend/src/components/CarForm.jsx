import { useState } from "react";
import axios from "axios";
import { useAuth } from "../context/AuthContext";
import PredictResult from "./PredictResult";

const CarForm = () => {
  const { token, API_URL } = useAuth();

  const [formData, setFormData] = useState({
  Present_Price: 5.0,
  Year: 2018,
  Kms_Driven: 30000,
  Fuel_Type: "Petrol",
  Transmission: "Manual",
  Seller_Type: "Dealer",
  Owner: 0
});

  const [result, setResult] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const currentYear = Number(formData.Year);

  const handleChange = (e) => {
    const { name, value, type } = e.target;

    setFormData({
      ...formData,
      [name]: type === "number" || name === "Year" || name === "Owner"
        ? Number(value)
        : value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    setError("");
    setResult(null);
    setLoading(true);

    try {
      const response = await axios.post(
        `${API_URL}/predict`,
        formData,
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      setResult(response.data);
    } catch (err) {
      setError(
        err.response?.data?.detail ||
          "Không thể dự đoán giá xe. Vui lòng kiểm tra backend hoặc dữ liệu nhập."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto mt-8 max-w-6xl px-4">
      <div className="mb-8 rounded-2xl bg-white p-8 shadow-lg">
        <h1 className="text-center text-3xl font-extrabold text-slate-800">
          HỆ THỐNG ĐỊNH GIÁ VÀ DỰ ĐOÁN GIÁ XE Ô TÔ CŨ
        </h1>

        <p className="mx-auto mt-4 max-w-3xl text-center text-slate-600">
          Hệ thống sử dụng mô hình học máy để ước lượng giá bán xe cũ dựa trên
          các yếu tố quan trọng như giá xe mới tại showroom, năm sản xuất,
          phân khúc xe, số km đã đi, loại nhiên liệu, hộp số, loại người bán
          và số đời chủ trước.
        </p>
      </div>

      <div className="rounded-2xl bg-white p-8 shadow-xl">
        <h2 className="mb-6 text-xl font-bold text-slate-800">
          Nhập thông tin xe cần định giá
        </h2>

        {error && (
          <div className="mb-5 rounded-lg bg-red-100 px-4 py-3 text-sm text-red-700">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            <div>
              <label className="mb-1 block text-sm font-medium text-slate-700">
                Giá xe mới tại showroom
              </label>
              <input
                type="number"
                step="0.01"
                name="Present_Price"
                value={formData.Present_Price}
                onChange={handleChange}
                required
                className="w-full rounded-lg border border-slate-300 px-4 py-2 focus:border-blue-500 focus:outline-none"
              />
              <p className="mt-1 text-xs text-slate-500">
                Đơn vị thường dùng trong dataset: Lakhs
              </p>
            </div>

            <div>
              <label className="mb-1 block text-sm font-medium text-slate-700">
                Năm sản xuất: {currentYear}
              </label>
              <input
                type="range"
                name="Year"
                min="2003"
                max="2026"
                value={formData.Year}
                onChange={handleChange}
                className="w-full"
              />
              <div className="mt-1 flex justify-between text-xs text-slate-500">
                <span>2003</span>
                <span>2026</span>
              </div>
            </div>

          

            <div>
              <label className="mb-1 block text-sm font-medium text-slate-700">
                Số km đã đi
              </label>
              <input
                type="number"
                name="Kms_Driven"
                value={formData.Kms_Driven}
                onChange={handleChange}
                required
                min="0"
                className="w-full rounded-lg border border-slate-300 px-4 py-2 focus:border-blue-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1 block text-sm font-medium text-slate-700">
                Loại nhiên liệu
              </label>
              <select
                name="Fuel_Type"
                value={formData.Fuel_Type}
                onChange={handleChange}
                className="w-full rounded-lg border border-slate-300 px-4 py-2 focus:border-blue-500 focus:outline-none"
              >
                <option value="Petrol">Petrol</option>
                <option value="Diesel">Diesel</option>
                <option value="CNG">CNG</option>
              </select>
            </div>

            <div>
              <label className="mb-1 block text-sm font-medium text-slate-700">
                Hộp số
              </label>
              <select
                name="Transmission"
                value={formData.Transmission}
                onChange={handleChange}
                className="w-full rounded-lg border border-slate-300 px-4 py-2 focus:border-blue-500 focus:outline-none"
              >
                <option value="Manual">Manual</option>
                <option value="Automatic">Automatic</option>
              </select>
            </div>

            <div>
              <label className="mb-1 block text-sm font-medium text-slate-700">
                Loại người bán
              </label>
              <select
                name="Seller_Type"
                value={formData.Seller_Type}
                onChange={handleChange}
                className="w-full rounded-lg border border-slate-300 px-4 py-2 focus:border-blue-500 focus:outline-none"
              >
                <option value="Dealer">Dealer</option>
                <option value="Individual">Individual</option>
              </select>
            </div>

            <div>
              <label className="mb-1 block text-sm font-medium text-slate-700">
                Số đời chủ trước
              </label>
              <select
                name="Owner"
                value={formData.Owner}
                onChange={handleChange}
                className="w-full rounded-lg border border-slate-300 px-4 py-2 focus:border-blue-500 focus:outline-none"
              >
                <option value={0}>0</option>
                <option value={1}>1</option>
                <option value={3}>3</option>
              </select>
            </div>
          </div>

          <div className="mt-8">
            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-xl bg-blue-600 px-6 py-4 text-lg font-bold text-white shadow-md transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:bg-blue-300"
            >
              {loading ? "Đang định giá..." : "Định giá xe"}
            </button>
          </div>
        </form>

        {loading && (
          <div className="mt-6 text-center text-sm font-medium text-blue-600">
            Hệ thống đang xử lý dữ liệu và gọi mô hình dự đoán...
          </div>
        )}

        <PredictResult result={result} />
      </div>
    </div>
  );
};

export default CarForm;