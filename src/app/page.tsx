import { VoiceSync } from "@/components/VoiceSync";

export default function Home() {
  // Without an API key (e.g. the public demo), only the pre-generated intro can be played.
  const canGenerate = Boolean(process.env.ELEVENLABS_API_KEY);

  return (
    <main className="flex min-h-screen items-center justify-center p-4 sm:p-8">
      <VoiceSync canGenerate={canGenerate} />
    </main>
  );
}
