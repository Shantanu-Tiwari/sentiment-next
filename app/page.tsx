"use server";

import AudioInference from "@/components/client/AudioInference";

export default async function HomePage() {
  const secret = "LOCAL-DEMO-MODEL"; // just for display

  return (
    <div className="min-h-screen bg-white">
      {/* Navbar */}
      <nav className="flex h-16 items-center justify-between border-b border-gray-200 px-10">
        <div className="flex items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-md bg-gray-800 text-white">
            AE
          </div>
          <span className="text-lg text-black font-medium">
            Audio Emotion Recognition
          </span>
        </div>
      </nav>

      <main className="flex min-h-screen w-full flex-col gap-6 p-4 sm:p-10 md:flex-row">
        {/* Inference */}
        <AudioInference />

        <div className="hidden border-l border-gray-200 md:block" />

        {/* API Info */}
        <div className="flex h-fit w-full flex-col gap-3 md:w-1/2">
          <h2 className="text-lg font-medium text-slate-800">API</h2>

          {/* Endpoint */}
          <div className="mt-3 w-full rounded-xl bg-gray-100 p-4">
            <span className="text-sm">Endpoint</span>

            <span className="mt-1 block text-sm text-gray-700">
              POST <code>http://localhost:8000/predict</code>
            </span>

            <span className="mt-2 text-sm text-gray-500">
              Upload audio using <code>multipart/form-data</code>.
            </span>
          </div>
        </div>
      </main>
    </div>
  );
}
