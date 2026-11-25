// Shared loading / error placeholder so pages never render stale or invented data.
export function LoadState({ error }: { error?: string }) {
  return (
    <div role={error ? 'alert' : 'status'} className="rounded-lg border border-dashed p-8 text-center text-sm text-muted-foreground">
      {error ? `Não foi possível carregar os dados: ${error}` : 'Carregando…'}
    </div>
  )
}
