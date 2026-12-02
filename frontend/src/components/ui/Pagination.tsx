interface PaginationProps {
  page: number;
  pageCount: number;
  loading: boolean;
  meta: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  } | null;
  setPage: React.Dispatch<React.SetStateAction<number>>;
}

export const Pagination = ({
  page,
  pageCount,
  loading,
  meta,
  setPage,
}: PaginationProps) => {
  return (
    <div className="mt-4 flex items-center justify-between text-[11px] text-slate-500">
      <button
        className="inline-flex h-9 items-center rounded-lg border border-slate-200 bg-white px-3 font-medium transition hover:border-brand-200 hover:text-brand-600 disabled:opacity-40"
        disabled={page <= 1 || loading}
        onClick={() => setPage((current) => Math.max(1, current - 1))}
      >
        Previous
      </button>
      <span>
        Page <strong className="text-slate-700">{meta?.page ?? page}</strong> of{" "}
        <strong className="text-slate-700">{pageCount}</strong>
      </span>
      <button
        className="inline-flex h-9 items-center rounded-lg border border-slate-200 bg-white px-3 font-medium transition hover:border-brand-200 hover:text-brand-600 disabled:opacity-40"
        disabled={page >= pageCount || loading}
        onClick={() => setPage((current) => Math.min(pageCount, current + 1))}
      >
        Next
      </button>
    </div>
  );
};
