// Farben für verschiedene Sprecher
const SPEAKER_COLORS = [
  "bg-blue-100 dark:bg-blue-900/40",
  "bg-green-100 dark:bg-green-900/40",
  "bg-purple-100 dark:bg-purple-900/40",
  "bg-orange-100 dark:bg-orange-900/40",
  "bg-pink-100 dark:bg-pink-900/40",
];

const SPEAKER_LABELS = [
  "text-blue-700 dark:text-blue-300",
  "text-green-700 dark:text-green-300",
  "text-purple-700 dark:text-purple-300",
  "text-orange-700 dark:text-orange-300",
  "text-pink-700 dark:text-pink-300",
];

export interface Utterance {
  speaker: number;
  text: string;
  start: number;
  end: number;
}

interface TranscriptResultProps {
  transcript: string;
  summary: string;
  utterances: Utterance[];
}

// Sekunden in mm:ss Format umwandeln
function formatTime(seconds: number): string {
  const m = Math.floor(seconds / 60);
  const s = Math.floor(seconds % 60);
  return `${m}:${s.toString().padStart(2, "0")}`;
}

// Komponente zur Anzeige von Transkript mit Sprecherzuordnung und Zusammenfassung
export default function TranscriptResult({
  transcript,
  summary,
  utterances,
}: TranscriptResultProps) {
  if (!transcript) return null;

  return (
    <div className="w-full max-w-2xl space-y-6">
      {/* Transkript mit Sprecherzuordnung */}
      <div>
        <h2 className="text-lg font-semibold mb-2">Transkript</h2>
        {utterances.length > 0 ? (
          <div className="space-y-2">
            {utterances.map((u, i) => (
              <div
                key={i}
                className={`rounded-lg p-3 ${SPEAKER_COLORS[u.speaker % SPEAKER_COLORS.length]}`}
              >
                <div className="flex items-center gap-2 mb-1">
                  <span
                    className={`text-sm font-semibold ${SPEAKER_LABELS[u.speaker % SPEAKER_LABELS.length]}`}
                  >
                    Sprecher {u.speaker + 1}
                  </span>
                  <span className="text-xs text-gray-500">
                    {formatTime(u.start)}
                  </span>
                </div>
                <p>{u.text}</p>
              </div>
            ))}
          </div>
        ) : (
          /* Fallback ohne Sprechererkennung */
          <div className="bg-gray-100 dark:bg-gray-800 rounded-lg p-4 whitespace-pre-wrap">
            {transcript}
          </div>
        )}
      </div>

      {/* Zusammenfassung-Bereich (nur anzeigen wenn vorhanden) */}
      {summary && (
        <div>
          <h2 className="text-lg font-semibold mb-2">Zusammenfassung</h2>
          <div className="bg-blue-50 dark:bg-blue-900/30 rounded-lg p-4">
            {summary}
          </div>
        </div>
      )}
    </div>
  );
}
