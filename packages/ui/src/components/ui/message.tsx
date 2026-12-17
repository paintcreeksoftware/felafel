// @ts-nocheck
// Vendored from shadcn.io (radix/message), trimmed to the parts the
// desktop chat screen renders. Re-pull with the Shadcn_io MCP connector.
import type * as React from "react"

import { cn } from "@felafel/ui/lib/utils"

function Message({
  className,
  align = "start",
  ...props
}: React.ComponentProps<"div"> & {
  /** The side of the conversation it sits on: `start` (theirs) or `end` (yours). */
  align?: "start" | "end"
}) {
  return (
    <div
      className={cn(
        "text-sm gap-2 group/message relative flex w-full min-w-0 data-[align=end]:flex-row-reverse",
        className
      )}
      data-align={align}
      data-slot="message"
      {...props}
    />
  )
}

function MessageAvatar({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      className={cn(
        "min-w-8 group-has-data-[slot=message-footer]/message:-translate-y-8 flex w-fit shrink-0 items-center justify-center self-end overflow-hidden rounded-full bg-muted",
        className
      )}
      data-slot="message-avatar"
      {...props}
    />
  )
}

function MessageContent({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      className={cn(
        "gap-2.5 group-data-[align=end]/message:*:data-slot:self-end wrap-break-word flex w-full min-w-0 flex-col",
        className
      )}
      data-slot="message-content"
      {...props}
    />
  )
}

export { Message, MessageAvatar, MessageContent }
