export default function StatCard({ icon, label, value, color = 'primary', trend }) {
  const colorMap = {
    primary: 'from-primary-500 to-primary-700 shadow-primary-200',
    blue: 'from-accent-500 to-accent-600 shadow-accent-200',
    yellow: 'from-yellow-400 to-yellow-600 shadow-yellow-200',
    red: 'from-red-400 to-red-600 shadow-red-200',
    green: 'from-emerald-400 to-emerald-600 shadow-emerald-200',
    purple: 'from-purple-400 to-purple-600 shadow-purple-200',
    orange: 'from-orange-400 to-orange-600 shadow-orange-200',
  };

  return (
    <div className="bg-white rounded-xl border border-gray-100 p-5 hover:shadow-md transition-shadow">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm text-text-muted mb-1">{label}</p>
          <p className="text-2xl font-bold text-text-primary">{value}</p>
          {trend && (
            <p className={`text-xs mt-1 font-medium ${trend > 0 ? 'text-success' : 'text-danger'}`}>
              {trend > 0 ? '↑' : '↓'} {Math.abs(trend)}%
            </p>
          )}
        </div>
        <div
          className={`w-11 h-11 rounded-xl bg-gradient-to-br ${colorMap[color]} shadow-md flex items-center justify-center text-white`}
        >
          {icon}
        </div>
      </div>
    </div>
  );
}
