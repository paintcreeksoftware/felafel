// Chat message log + composer. Messages live in App state for now; no
// inference backend is wired yet, so sending only appends the user's
// turn. Bubble/Message are vendored from shadcn.io into @felafel/ui.
import { MessageSquare } from "lucide-react";
import { ChatComposer } from "@felafel/desktop/components/chat-composer";
import { Bubble, BubbleContent } from "@felafel/ui/components/ui/bubble";
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@felafel/ui/components/ui/empty";
import { Message, MessageContent } from "@felafel/ui/components/ui/message";

/** One turn in the chat log. */
export interface ChatMessage {
  id: string;
  text: string;
}

/**
 * Message log with an empty state, plus the composer.
 * @param props - thread props
 * @param props.messages - the turns so far, oldest first
 * @param props.onSend - called with the trimmed draft when the user sends
 * @returns the thread JSX
 */
export function ChatThread(props: { messages: ChatMessage[]; onSend: (text: string) => void }) {
  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <div role="log" aria-label="Messages" className="min-h-0 flex-1 overflow-y-auto">
        {props.messages.length === 0 ? (
          <Empty className="h-full">
            <EmptyHeader>
              <EmptyMedia variant="icon"><MessageSquare /></EmptyMedia>
              <EmptyTitle>Start a chat</EmptyTitle>
              <EmptyDescription>Ask Felafel to build, test or dispatch work.</EmptyDescription>
            </EmptyHeader>
          </Empty>
        ) : (
          <ol className="mx-auto flex w-full max-w-3xl flex-col gap-6 px-4 py-6">
            {props.messages.map((m) => (
              <li key={m.id}>
                <Message align="end">
                  <MessageContent>
                    <Bubble align="end" variant="secondary">
                      <BubbleContent className="whitespace-pre-wrap">{m.text}</BubbleContent>
                    </Bubble>
                  </MessageContent>
                </Message>
              </li>
            ))}
          </ol>
        )}
      </div>
      <ChatComposer onSend={props.onSend} />
    </div>
  );
}
