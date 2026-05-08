import { useAuth } from '../context/AuthContext';
import { HiOutlineClipboardList, HiOutlineCheckCircle, HiOutlineClock, HiOutlineStar } from 'react-icons/hi';
import StatCard from '../components/StatCard';
import IssueCard from '../components/IssueCard';
import Loader from '../components/Loader';
import ErrorMessage from '../components/ErrorMessage';
import useFetch from '../hooks/useFetch';
import officerService from '../services/officerService';

export default function OfficerDashboard() {
  const { user } = useAuth();
  const { data: stats, loading: statsLoading } = useFetch(
    () => officerService.getStats(),
    []
  );
  const { data: issuesData, loading: issuesLoading, error } = useFetch(
    () => officerService.getAssignedIssues({ limit: 5 }),
    []
  );

  const s = stats || {};

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 animate-fade-in">
      <div className="mb-8">
        <h1 className="text-2xl md:text-3xl font-heading font-bold text-text-primary">
          Officer Dashboard
        </h1>
        <p className="text-text-muted mt-1">
          {user?.name} • {user?.ward} • {user?.department}
        </p>
      </div>

      {statsLoading ? (
        <Loader text="Loading stats..." />
      ) : (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          <StatCard
            icon={<HiOutlineClipboardList className="w-5 h-5" />}
            label="Total Assigned"
            value={s.totalAssigned || 0}
            color="primary"
          />
          <StatCard
            icon={<HiOutlineClock className="w-5 h-5" />}
            label="In Progress"
            value={s.inProgress || 0}
            color="blue"
          />
          <StatCard
            icon={<HiOutlineCheckCircle className="w-5 h-5" />}
            label="Resolved"
            value={s.resolved || 0}
            color="green"
          />
          <StatCard
            icon={<HiOutlineStar className="w-5 h-5" />}
            label="Avg Rating"
            value={s.avgRating || 'N/A'}
            color="yellow"
          />
        </div>
      )}

      <div className="bg-white rounded-xl border border-gray-100 p-5 mb-8">
        <h3 className="font-semibold text-text-primary mb-2">Performance</h3>
        <div className="flex items-center gap-3">
          <div className="flex-1 bg-gray-100 rounded-full h-3 overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-primary-400 to-primary-600 rounded-full transition-all duration-500"
              style={{ width: `${s.resolutionRate || 0}%` }}
            />
          </div>
          <span className="text-sm font-medium text-text-primary">
            {s.resolutionRate || 0}% resolution rate
          </span>
        </div>
      </div>

      <h2 className="text-lg font-semibold text-text-primary mb-4">
        Recently Assigned Issues
      </h2>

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
          <p className="text-text-muted">No issues assigned yet</p>
        </div>
      )}
    </div>
  );
}
