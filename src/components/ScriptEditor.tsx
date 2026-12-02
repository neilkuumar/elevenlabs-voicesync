import { Button } from "@/components/ui/button";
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
        <span className="text-sm tabular-nums text-muted-foreground">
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
        className="w-full resize-none rounded-2xl border bg-muted p-5 leading-relaxed outline-none transition-colors placeholder:text-muted-foreground focus:border-ring disabled:cursor-not-allowed disabled:bg-transparent disabled:text-muted-foreground"
      />

      {!isEditable && (
        <p className="text-sm text-muted-foreground">
          This demo plays a pre-generated intro. To try your own script, run it
          locally with your ElevenLabs API key.
        </p>
      )}

      {error && (
        <p role="alert" className="text-sm text-destructive">
          {error}
        </p>
      )}

      <Button
        type="submit"
        disabled={isGenerating || !script.trim()}
        className="h-10 w-full"
      >
        {isGenerating ? "Generating voice…" : "Generate voice"}
      </Button>
    </form>
  );
}
