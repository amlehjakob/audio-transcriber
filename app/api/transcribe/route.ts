import { DeepgramClient } from "@deepgram/sdk";
import Groq from "groq-sdk";
import { NextRequest, NextResponse } from "next/server";

// Deepgram-Client für Transkription
const deepgram = new DeepgramClient({ apiKey: process.env.DEEPGRAM_API_KEY! });

// Groq-Client für Zusammenfassung (Llama, gratis, multilingual)
const groq = new Groq({ apiKey: process.env.GROQ_API_KEY! });

// Zusammenfassung per Groq erstellen
async function summarize(
  transcript: string,
  language: string
): Promise<string> {
  if (!transcript.trim()) return "";

  const lang = language === "de" ? "Deutsch" : "English";
  const response = await groq.chat.completions.create({
    model: "llama-3.3-70b-versatile",
    messages: [
      {
        role: "system",
        content: `Fasse den folgenden Transkript-Text in 2-3 Sätzen auf ${lang} zusammen. Nur die Zusammenfassung ausgeben, keine Einleitung.`,
      },
      { role: "user", content: transcript },
    ],
    temperature: 0.3,
    max_tokens: 300,
  });

  return response.choices[0]?.message?.content?.trim() || "";
}

export async function POST(request: NextRequest) {
  try {
    // Formulardaten (Audio + Sprache) aus dem Request lesen
    const formData = await request.formData();
    const audioFile = formData.get("audio") as File | null;
    const language = (formData.get("language") as string) || "de";

    if (!audioFile) {
      return NextResponse.json(
        { error: "Keine Audiodatei gesendet" },
        { status: 400 }
      );
    }

    // Audiodatei in einen Buffer umwandeln
    const audioBuffer = Buffer.from(await audioFile.arrayBuffer());

    // Deepgram API aufrufen: Transkription + Sprechererkennung
    const result = await deepgram.listen.v1.media.transcribeFile(
      audioBuffer,
      {
        model: "nova-2",
        language,
        smart_format: true,
        diarize: true,
        utterances: true,
      }
    );

    // Prüfen ob es eine synchrone Antwort mit Ergebnis ist (nicht async/callback)
    if (!("results" in result)) {
      return NextResponse.json(
        { error: "Unerwartete Antwort von Deepgram" },
        { status: 500 }
      );
    }

    // Transkript extrahieren
    const transcript =
      result.results?.channels?.[0]?.alternatives?.[0]?.transcript || "";

    // Zusammenfassung per Groq (funktioniert für alle Sprachen)
    const summary = await summarize(transcript, language);

    // Utterances mit Sprecherzuordnung aufbereiten
    const utterances = (result.results?.utterances ?? []).map((u) => ({
      speaker: u.speaker ?? 0,
      text: u.transcript ?? "",
      start: u.start ?? 0,
      end: u.end ?? 0,
    }));

    return NextResponse.json({ transcript, summary, utterances });
  } catch (err) {
    console.error("Server-Fehler:", err);
    return NextResponse.json(
      { error: "Interner Server-Fehler" },
      { status: 500 }
    );
  }
}
