import { useAuth } from "../context/AuthContext";

const Navbar = ({ currentPage, setCurrentPage }) => {
  const { isAuthenticated, username, logout } = useAuth();

  return (
    <nav className="bg-slate-900 text-white shadow-lg">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
        <div>
          <h1 className="text-lg font-bold">
            Used Car Price Prediction
          </h1>
          <p className="text-xs text-slate-300">
            Hệ thống định giá xe ô tô cũ
          </p>
        </div>

        {!isAuthenticated ? (
          <div className="flex gap-3">
            <button
              onClick={() => setCurrentPage("login")}
              className={`rounded-lg px-4 py-2 text-sm font-medium transition ${
                currentPage === "login"
                  ? "bg-blue-500"
                  : "bg-slate-700 hover:bg-slate-600"
              }`}
            >
              Đăng nhập
            </button>

            <button
              onClick={() => setCurrentPage("register")}
              className={`rounded-lg px-4 py-2 text-sm font-medium transition ${
                currentPage === "register"
                  ? "bg-blue-500"
                  : "bg-slate-700 hover:bg-slate-600"
              }`}
            >
              Đăng ký
            </button>
          </div>
        ) : (
          <div className="flex items-center gap-4">
            <span className="text-sm text-slate-200">
              Xin chào, <b>{username}</b>
            </span>

            <button
              onClick={logout}
              className="rounded-lg bg-red-500 px-4 py-2 text-sm font-semibold hover:bg-red-600"
            >
              Đăng xuất
            </button>
          </div>
        )}
      </div>
    </nav>
  );
};

export default Navbar;