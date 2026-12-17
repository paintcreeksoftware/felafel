// Chat composer: a Textarea + send Button from @felafel/ui. Enter
// sends; Shift+Enter adds a line.
import { useState, type FormEvent, type KeyboardEvent } from "react";
import { ArrowUp } from "lucide-react";
import { Button } from "@felafel/ui/components/ui/button";
import { Textarea } from "@felafel/ui/components/ui/textarea";

/**
 * Message composer pinned under the chat log.
 * @param props - composer props
 * @param props.onSend - called with the trimmed draft when the user sends
 * @returns the composer JSX
 */
export function ChatComposer(props: { onSend: (text: string) => void }) {
  const [draft, setDraft] = useState("");

  /**
   * Hand the trimmed draft to `onSend` and clear the composer.
   * @param event - the form submit or Enter keydown, if any
   */
  function send(event?: FormEvent) {
    event?.preventDefault();
    const text = draft.trim();
    if (!text) {return;}
    props.onSend(text);
    setDraft("");
  }

  /**
   * Enter sends; Shift+Enter and IME composition keep their newline.
   * @param event - the textarea keydown
   */
  function onKeyDown(event: KeyboardEvent<HTMLTextAreaElement>) {
    if (event.key === "Enter" && !event.shiftKey && !event.nativeEvent.isComposing) {
      send(event);
    }
  }

  return (
    <form onSubmit={send} className="mx-auto w-full max-w-3xl px-4 pb-4">
      <div className="flex items-end gap-2 rounded-lg border border-input p-2 shadow-sm">
        <Textarea
          aria-label="Message"
          value={draft}
          onChange={(e) => { setDraft(e.target.value); }}
          onKeyDown={onKeyDown}
          placeholder="Ask Felafel to build, test or dispatch…"
          className="max-h-48 min-h-[60px] resize-none border-0 shadow-none focus-visible:ring-0"
        />
        <Button type="submit" size="icon" aria-label="Send" disabled={!draft.trim()}>
          <ArrowUp />
        </Button>
      </div>
    </form>
  );
}
