import {
  HiOutlineChevronLeft,
  HiOutlineChevronRight,
} from 'react-icons/hi';

export default function Pagination({
  page,
  totalPages,
  total,
  hasNext,
  hasPrev,
  onNext,
  onPrev,
  onGoTo,
}) {
  if (totalPages <= 1) return null;

  // Generate page numbers to show
  const getPageNumbers = () => {
    const pages = [];
    const maxVisible = 5;
    let start = Math.max(1, page - Math.floor(maxVisible / 2));
    let end = Math.min(totalPages, start + maxVisible - 1);

    if (end - start + 1 < maxVisible) {
      start = Math.max(1, end - maxVisible + 1);
    }

    for (let i = start; i <= end; i++) {
      pages.push(i);
    }
    return pages;
  };

  return (
    <div className="flex items-center justify-between gap-4 py-4">
      <p className="text-sm text-text-muted">
        Showing page <span className="font-medium text-text-primary">{page}</span> of{' '}
        <span className="font-medium text-text-primary">{totalPages}</span>
        {total > 0 && (
          <span className="hidden sm:inline">
            {' '}
            ({total} total results)
          </span>
        )}
      </p>

      <div className="flex items-center gap-1">
        <button
          onClick={onPrev}
          disabled={!hasPrev}
          className="p-2 rounded-lg text-text-secondary hover:bg-primary-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer"
        >
          <HiOutlineChevronLeft className="w-4 h-4" />
        </button>

        {getPageNumbers().map((num) => (
          <button
            key={num}
            onClick={() => onGoTo(num)}
            className={`w-9 h-9 rounded-lg text-sm font-medium transition-colors cursor-pointer ${
              num === page
                ? 'bg-primary-600 text-white shadow-sm'
                : 'text-text-secondary hover:bg-primary-50'
            }`}
          >
            {num}
          </button>
        ))}

        <button
          onClick={onNext}
          disabled={!hasNext}
          className="p-2 rounded-lg text-text-secondary hover:bg-primary-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer"
        >
          <HiOutlineChevronRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}
