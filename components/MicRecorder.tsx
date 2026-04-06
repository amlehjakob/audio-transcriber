"use client";

import { useState, useRef } from "react";

interface MicRecorderProps {
  onRecordingComplete: (blob: Blob) => void;
  disabled?: boolean;
}

// Komponente für die Mikrofon-Aufnahme im Browser
export default function MicRecorder({
  onRecordingComplete,
  disabled,
}: MicRecorderProps) {
  const [recording, setRecording] = useState(false);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);

  const startRecording = async () => {
    try {
      // Mikrofon-Zugriff vom Browser anfordern
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mediaRecorder = new MediaRecorder(stream);
      mediaRecorderRef.current = mediaRecorder;
      chunksRef.current = [];

      // Audio-Chunks sammeln während der Aufnahme
      mediaRecorder.ondataavailable = (e) => {
        if (e.data.size > 0) {
          chunksRef.current.push(e.data);
        }
      };

      // Nach Stopp: Chunks zu einem Blob zusammenfügen und zurückgeben
      mediaRecorder.onstop = () => {
        const blob = new Blob(chunksRef.current, { type: "audio/webm" });
        onRecordingComplete(blob);
        // Alle Mikrofon-Tracks stoppen
        stream.getTracks().forEach((track) => track.stop());
      };

      mediaRecorder.start();
      setRecording(true);
    } catch {
      alert("Mikrofon-Zugriff wurde verweigert oder ist nicht verfügbar.");
    }
  };

  const stopRecording = () => {
    mediaRecorderRef.current?.stop();
    setRecording(false);
  };

  return (
    <button
      type="button"
      onClick={recording ? stopRecording : startRecording}
      disabled={disabled && !recording}
      className={`px-6 py-3 rounded-lg text-white transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed ${
        recording
          ? "bg-red-600 hover:bg-red-700 animate-pulse"
          : "bg-green-600 hover:bg-green-700"
      }`}
    >
      {recording ? "⏹ Aufnahme stoppen" : "🎙 Aufnahme starten"}
    </button>
  );
}
