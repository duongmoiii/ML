import { useState } from "react";
import { useAuth } from "./context/AuthContext";
import Navbar from "./components/Navbar";
import Login from "./components/Login";
import Register from "./components/Register";
import CarForm from "./components/CarForm";

const App = () => {
  const { isAuthenticated, loading } = useAuth();

  const [currentPage, setCurrentPage] = useState("login");

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-100">
        <div className="rounded-xl bg-white px-8 py-6 shadow-lg">
          <p className="font-medium text-slate-700">
            Đang tải ứng dụng...
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-100">
      <Navbar
        currentPage={currentPage}
        setCurrentPage={setCurrentPage}
      />

      {!isAuthenticated ? (
        <main className="px-4">
          {currentPage === "login" ? (
            <Login setCurrentPage={setCurrentPage} />
          ) : (
            <Register setCurrentPage={setCurrentPage} />
          )}
        </main>
      ) : (
        <main className="pb-12">
          
          <CarForm />
        </main>
      )}
    </div>
  );
};

export default App;