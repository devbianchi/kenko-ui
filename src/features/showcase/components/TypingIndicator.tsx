export function TypingIndicator() {
  return <div role="status" aria-label="Kenko BOT está digitando" className="flex items-center gap-1.5 py-2 text-label text-text-muted motion-safe:animate-typing-in">
    <span>Kenko BOT está digitando</span>
    <span aria-hidden="true" className="inline-flex items-center gap-0.5">
      {[0, 150, 300].map(delay => <span key={delay}
        className="size-1 rounded-full bg-text-muted motion-safe:animate-typing-dot"
        style={{ animationDelay: `${delay}ms` }} />)}
    </span>
  </div>
}
