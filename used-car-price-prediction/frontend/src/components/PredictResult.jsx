const PredictResult = ({ result }) => {
  if (!result) return null;

  return (
    <div className="mt-8 rounded-2xl border border-green-200 bg-green-100 p-6 text-center shadow-md">
      <p className="mb-2 text-sm font-medium uppercase tracking-wide text-green-700">
        Giá xe dự đoán
      </p>

      <h2 className="text-4xl font-extrabold text-green-800">
        {result.predicted_price.toLocaleString("vi-VN")} Lakhs
      </h2>

      <p className="mt-3 text-sm text-green-700">
        Kết quả được suy ra từ mô hình học máy đã huấn luyện.
      </p>
    </div>
  );
};

export default PredictResult;