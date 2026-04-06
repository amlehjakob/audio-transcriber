"use client";

import { useState } from "react";
import AudioUpload from "../components/AudioUpload";
import MicRecorder from "../components/MicRecorder";
import TranscriptResult, { type Utterance } from "../components/TranscriptResult";

export default function Home() {
  // Zustand für Sprache, Ergebnisse und Ladezustand
  const [language, setLanguage] = useState("de");
  const [transcript, setTranscript] = useState("");
  const [summary, setSummary] = useState("");
  const [utterances, setUtterances] = useState<Utterance[]>([]);
  const [loading, setLoading] = useState(false);
  const [fileName, setFileName] = useState("");

  // Audio an die API senden und Ergebnis verarbeiten
  const transcribe = async (audio: Blob, name?: string) => {
    setLoading(true);
    setTranscript("");
    setSummary("");
    setUtterances([]);
    setFileName(name || "Aufnahme");

    const formData = new FormData();
    formData.append("audio", audio);
    formData.append("language", language);

    try {
      const res = await fetch("/api/transcribe", {
        method: "POST",
        body: formData,
      });

      const data = await res.json();

      if (!res.ok) {
        alert(data.error || "Fehler bei der Transkription");
        return;
      }

      setTranscript(data.transcript);
      setSummary(data.summary);
      setUtterances(data.utterances || []);
    } catch {
      alert("Verbindungsfehler — bitte erneut versuchen");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-8 gap-8">
      <h1 className="text-3xl font-bold">Audio Transcriber</h1>
      <p className="text-gray-500">
        Audiodatei hochladen oder Mikrofon nutzen — Transkript &amp;
        Zusammenfassung per Deepgram
      </p>

      {/* Sprachauswahl */}
      <div className="flex items-center gap-3">
        <label htmlFor="language" className="font-medium">
          Sprache:
        </label>
        <select
          id="language"
          value={language}
          onChange={(e) => setLanguage(e.target.value)}
          className="border rounded-lg px-3 py-2 dark:bg-gray-800 dark:border-gray-600"
        >
          <option value="de">Deutsch</option>
          <option value="en">English</option>
        </select>
      </div>

      {/* Upload und Mikrofon nebeneinander */}
      <div className="flex gap-4">
        <AudioUpload
          onFileSelected={(file) => transcribe(file, file.name)}
          disabled={loading}
        />
        <MicRecorder
          onRecordingComplete={(blob) => transcribe(blob)}
          disabled={loading}
        />
      </div>

      {/* Ladeanzeige */}
      {loading && (
        <div className="flex items-center gap-2 text-gray-500">
          <svg
            className="animate-spin h-5 w-5"
            viewBox="0 0 24 24"
            fill="none"
          >
            <circle
              className="opacity-25"
              cx="12"
              cy="12"
              r="10"
              stroke="currentColor"
              strokeWidth="4"
            />
            <path
              className="opacity-75"
              fill="currentColor"
              d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
            />
          </svg>
          <span>Transkribiere &quot;{fileName}&quot;…</span>
        </div>
      )}

      {/* Ergebnis-Anzeige */}
      <TranscriptResult transcript={transcript} summary={summary} utterances={utterances} />
    </div>
  );
}
