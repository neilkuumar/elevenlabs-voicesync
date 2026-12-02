import { Button } from "@/components/Button";
import { MAX_CHARACTERS } from "@/services/speech";

type ScriptEditorProps = {
  script: string;
  onScriptChange: (script: string) => void;
  onGenerate: () => void;
  isGenerating: boolean;
  error: string | null;
  isEditable: boolean;
};

export function ScriptEditor({
  script,
  onScriptChange,
  onGenerate,
  isGenerating,
  error,
  isEditable,
}: ScriptEditorProps) {
  return (
    <form
      className="mt-6 space-y-4"
      onSubmit={(event) => {
        event.preventDefault();
        onGenerate();
      }}
    >
      <div className="flex items-baseline justify-between">
        <label htmlFor="script" className="font-medium">
          Script
        </label>
        <span className="text-sm tabular-nums text-subtle">
          {script.length} / {MAX_CHARACTERS}
        </span>
      </div>

      <textarea
        id="script"
        value={script}
        onChange={(event) => onScriptChange(event.target.value)}
        maxLength={MAX_CHARACTERS}
        disabled={!isEditable}
        rows={8}
        className="w-full resize-none rounded-2xl border border-line bg-surface p-5 leading-relaxed outline-none transition-colors placeholder:text-faint focus:border-track disabled:cursor-not-allowed disabled:bg-transparent disabled:text-subtle"
      />

      {!isEditable && (
        <p className="text-sm text-subtle">
          This demo plays a pre-generated intro. To try your own script, run it
          locally with your ElevenLabs API key.
        </p>
      )}

      {error && (
        <p role="alert" className="text-sm text-red-400">
          {error}
        </p>
      )}

      <Button
        type="submit"
        variant="primary"
        disabled={isGenerating || !script.trim()}
        className="h-10 w-full rounded-control text-sm"
      >
        {isGenerating ? "Generating voice…" : "Generate voice"}
      </Button>
    </form>
  );
}
