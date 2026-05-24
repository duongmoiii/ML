import { useState } from "react";
import { useAuth } from "../context/AuthContext";

const Register = ({ setCurrentPage }) => {
  const { register } = useAuth();

  const [formData, setFormData] = useState({
    username: "",
    password: "",
    confirmPassword: ""
  });

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    setError("");
    setSuccess("");

    if (formData.password !== formData.confirmPassword) {
      setError("Mật khẩu xác nhận không khớp.");
      return;
    }

    if (formData.password.length < 6) {
      setError("Mật khẩu phải có ít nhất 6 ký tự.");
      return;
    }

    setLoading(true);

    try {
      await register(formData.username, formData.password);

      setSuccess("Đăng ký thành công. Bạn có thể đăng nhập ngay.");
      setFormData({
        username: "",
        password: "",
        confirmPassword: ""
      });

      setTimeout(() => {
        setCurrentPage("login");
      }, 1000);
    } catch (err) {
  console.log("REGISTER ERROR:", err);
  console.log("ERROR RESPONSE:", err.response);
  console.log("ERROR REQUEST:", err.request);

  const detail = err.response?.data?.detail;

  if (Array.isArray(detail)) {
    setError(detail.map((item) => item.msg).join(", "));
  } else if (detail) {
    setError(detail);
  } else if (err.code === "ERR_NETWORK") {
    setError("Lỗi kết nối hoặc CORS. Kiểm tra backend, API_URL và CORS.");
  } else if (err.request) {
    setError("Không nhận được phản hồi từ backend. Kiểm tra FastAPI đã chạy chưa.");
  } else {
    setError("Đăng ký thất bại: " + err.message);
  }
} finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto mt-10 max-w-md rounded-2xl bg-white p-8 shadow-xl">
      <h2 className="mb-2 text-center text-2xl font-bold text-slate-800">
        Tạo tài khoản
      </h2>

      <p className="mb-6 text-center text-sm text-slate-500">
        Tạo tài khoản để sử dụng chức năng dự đoán giá xe.
      </p>

      {error && (
        <div className="mb-4 rounded-lg bg-red-100 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}

      {success && (
        <div className="mb-4 rounded-lg bg-green-100 px-4 py-3 text-sm text-green-700">
          {success}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="mb-1 block text-sm font-medium text-slate-700">
            Tên đăng nhập
          </label>
          <input
            type="text"
            name="username"
            value={formData.username}
            onChange={handleChange}
            required
            minLength={3}
            className="w-full rounded-lg border border-slate-300 px-4 py-2 focus:border-blue-500 focus:outline-none"
            placeholder="Ví dụ: nguyenvana"
          />
        </div>

        <div>
          <label className="mb-1 block text-sm font-medium text-slate-700">
            Mật khẩu
          </label>
          <input
            type="password"
            name="password"
            value={formData.password}
            onChange={handleChange}
            required
            minLength={6}
            className="w-full rounded-lg border border-slate-300 px-4 py-2 focus:border-blue-500 focus:outline-none"
            placeholder="Ít nhất 6 ký tự"
          />
        </div>

        <div>
          <label className="mb-1 block text-sm font-medium text-slate-700">
            Xác nhận mật khẩu
          </label>
          <input
            type="password"
            name="confirmPassword"
            value={formData.confirmPassword}
            onChange={handleChange}
            required
            className="w-full rounded-lg border border-slate-300 px-4 py-2 focus:border-blue-500 focus:outline-none"
            placeholder="Nhập lại mật khẩu"
          />
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full rounded-lg bg-blue-600 px-4 py-3 font-semibold text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:bg-blue-300"
        >
          {loading ? "Đang đăng ký..." : "Đăng ký"}
        </button>
      </form>

      <p className="mt-5 text-center text-sm text-slate-600">
        Đã có tài khoản?{" "}
        <button
          onClick={() => setCurrentPage("login")}
          className="font-semibold text-blue-600 hover:underline"
        >
          Đăng nhập
        </button>
      </p>
    </div>
  );
};

export default Register;