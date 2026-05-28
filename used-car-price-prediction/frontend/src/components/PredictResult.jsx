const PredictResult = ({ result }) => {
  if (!result) return null;

  return (
    <div className="mt-8 rounded-2xl border border-green-200 bg-green-100 p-6 text-center shadow-md">
      <p className="mb-2 text-sm font-medium uppercase tracking-wide text-green-700">
        Giá xe dự đoán
      </p>

      <h2 className="text-4xl font-extrabold text-green-800">
        {result.predicted_price.toLocaleString("vi-VN")} Triệu VNĐ
      </h2>

      <p className="mt-3 text-sm text-green-700">
        Model sử dụng: <b>{result.model_name}</b>
      </p>
    </div>
  );
};

export default PredictResult;