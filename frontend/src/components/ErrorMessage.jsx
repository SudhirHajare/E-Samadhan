import { HiOutlineExclamationCircle, HiOutlineRefresh } from 'react-icons/hi';

export default function ErrorMessage({ message, onRetry }) {
  return (
    <div className="flex flex-col items-center justify-center gap-4 py-12 px-4">
      <div className="w-16 h-16 rounded-full bg-red-50 flex items-center justify-center">
        <HiOutlineExclamationCircle className="w-8 h-8 text-danger" />
      </div>
      <div className="text-center">
        <h3 className="font-semibold text-text-primary mb-1">
          Something went wrong
        </h3>
        <p className="text-sm text-text-muted max-w-md">{message}</p>
      </div>
      {onRetry && (
        <button
          onClick={onRetry}
          className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-primary-700 bg-primary-50 hover:bg-primary-100 rounded-lg transition-colors cursor-pointer"
        >
          <HiOutlineRefresh className="w-4 h-4" />
          Try Again
        </button>
      )}
    </div>
  );
}
