export default function AdminLoading() {
  return (
    <div role="status" className="animate-pulse">
      <span className="sr-only">불러오고 있어요</span>
      <div className="h-[var(--admin-header-h)] border-b border-tcrc-line" />
      <div className="mx-auto grid max-w-[1280px] grid-cols-2 gap-3 p-4 lg:grid-cols-4 lg:px-6">
        {Array.from({ length: 4 }, (_, i) => (
          <div key={i} className="h-28 rounded-tcrc-xl bg-tcrc-bg-surface" />
        ))}
        <div className="col-span-2 h-80 rounded-tcrc-xl bg-tcrc-bg-surface lg:col-span-4" />
      </div>
    </div>
  );
}
