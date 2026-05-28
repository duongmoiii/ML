import { useEffect, useState } from "react";
import axios from "axios";
import { useAuth } from "../context/AuthContext";
import PredictResult from "./PredictResult";

const CarForm = () => {
  const { token, API_URL } = useAuth();


  const [cars, setCars] = useState([]);
  const [models, setModels] = useState([]);
  const [history, setHistory] = useState([]);

  const [formData, setFormData] = useState({
    Car_Name: "",
    model_name: "",
    Present_Price: 0,
    Year: 2018,
    Kms_Driven: 0,
    Fuel_Type: "Petrol",
    Transmission: "Manual",
    Seller_Type: "Dealer",
    Owner: 0
  });

  const [result, setResult] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const currentYear = Number(formData.Year);

  const selectedCar = cars.find(
    (car) => car.Car_Name === formData.Car_Name
  );

  const fetchHistory = async () => {
    try {
      const response = await axios.get(`${API_URL}/prediction-history`, {
        headers: {
          Authorization: `Bearer ${token}`
        }
      });

      setHistory(response.data || []);
    } catch (err) {
      console.error("Lỗi khi tải lịch sử:", err);
    }
  };

  useEffect(() => {
    const fetchInitialData = async () => {
      try {
        const [carsResponse, modelsResponse] = await Promise.all([
          axios.get(`${API_URL}/cars`),
          axios.get(`${API_URL}/models`)
        ]);

        const carList = carsResponse.data.cars || [];
        const modelList = modelsResponse.data.models || [];

        setCars(carList);
        setModels(modelList);

        const firstCar = carList[0];
        const firstModel = modelList[0];

        if (firstCar || firstModel) {
          setFormData((prev) => ({
            ...prev,
            row_id: firstCar?.row_id ?? "",
            Car_Name: firstCar?.Car_Name || "",
            Present_Price: firstCar?.Present_Price || 0,
            Year: firstCar?.Year || 2018,

            // Cho người dùng nhập tay, không lấy từ dataset
            Kms_Driven: 0,

            Fuel_Type: firstCar?.Fuel_Type || "Petrol",
            Transmission: firstCar?.Transmission || "Manual",
            Seller_Type: firstCar?.Seller_Type || "Dealer",

            // Mặc định 0, không lấy từ dataset
            Owner: 0,

            model_name: firstModel || ""
          }));
        }
      } catch (err) {
        console.error("Lỗi khi tải dữ liệu ban đầu:", err);
        setError("Không thể tải danh sách xe hoặc danh sách model.");
      }
    };

    fetchInitialData();
  }, [API_URL]);

  useEffect(() => {
    if (token) {
      fetchHistory();
    }
  }, [token]);

  const handleChange = (e) => {
    const { name, value, type } = e.target;

    if (name === "Car_Name") {
      const selected = cars.find((car) => car.Car_Name === value);

      setFormData({
          ...formData,
          Car_Name: value,
          Present_Price: selected ? selected.Present_Price : 0,
          Fuel_Type: selected?.Fuel_Types?.[0] || "Petrol",
          Transmission: selected?.Transmissions?.[0] || "Manual",
          Seller_Type: selected?.Seller_Types?.[0] || "Dealer",

          // Giữ nguyên số đời chủ người dùng đang chọn
          Owner: formData.Owner
        });

      return;
    }

    setFormData({
      ...formData,
      [name]:
        type === "number" || name === "Year" || name === "Owner"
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
      await fetchHistory();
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
          Chọn loại xe, chọn model học máy, nhập thông tin xe và xem lịch sử
          dự đoán ngay bên dưới.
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
                Model dự đoán
              </label>

              <select
                name="model_name"
                value={formData.model_name}
                onChange={handleChange}
                className="w-full rounded-lg border border-slate-300 px-4 py-2 focus:border-blue-500 focus:outline-none"
              >
                {models.map((model) => (
                  <option key={model} value={model}>
                    {model}
                  </option>
                ))}
              </select>

              <p className="mt-1 text-xs text-slate-500">
                Chọn một trong ba model đã huấn luyện.
              </p>
            </div>

            <div>
              <label className="mb-1 block text-sm font-medium text-slate-700">
                Loại xe
              </label>

              <select
                name="Car_Name"
                value={formData.Car_Name}
                onChange={handleChange}
                className="w-full rounded-lg border border-slate-300 px-4 py-2 focus:border-blue-500 focus:outline-none"
              >
                {cars.map((car) => (
                  <option key={car.Car_Name} value={car.Car_Name}>
                    {car.Car_Name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1 block text-sm font-medium text-slate-700">
                Giá xe mới tại showroom
              </label>

              <input
                type="number"
                step="0.01"
                name="Present_Price"
                value={formData.Present_Price}
                readOnly
                className="w-full rounded-lg border border-slate-300 bg-slate-100 px-4 py-2 text-slate-700 focus:outline-none"
              />

              <p className="mt-1 text-xs text-slate-500">
                Đơn vị: Triệu VNĐ.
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
                placeholder="Nhập số km đã đi"
              />

              <p className="mt-1 text-xs text-slate-500">
                Nhập thủ công số km thực tế của xe.
              </p>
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
                {(selectedCar?.Fuel_Types || []).map((fuel) => (
                  <option key={fuel} value={fuel}>
                    {fuel}
                  </option>
                ))}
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
                {(selectedCar?.Transmissions || []).map((transmission) => (
                  <option key={transmission} value={transmission}>
                    {transmission}
                  </option>
                ))}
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
                {(selectedCar?.Seller_Types || []).map((seller) => (
                  <option key={seller} value={seller}>
                    {seller}
                  </option>
                ))}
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
                {[0, 1, 2, 3].map((owner) => (
                  <option key={owner} value={owner}>
                    {owner}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="mt-8">
            <button
              type="submit"
              disabled={loading || cars.length === 0 || models.length === 0}
              className="w-full rounded-xl bg-blue-600 px-6 py-4 text-lg font-bold text-white shadow-md transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:bg-blue-300"
            >
              {loading ? "Đang định giá..." : "Định giá xe"}
            </button>
          </div>
        </form>

        {loading && (
          <div className="mt-6 text-center text-sm font-medium text-blue-600">
            Hệ thống đang xử lý dữ liệu và gọi model dự đoán...
          </div>
        )}

        <PredictResult result={result} />
      </div>

      <div className="mt-8 rounded-2xl bg-white p-8 shadow-xl">
        <h2 className="mb-6 text-xl font-bold text-slate-800">
          Lịch sử dự đoán
        </h2>

        {history.length === 0 ? (
          <p className="text-sm text-slate-500">
            Chưa có lịch sử dự đoán.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-sm">
              <thead>
                <tr className="bg-slate-100 text-left text-slate-700">
                  <th className="border px-3 py-2">Thời gian</th>
                  <th className="border px-3 py-2">Xe</th>
                  <th className="border px-3 py-2">Model</th>
                  <th className="border px-3 py-2">Năm</th>
                  <th className="border px-3 py-2">Km</th>
                  <th className="border px-3 py-2">Nhiên liệu</th>
                  <th className="border px-3 py-2">Hộp số</th>
                  <th className="border px-3 py-2">Dự đoán</th>
                </tr>
              </thead>

              <tbody>
                {history.map((item) => (
                  <tr key={item.id} className="hover:bg-slate-50">
                    <td className="border px-3 py-2">
                      {new Date(item.created_at).toLocaleString("vi-VN")}
                    </td>
                    <td className="border px-3 py-2">{item.car_name}</td>
                    <td className="border px-3 py-2">{item.model_name}</td>
                    <td className="border px-3 py-2">{item.year}</td>
                    <td className="border px-3 py-2">
                      {item.kms_driven.toLocaleString("vi-VN")}
                    </td>
                    <td className="border px-3 py-2">{item.fuel_type}</td>
                    <td className="border px-3 py-2">{item.transmission}</td>
                    <td className="border px-3 py-2 font-bold text-green-700">
                      {item.predicted_price.toLocaleString("vi-VN")} Triệu VNĐ
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default CarForm;