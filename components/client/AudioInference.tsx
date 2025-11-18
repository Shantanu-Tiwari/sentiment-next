"use client";

import { useState, useRef } from "react";
import { FiUpload, FiMic, FiStopCircle } from "react-icons/fi";

const EMOTION_COLORS: Record<string, string> = {
  neutral: "bg-gray-400",
  joy: "bg-green-400",
  sadness: "bg-blue-400",
  anger: "bg-red-500",
  surprise: "bg-purple-500",
  fear: "bg-indigo-500",
  disgust: "bg-yellow-500",
};

const EMOTION_EMOJI: Record<string, string> = {
  anger: "😡",
  disgust: "🤢",
  fear: "😨",
  joy: "😄",
  neutral: "😐",
  sadness: "😢",
  surprise: "😲",
};

const SENTIMENT_EMOJI: Record<string, string> = {
  negative: "😡",
  neutral: "😐",
  positive: "😄",
};

const SENTIMENT_COLOR: Record<string, string> = {
  negative: "bg-red-500",
  neutral: "bg-gray-400",
  positive: "bg-green-500",
};

export default function AudioInference() {
  const [status, setStatus] = useState<
    "idle" | "uploading" | "predicting" | "recording"
  >("idle");
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<any>(null);

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunks = useRef<Blob[]>([]);

  // -----------------------------
  // Send File to FastAPI Backend
  // -----------------------------
  async function sendToBackend(file: Blob | File) {
    try {
      setStatus("predicting");
      const formData = new FormData();
      formData.append("file", file);

      const res = await fetch("http://localhost:9000/predict", {
        method: "POST",
        body: formData,
      });

      if (!res.ok) throw new Error("Prediction failed");

      const data = await res.json();
      setResult(data);
      setStatus("idle");
    } catch (err) {
      setStatus("idle");
      setError(err instanceof Error ? err.message : "Prediction failed");
    }
  }

  // -----------------------------
  // Microphone Recording
  // -----------------------------
  async function startRecording() {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });

      const recorder = new MediaRecorder(stream);
      mediaRecorderRef.current = recorder;
      audioChunks.current = [];

      recorder.ondataavailable = (e) => audioChunks.current.push(e.data);

      recorder.onstop = async () => {
        const audioBlob = new Blob(audioChunks.current, { type: "audio/wav" });
        await sendToBackend(audioBlob);
      };

      recorder.start();
      setStatus("recording");
    } catch {
      setError("Microphone access denied.");
    }
  }

  function stopRecording() {
    mediaRecorderRef.current?.stop();
    setStatus("idle");
  }

  async function handleFileUpload(file: File) {
    setStatus("uploading");
    await sendToBackend(file);
  }

  // -----------------------------
  // UI
  // -----------------------------
  return (
    <div className="flex w-full flex-col gap-6 md:w-1/2">
      {/* Upload + Record */}
      <div className="flex w-full flex-col gap-4">
        {/* File Upload */}
        <div className="flex w-full cursor-pointer flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-gray-300 p-10">
          <input
            type="file"
            accept="audio/wav"
            className="hidden"
            id="audio-upload"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) {
                setResult(null);
                handleFileUpload(file);
              }
            }}
          />
          <label htmlFor="audio-upload">
            <FiUpload className="min-h-8 min-w-8 text-gray-400 mx-auto" />
            <h3 className="text-md mt-2 text-slate-800 text-center">
              {status === "uploading" ? "Uploading..." : "Upload a WAV file"}
            </h3>
          </label>
        </div>

        {/* Mic Recording */}
        <div className="flex w-full flex-col items-center justify-center gap-2 rounded-xl border border-gray-300 p-6">
          {status !== "recording" ? (
            <button
              onClick={startRecording}
              className="flex items-center gap-2 rounded-lg bg-red-500 px-6 py-3 text-white"
            >
              <FiMic />
              Start Recording
            </button>
          ) : (
            <button
              onClick={stopRecording}
              className="flex items-center gap-2 rounded-lg bg-gray-700 px-6 py-3 text-white"
            >
              <FiStopCircle />
              Stop & Analyze
            </button>
          )}
        </div>
      </div>

      {error && (
        <div className="text-sm text-red-500 bg-red-100 p-3 rounded-lg">
          {error}
        </div>
      )}

      {/* RESULTS */}
      {result && (
        <div className="rounded-xl bg-gray-100 p-5">
          {/* Top 3 Emotions */}
          {result?.emotion?.top3?.length > 0 && (
            <div className="mt-4 rounded-lg bg-white p-4 shadow">
              <h4 className="text-md font-semibold text-black">
                Top 3 Predictions
              </h4>
              <ul className="mt-3 space-y-2">
                {result.emotion.top3.map((item: any, idx: number) => (
                  <li
                    key={idx}
                    className="flex justify-between items-center text-black font-medium"
                  >
                    <span className="capitalize flex items-center gap-1">
                      {EMOTION_EMOJI[item.label]} {item.label}
                    </span>
                    <span>{(item.confidence * 100).toFixed(2)}%</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Full Emotion Probabilities */}
          {result?.emotion?.probabilities && (
            <div className="mt-6 space-y-3">
              {Object.entries(result.emotion.probabilities).map(
                ([emo, prob]: any) => (
                  <div key={emo}>
                    <div className="flex justify-between text-sm text-gray-700">
                      <span className="capitalize">{emo}</span>
                      <span>{(prob * 100).toFixed(2)}%</span>
                    </div>

                    <div className="mt-1 h-2 w-full bg-gray-300 rounded-full">
                      <div
                        className={`h-2 rounded-full ${EMOTION_COLORS[emo]}`}
                        style={{ width: `${prob * 100}%` }}
                      ></div>
                    </div>
                  </div>
                )
              )}
            </div>
          )}

          {/* Sentiment */}
          {result?.sentiment?.label && (
            <>
              <h3 className="text-lg font-semibold mt-8 text-black">
                Sentiment
              </h3>

              <div className="text-xl flex items-center gap-2 mt-2">
                {SENTIMENT_EMOJI[result.sentiment.label]}{" "}
                <span className="capitalize text-black">
                  {result.sentiment.label}
                </span>
                <span className="text-sm text-gray-700">
                  {(result.sentiment.confidence * 100).toFixed(1)}%
                </span>
              </div>

              {/* Sentiment Probabilities */}
              {result?.sentiment?.probabilities && (
                <div className="mt-4 space-y-3">
                  {Object.entries(result.sentiment.probabilities).map(
                    ([label, prob]: any) => (
                      <div key={label}>
                        <div className="flex justify-between text-sm">
                          <span className="capitalize text-gray-700">
                            {label}
                          </span>
                          <span>{(prob * 100).toFixed(2)}%</span>
                        </div>

                        <div className="mt-1 h-2 w-full bg-gray-300 rounded-full">
                          <div
                            className={`h-2 rounded-full ${SENTIMENT_COLOR[label]}`}
                            style={{ width: `${prob * 100}%` }}
                          ></div>
                        </div>
                      </div>
                    )
                  )}
                </div>
              )}
            </>
          )}
        </div>
      )}
    </div>
  );
}
