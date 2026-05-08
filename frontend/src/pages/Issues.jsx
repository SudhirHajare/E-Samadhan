import { useState, useEffect, useCallback } from 'react';
import issueService from '../services/issueService';
import IssueCard from '../components/IssueCard';
import Pagination from '../components/Pagination';
import Loader from '../components/Loader';
import ErrorMessage from '../components/ErrorMessage';
import usePagination from '../hooks/usePagination';
import { HiOutlineSearch, HiOutlineFilter, HiOutlineX } from 'react-icons/hi';

const CATEGORIES = [
  'road', 'water', 'electricity', 'sanitation', 'drainage',
  'streetlight', 'garbage', 'park', 'building', 'noise',
  'encroachment', 'other',
];

const STATUSES = ['pending', 'assigned', 'in-progress', 'resolved', 'rejected'];
const PRIORITIES = ['low', 'medium', 'high', 'critical'];
const WARDS = ['Ward-1', 'Ward-2', 'Ward-3', 'Ward-4', 'Ward-5'];

export default function Issues() {
  const [issues, setIssues] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [filtersOpen, setFiltersOpen] = useState(false);

  const [filters, setFilters] = useState({
    search: '',
    category: '',
    status: '',
    priority: '',
    ward: '',
  });

  const pagination = usePagination(1, 12);

  const fetchIssues = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const params = {
        page: pagination.page,
        limit: pagination.limit,
      };
      if (filters.search) params.search = filters.search;
      if (filters.category) params.category = filters.category;
      if (filters.status) params.status = filters.status;
      if (filters.priority) params.priority = filters.priority;
      if (filters.ward) params.ward = filters.ward;

      const res = await issueService.getIssues(params);
      setIssues(res.data.issues);
      pagination.updateFromResponse(res.data.pagination);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load issues');
    } finally {
      setLoading(false);
    }
  }, [pagination.page, filters]);

  useEffect(() => {
    fetchIssues();
  }, [fetchIssues]);

  const handleFilterChange = (key, value) => {
    setFilters((prev) => ({ ...prev, [key]: value }));
    pagination.resetPage();
  };

  const clearFilters = () => {
    setFilters({ search: '', category: '', status: '', priority: '', ward: '' });
    pagination.resetPage();
  };

  const activeFilterCount = Object.values(filters).filter(Boolean).length;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 animate-fade-in">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl md:text-3xl font-heading font-bold text-text-primary">
            Browse Issues
          </h1>
          <p className="text-text-muted mt-1">
            View all civic issues reported across the city
          </p>
        </div>
      </div>

      {/* Search & Filter Bar */}
      <div className="bg-white rounded-xl border border-gray-100 p-4 mb-6">
        <div className="flex items-center gap-3">
          <div className="flex-1 relative">
            <HiOutlineSearch className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-text-muted" />
            <input
              type="text"
              value={filters.search}
              onChange={(e) => handleFilterChange('search', e.target.value)}
              placeholder="Search issues..."
              className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-gray-200 focus:border-primary-500 focus:ring-2 focus:ring-primary-100 outline-none text-sm"
            />
          </div>
          <button
            onClick={() => setFiltersOpen(!filtersOpen)}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl border text-sm font-medium transition-colors cursor-pointer ${
              activeFilterCount > 0
                ? 'border-primary-300 bg-primary-50 text-primary-700'
                : 'border-gray-200 text-text-secondary hover:bg-gray-50'
            }`}
          >
            <HiOutlineFilter className="w-4 h-4" />
            Filters
            {activeFilterCount > 0 && (
              <span className="w-5 h-5 rounded-full bg-primary-600 text-white text-xs flex items-center justify-center">
                {activeFilterCount}
              </span>
            )}
          </button>
        </div>

        {/* Filter dropdowns */}
        {filtersOpen && (
          <div className="mt-4 pt-4 border-t border-gray-100 grid grid-cols-2 md:grid-cols-4 gap-3 animate-fade-in">
            <FilterSelect
              label="Category"
              value={filters.category}
              options={CATEGORIES}
              onChange={(v) => handleFilterChange('category', v)}
            />
            <FilterSelect
              label="Status"
              value={filters.status}
              options={STATUSES}
              onChange={(v) => handleFilterChange('status', v)}
            />
            <FilterSelect
              label="Priority"
              value={filters.priority}
              options={PRIORITIES}
              onChange={(v) => handleFilterChange('priority', v)}
            />
            <FilterSelect
              label="Ward"
              value={filters.ward}
              options={WARDS}
              onChange={(v) => handleFilterChange('ward', v)}
            />
            {activeFilterCount > 0 && (
              <button
                onClick={clearFilters}
                className="col-span-2 md:col-span-4 flex items-center justify-center gap-1 text-sm text-danger hover:bg-red-50 py-2 rounded-lg transition-colors cursor-pointer"
              >
                <HiOutlineX className="w-4 h-4" />
                Clear All Filters
              </button>
            )}
          </div>
        )}
      </div>

      {/* Issues Grid */}
      {loading ? (
        <Loader text="Loading issues..." />
      ) : error ? (
        <ErrorMessage message={error} onRetry={fetchIssues} />
      ) : issues.length > 0 ? (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {issues.map((issue) => (
              <IssueCard key={issue._id} issue={issue} />
            ))}
          </div>
          <Pagination
            page={pagination.page}
            totalPages={pagination.totalPages}
            total={pagination.total}
            hasNext={pagination.hasNext}
            hasPrev={pagination.hasPrev}
            onNext={pagination.nextPage}
            onPrev={pagination.prevPage}
            onGoTo={pagination.goToPage}
          />
        </>
      ) : (
        <div className="text-center py-16 bg-white rounded-xl border border-gray-100">
          <p className="text-text-muted text-lg">No issues found</p>
          <p className="text-text-muted text-sm mt-1">
            Try adjusting your search or filters
          </p>
        </div>
      )}
    </div>
  );
}

function FilterSelect({ label, value, options, onChange }) {
  return (
    <select
      value={value}
      onChange={(e) => onChange(e.target.value)}
      className="w-full px-3 py-2 rounded-lg border border-gray-200 text-sm text-text-secondary focus:border-primary-500 outline-none capitalize cursor-pointer"
    >
      <option value="">All {label}s</option>
      {options.map((opt) => (
        <option key={opt} value={opt} className="capitalize">
          {opt}
        </option>
      ))}
    </select>
  );
}
