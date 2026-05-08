import { useAuth } from '../context/AuthContext';
import { HiOutlineClipboardList, HiOutlineCheckCircle, HiOutlineClock, HiOutlineExclamation } from 'react-icons/hi';
import StatCard from '../components/StatCard';
import IssueCard from '../components/IssueCard';
import Loader from '../components/Loader';
import ErrorMessage from '../components/ErrorMessage';
import useFetch from '../hooks/useFetch';
import issueService from '../services/issueService';
import { Link } from 'react-router-dom';

export default function UserDashboard() {
  const { user } = useAuth();
  const { data: statsData, loading: statsLoading } = useFetch(
    () => issueService.getMyStats(),
    []
  );
  const { data: issuesData, loading: issuesLoading, error } = useFetch(
    () => issueService.getMyIssues({ limit: 5 }),
    []
  );

  const stats = statsData || {};
  const statusMap = {};
  (stats.statusBreakdown || []).forEach((s) => {
    statusMap[s._id] = s.count;
  });

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 animate-fade-in">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-2xl md:text-3xl font-heading font-bold text-text-primary">
          Welcome, {user?.name} 👋
        </h1>
        <p className="text-text-muted mt-1">
          Track your reported civic issues and their status
        </p>
      </div>

      {/* Stats */}
      {statsLoading ? (
        <Loader text="Loading stats..." />
      ) : (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          <StatCard
            icon={<HiOutlineClipboardList className="w-5 h-5" />}
            label="Total Issues"
            value={stats.total || 0}
            color="primary"
          />
          <StatCard
            icon={<HiOutlineClock className="w-5 h-5" />}
            label="Pending"
            value={(statusMap.pending || 0) + (statusMap.assigned || 0)}
            color="yellow"
          />
          <StatCard
            icon={<HiOutlineExclamation className="w-5 h-5" />}
            label="In Progress"
            value={statusMap['in-progress'] || 0}
            color="blue"
          />
          <StatCard
            icon={<HiOutlineCheckCircle className="w-5 h-5" />}
            label="Resolved"
            value={statusMap.resolved || 0}
            color="green"
          />
        </div>
      )}

      {/* Recent Issues */}
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-lg font-semibold text-text-primary">
          Your Recent Issues
        </h2>
        <Link
          to="/issues"
          className="text-sm text-primary-600 hover:text-primary-700 font-medium"
        >
          View All →
        </Link>
      </div>

      {issuesLoading ? (
        <Loader text="Loading issues..." />
      ) : error ? (
        <ErrorMessage message={error} />
      ) : issuesData?.issues?.length > 0 ? (
        <div className="grid gap-4">
          {issuesData.issues.map((issue) => (
            <IssueCard key={issue._id} issue={issue} />
          ))}
        </div>
      ) : (
        <div className="text-center py-12 bg-white rounded-xl border border-gray-100">
          <p className="text-text-muted mb-3">You haven&apos;t reported any issues yet</p>
          <Link
            to="/report"
            className="inline-flex px-4 py-2 bg-primary-600 text-white text-sm font-medium rounded-lg hover:bg-primary-700 transition-colors"
          >
            Report Your First Issue
          </Link>
        </div>
      )}
    </div>
  );
}
