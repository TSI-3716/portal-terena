export function PageLoading({ bare = false }: { bare?: boolean }) {
  const blocks = (
    <>
      <div className="h-[260px] rounded-xl bg-muted md:h-[280px]" />
      <div className="space-y-4 py-10">
        <div className="h-8 w-56 rounded-md bg-muted" />
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <div className="h-52 rounded-xl bg-muted" />
          <div className="h-52 rounded-xl bg-muted" />
          <div className="hidden h-52 rounded-xl bg-muted sm:block" />
          <div className="hidden h-52 rounded-xl bg-muted lg:block" />
        </div>
      </div>
    </>
  );

  return (
    <div role="status" aria-live="polite" className="animate-pulse motion-reduce:animate-none">
      <span className="sr-only">Carregando</span>
      {bare ? (
        <div className="space-y-4 pt-4">{blocks}</div>
      ) : (
        <div className="mx-auto w-full max-w-6xl px-4 pt-4 sm:px-6 lg:px-8">{blocks}</div>
      )}
    </div>
  );
}
