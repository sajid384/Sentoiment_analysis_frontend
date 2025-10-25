"use client";
import { useState } from "react";

export default function Home() {
  const [texts, setTexts] = useState("");      // user input (text or multiple)
  const [sentiment, setSentiment] = useState(""); // labels (for accuracy check)
  const [result, setResult] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async () => {
    setLoading(true);
    setResult("");

    try {
      // agar single line input hai → predict sentiment
      if (texts.trim() && !sentiment.trim()) {
        const res = await fetch("http://127.0.0.1:5000/predict", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ text: texts.trim() }),
        });

        const data = await res.json();
        if (res.ok && data.sentiment) {
          setResult(`Predicted Sentiment: ${data.sentiment}`);
        } else {
          setResult(`Error: ${data.error || "Unexpected response"}`);
        }
      }

      // agar multiple texts aur sentiments hain → accuracy check
      else if (texts.trim() && sentiment.trim()) {
        const textsArr = texts.split("\n").map((t) => t.trim()).filter(Boolean);
        const sentimentArr = sentiment.split("\n").map((s) => s.trim()).filter(Boolean);

        const res = await fetch("http://127.0.0.1:5000/predict", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ texts: textsArr, sentiment: sentimentArr }),
        });

        const data = await res.json();
        if (res.ok && data.accuracy !== undefined) {
          setResult(`Model Accuracy: ${data.accuracy}%`);
        } else {
          setResult(`Error: ${data.error || "Unexpected response"}`);
        }
      }

      else {
        setResult("Please provide text (for prediction) or text + sentiment (for accuracy).");
      }

    } catch (err) {
      setResult("API error (server not reachable)");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-gray-50 p-6 space-y-6">
      <h1 className="text-2xl font-bold mb-4">Sentiment Analysis</h1>

      <div className="w-full max-w-md p-4 border rounded-lg bg-white shadow space-y-3">
        <h2 className="text-lg font-semibold mb-2">Enter Input</h2>

        {/* Texts */}
        <textarea
          value={texts}
          onChange={(e) => setTexts(e.target.value)}
          placeholder="Enter text (or multiple texts, one per line)"
          className="w-full h-24 border p-2 rounded-lg"
        />

        {/* Labels (optional) */}
        <textarea
          value={sentiment}
          onChange={(e) => setSentiment(e.target.value)}
          placeholder="Enter labels (one per line, e.g., positive/negative)"
          className="w-full h-24 border p-2 rounded-lg"
        />

        <button
          onClick={handleSubmit}
          disabled={loading || !texts.trim()}
          className="mt-2 px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50"
        >
          {loading ? "Processing..." : "Submit"}
        </button>
      </div>

      {/* Result */}
      {result && (
        <div className="mt-6 text-lg font-semibold">
          {result.startsWith("Predicted") || result.startsWith("Model") ? (
            <span className="text-green-600">{result}</span>
          ) : (
            <span className="text-red-600">{result}</span>
          )}
        </div>
      )}
    </div>
  );
}
