export default function AIResult({ result }) {
  if (!result) return null;

  return (
    <div className="mt-4 p-4 bg-green-100 text-green-800 rounded-md w-full max-w-md">
      <h3 className="font-bold">Prediction Result:</h3>
      <p>{result}</p>
    </div>
  );
}
