export default function Skeleton() {
  return (
    <div className="animate-fade-in space-y-8">
      {/* Playlist cards skeleton — matches PlaylistGrid */}
      <section>
        <div className="mb-4">
          <div className="skeleton mb-2 h-3 w-24 rounded-full" />
          <div className="skeleton h-7 w-48 rounded-full" />
        </div>
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {[0, 1, 2].map((item) => (
            <div key={item} className="rounded-[28px] border border-white/10 bg-white/[0.045] p-4">
              <div className="flex gap-4">
                <div className="skeleton h-24 w-24 shrink-0 rounded-2xl" />
                <div className="flex-1 space-y-3 pt-1">
                  <div className="skeleton h-3 w-14 rounded-full" />
                  <div className="skeleton h-6 w-3/4 rounded-full" />
                  <div className="skeleton h-3 w-full rounded-full" />
                  <div className="skeleton h-3 w-2/3 rounded-full" />
                </div>
              </div>
              <div className="mt-5 flex items-center justify-between">
                <div className="skeleton h-3 w-28 rounded-full" />
                <div className="skeleton h-12 w-12 rounded-full" />
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Song list skeleton — matches SongList rows */}
      <section>
        <div className="mb-4 flex items-center justify-between">
          <div className="skeleton h-7 w-36 rounded-full" />
          <div className="skeleton h-4 w-16 rounded-full" />
        </div>
        <div className="overflow-hidden rounded-[24px] border border-white/10 bg-white/[0.045]">
          {[0, 1, 2, 3, 4, 5, 6].map((item) => (
            <div
              key={item}
              className="grid grid-cols-[44px_minmax(0,1fr)_auto] items-center gap-3 border-b border-white/[0.06] px-3 py-3 last:border-b-0 md:grid-cols-[52px_minmax(0,1fr)_130px_60px]"
            >
              <div className="skeleton h-10 w-10 rounded-full" />
              <div className="flex items-center gap-3">
                <div className="skeleton h-12 w-12 shrink-0 rounded-xl" />
                <div className="flex-1 space-y-2">
                  <div className="skeleton h-4 w-1/2 rounded-full" />
                  <div className="skeleton h-3 w-1/3 rounded-full" />
                </div>
              </div>
              <div className="skeleton hidden h-3 w-24 rounded-full md:block" />
              <div className="flex items-center justify-end gap-3">
                <div className="skeleton h-5 w-5 rounded-full" />
                <div className="skeleton hidden h-3 w-8 rounded-full md:block" />
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
