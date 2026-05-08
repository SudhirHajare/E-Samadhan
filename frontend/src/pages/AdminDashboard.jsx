import {
  HiOutlineClipboardList,
  HiOutlineUsers,
  HiOutlineUserGroup,
  HiOutlineCheckCircle,
} from 'react-icons/hi';
import StatCard from '../components/StatCard';
import IssueCard from '../components/IssueCard';
import Loader from '../components/Loader';
import ErrorMessage from '../components/ErrorMessage';
import useFetch from '../hooks/useFetch';
import adminService from '../services/adminService';

export default function AdminDashboard() {
  const { data: stats, loading, error, execute } = useFetch(
    () => adminService.getStats(),
    []
  );

  const s = stats || {};
  const statusMap = {};
  (s.statusStats || []).forEach((st) => {
    statusMap[st._id] = st.count;
  });

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 animate-fade-in">
      <div className="mb-8">
        <h1 className="text-2xl md:text-3xl font-heading font-bold text-text-primary">
          Admin Dashboard
        </h1>
        <p className="text-text-muted mt-1">
          System-wide overview of E-Samadhan
        </p>
      </div>

      {loading ? (
        <Loader text="Loading system stats..." />
      ) : error ? (
        <ErrorMessage message={error} onRetry={execute} />
      ) : (
        <>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
            <StatCard
              icon={<HiOutlineClipboardList className="w-5 h-5" />}
              label="Total Issues"
              value={s.totalIssues || 0}
              color="primary"
            />
            <StatCard
              icon={<HiOutlineUsers className="w-5 h-5" />}
              label="Citizens"
              value={s.totalUsers || 0}
              color="blue"
            />
            <StatCard
              icon={<HiOutlineUserGroup className="w-5 h-5" />}
              label="Officers"
              value={s.totalOfficers || 0}
              color="purple"
            />
            <StatCard
              icon={<HiOutlineCheckCircle className="w-5 h-5" />}
              label="Resolved"
              value={statusMap.resolved || 0}
              color="green"
            />
          </div>

          {/* Category breakdown */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
            <div className="bg-white rounded-xl border border-gray-100 p-5">
              <h3 className="font-semibold text-text-primary mb-4">
                Status Breakdown
              </h3>
              <div className="space-y-3">
                {(s.statusStats || []).map((st) => (
                  <div key={st._id} className="flex items-center gap-3">
                    <span className="text-sm text-text-secondary capitalize w-24">
                      {st._id}
                    </span>
                    <div className="flex-1 bg-gray-100 rounded-full h-2.5 overflow-hidden">
                      <div
                        className="h-full bg-primary-500 rounded-full"
                        style={{
                          width: `${((st.count / (s.totalIssues || 1)) * 100).toFixed(0)}%`,
                        }}
                      />
                    </div>
                    <span className="text-sm font-medium text-text-primary w-10 text-right">
                      {st.count}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-white rounded-xl border border-gray-100 p-5">
              <h3 className="font-semibold text-text-primary mb-4">
                Ward Distribution
              </h3>
              <div className="space-y-3">
                {(s.wardStats || []).map((w) => (
                  <div key={w._id} className="flex items-center gap-3">
                    <span className="text-sm text-text-secondary w-24">
                      {w._id}
                    </span>
                    <div className="flex-1 bg-gray-100 rounded-full h-2.5 overflow-hidden">
                      <div
                        className="h-full bg-accent-500 rounded-full"
                        style={{
                          width: `${((w.count / (s.totalIssues || 1)) * 100).toFixed(0)}%`,
                        }}
                      />
                    </div>
                    <span className="text-sm font-medium text-text-primary w-10 text-right">
                      {w.count}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Recent Issues */}
          <h2 className="text-lg font-semibold text-text-primary mb-4">
            Recent Issues
          </h2>
          {(s.recentIssues || []).length > 0 ? (
            <div className="grid gap-4">
              {s.recentIssues.map((issue) => (
                <IssueCard key={issue._id} issue={issue} />
              ))}
            </div>
          ) : (
            <p className="text-text-muted text-center py-8">No issues yet</p>
          )}
        </>
      )}
    </div>
  );
}
