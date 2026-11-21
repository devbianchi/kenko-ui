export function LoadingScreen({ exiting = false }: { exiting?: boolean }) {
  return (
    <div role="status" className={`flex min-h-[60svh] justify-center pt-24 sm:pt-28 motion-safe:transition-opacity motion-safe:duration-150 motion-safe:ease-gentle ${exiting ? 'opacity-0' : 'opacity-100'}`}>
      <span className="sr-only">Carregando…</span>
      <div aria-hidden="true" className="flex w-36 flex-col items-center self-start opacity-40 motion-safe:animate-loading-pulse">
        <div className="mb-2 flex h-22 items-end gap-2">
          <span className="h-19 w-7.5 origin-bottom rounded-md bg-tertiary motion-safe:animate-loading-bar" />
          <span className="h-22 w-7.5 origin-bottom rounded-md bg-primary motion-safe:animate-loading-bar motion-safe:[animation-delay:180ms]" />
          <span className="h-16 w-7.5 origin-bottom rounded-md bg-tertiary motion-safe:animate-loading-bar motion-safe:[animation-delay:360ms]" />
        </div>
        <span className="font-brand text-4xl leading-tight font-normal underline decoration-secondary decoration-dotted decoration-3 underline-offset-4">KENKO</span>
        <span lang="ja" className="mt-1 font-brand-japanese text-xl font-normal tracking-widest">ケンコ</span>
      </div>
    </div>
  )
}
