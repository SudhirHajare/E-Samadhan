import { Link } from 'react-router-dom';
import {
  HiOutlineClock,
  HiOutlineLocationMarker,
  HiOutlineThumbUp,
  HiOutlineTag,
} from 'react-icons/hi';

const STATUS_STYLES = {
  pending: 'bg-yellow-100 text-yellow-800',
  assigned: 'bg-blue-100 text-blue-800',
  'in-progress': 'bg-purple-100 text-purple-800',
  resolved: 'bg-green-100 text-green-800',
  rejected: 'bg-red-100 text-red-800',
};

const PRIORITY_STYLES = {
  low: 'bg-gray-100 text-gray-700',
  medium: 'bg-yellow-50 text-yellow-700',
  high: 'bg-orange-100 text-orange-700',
  critical: 'bg-red-50 text-red-700',
};

const CATEGORY_ICONS = {
  road: '🛣️',
  water: '💧',
  electricity: '⚡',
  sanitation: '🧹',
  drainage: '🔧',
  streetlight: '💡',
  garbage: '🗑️',
  park: '🌳',
  building: '🏗️',
  noise: '🔊',
  encroachment: '🚧',
  other: '📌',
};

export default function IssueCard({ issue }) {
  const timeAgo = getTimeAgo(issue.createdAt);

  return (
    <Link
      to={`/issues/${issue._id}`}
      className="block bg-white rounded-xl border border-gray-100 p-5 hover:shadow-lg hover:border-primary-200 transition-all duration-200 group"
    >
      <div className="flex items-start justify-between gap-3 mb-3">
        <div className="flex items-center gap-2">
          <span className="text-xl" title={issue.category}>
            {CATEGORY_ICONS[issue.category] || '📌'}
          </span>
          <h3 className="font-semibold text-text-primary group-hover:text-primary-700 transition-colors line-clamp-1">
            {issue.title}
          </h3>
        </div>
        <span
          className={`px-2.5 py-1 text-xs font-medium rounded-full capitalize whitespace-nowrap ${STATUS_STYLES[issue.status]}`}
        >
          {issue.status}
        </span>
      </div>

      <p className="text-sm text-text-muted line-clamp-2 mb-3">
        {issue.description}
      </p>

      <div className="flex items-center flex-wrap gap-3 text-xs text-text-muted">
        <span className="flex items-center gap-1">
          <HiOutlineLocationMarker className="w-3.5 h-3.5" />
          {issue.ward}
        </span>
        <span className="flex items-center gap-1">
          <HiOutlineClock className="w-3.5 h-3.5" />
          {timeAgo}
        </span>
        <span className="flex items-center gap-1">
          <HiOutlineThumbUp className="w-3.5 h-3.5" />
          {issue.upvoteCount || issue.upvotes?.length || 0}
        </span>
        <span
          className={`flex items-center gap-1 px-2 py-0.5 rounded-full ${PRIORITY_STYLES[issue.priority]}`}
        >
          <HiOutlineTag className="w-3 h-3" />
          {issue.priority}
        </span>
      </div>
    </Link>
  );
}

function getTimeAgo(dateString) {
  const now = new Date();
  const date = new Date(dateString);
  const seconds = Math.floor((now - date) / 1000);

  if (seconds < 60) return 'Just now';
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  if (days < 30) return `${days}d ago`;
  const months = Math.floor(days / 30);
  return `${months}mo ago`;
}

export { STATUS_STYLES, PRIORITY_STYLES, CATEGORY_ICONS };
