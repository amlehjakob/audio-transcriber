"use client";

import { useRef } from "react";

interface AudioUploadProps {
  onFileSelected: (file: File) => void;
  disabled?: boolean;
}

// Komponente für den Datei-Upload von Audiodateien
export default function AudioUpload({
  onFileSelected,
  disabled,
}: AudioUploadProps) {
  const inputRef = useRef<HTMLInputElement>(null);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      onFileSelected(file);
    }
  };

  return (
    <div className="flex flex-col gap-3">
      {/* Verstecktes File-Input + sichtbarer Button */}
      <input
        ref={inputRef}
        type="file"
        accept="audio/*"
        onChange={handleChange}
        className="hidden"
        disabled={disabled}
      />
      <button
        type="button"
        onClick={() => inputRef.current?.click()}
        disabled={disabled}
        className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors cursor-pointer"
      >
        Audiodatei auswählen
      </button>
    </div>
  );
}
