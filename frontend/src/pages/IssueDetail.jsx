import { useParams, useNavigate } from 'react-router-dom';
import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import useFetch from '../hooks/useFetch';
import issueService from '../services/issueService';
import Loader from '../components/Loader';
import ErrorMessage from '../components/ErrorMessage';
import { STATUS_STYLES, CATEGORY_ICONS } from '../components/IssueCard';
import toast from 'react-hot-toast';
import {
  HiOutlineLocationMarker, HiOutlineClock, HiOutlineUser,
  HiOutlineThumbUp, HiOutlineTag, HiOutlineArrowLeft,
  HiOutlineChatAlt2,
} from 'react-icons/hi';

const PRIORITY_COLORS = {
  low: 'text-gray-600 bg-gray-100', medium: 'text-yellow-700 bg-yellow-100',
  high: 'text-orange-700 bg-orange-100', critical: 'text-red-700 bg-red-100',
};

export default function IssueDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, isAuthenticated } = useAuth();
  const { data, loading, error, execute } = useFetch(() => issueService.getIssueById(id), [id]);
  const [remark, setRemark] = useState('');
  const [status, setStatus] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const issue = data?.issue;

  const handleUpvote = async () => {
    if (!isAuthenticated) { toast.error('Please login to upvote'); return; }
    try {
      const res = await issueService.upvoteIssue(id);
      toast.success(res.data.upvoted ? 'Upvoted!' : 'Upvote removed');
      execute();
    } catch { toast.error('Failed to upvote'); }
  };

  const handleAddRemark = async () => {
    if (!remark.trim()) return;
    setSubmitting(true);
    try {
      await issueService.addRemark(id, remark);
      toast.success('Remark added');
      setRemark('');
      execute();
    } catch { toast.error('Failed to add remark'); }
    finally { setSubmitting(false); }
  };

  const handleStatusUpdate = async () => {
    if (!status) return;
    setSubmitting(true);
    try {
      await issueService.updateStatus(id, { status, remark: remark || undefined });
      toast.success('Status updated');
      setStatus('');
      setRemark('');
      execute();
    } catch (err) { toast.error(err.response?.data?.message || 'Failed'); }
    finally { setSubmitting(false); }
  };

  if (loading) return <div className="py-20"><Loader text="Loading issue..." /></div>;
  if (error) return <div className="py-20"><ErrorMessage message={error} onRetry={execute} /></div>;
  if (!issue) return null;

  const canModify = user && (user.role === 'officer' || user.role === 'admin');
  const dateStr = new Date(issue.createdAt).toLocaleDateString('en-IN', {
    year: 'numeric', month: 'long', day: 'numeric',
  });

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 animate-fade-in">
      <button onClick={() => navigate(-1)}
        className="flex items-center gap-1 text-sm text-text-muted hover:text-primary-600 mb-6 cursor-pointer">
        <HiOutlineArrowLeft className="w-4 h-4" /> Back
      </button>

      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
        {/* Header */}
        <div className="p-6 md:p-8 border-b border-gray-100">
          <div className="flex items-start justify-between gap-4 mb-3">
            <div className="flex items-center gap-2">
              <span className="text-2xl">{CATEGORY_ICONS[issue.category] || '📌'}</span>
              <h1 className="text-xl md:text-2xl font-heading font-bold text-text-primary">{issue.title}</h1>
            </div>
            <span className={`px-3 py-1 text-sm font-medium rounded-full capitalize ${STATUS_STYLES[issue.status]}`}>
              {issue.status}
            </span>
          </div>
          <div className="flex flex-wrap gap-4 text-sm text-text-muted">
            <span className="flex items-center gap-1"><HiOutlineLocationMarker className="w-4 h-4" />{issue.location?.address}</span>
            <span className="flex items-center gap-1"><HiOutlineClock className="w-4 h-4" />{dateStr}</span>
            <span className="flex items-center gap-1"><HiOutlineUser className="w-4 h-4" />{issue.citizen?.name}</span>
            <span className={`flex items-center gap-1 px-2 py-0.5 rounded-full ${PRIORITY_COLORS[issue.priority]}`}>
              <HiOutlineTag className="w-3.5 h-3.5" />{issue.priority}
            </span>
          </div>
        </div>

        {/* Body */}
        <div className="p-6 md:p-8">
          <p className="text-text-secondary leading-relaxed mb-6">{issue.description}</p>

          {/* Images */}
          {issue.images?.length > 0 && (
            <div className="mb-6">
              <h3 className="text-sm font-semibold text-text-primary mb-3">Photos</h3>
              <div className="flex flex-wrap gap-3">
                {issue.images.map((img, i) => (
                  <img key={i} src={`/${img}`} alt={`Issue ${i+1}`}
                    className="w-32 h-32 object-cover rounded-xl border border-gray-200" />
                ))}
              </div>
            </div>
          )}

          {/* Info grid */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
            <InfoBox label="Ward" value={issue.ward} />
            <InfoBox label="Category" value={issue.category} />
            <InfoBox label="Priority" value={issue.priority} />
            <InfoBox label="Upvotes" value={issue.upvoteCount || issue.upvotes?.length || 0} />
          </div>

          {issue.assignedOfficer && (
            <div className="bg-primary-50 rounded-xl p-4 mb-6">
              <p className="text-xs text-primary-600 font-medium mb-1">Assigned Officer</p>
              <p className="font-semibold text-text-primary">{issue.assignedOfficer.name}</p>
              <p className="text-sm text-text-muted">{issue.assignedOfficer.department} • {issue.assignedOfficer.ward}</p>
            </div>
          )}

          {/* Upvote button */}
          <button onClick={handleUpvote}
            className="flex items-center gap-2 px-4 py-2 rounded-xl border border-gray-200 text-sm font-medium text-text-secondary hover:border-primary-300 hover:text-primary-600 transition-colors mb-6 cursor-pointer">
            <HiOutlineThumbUp className="w-4 h-4" />
            Upvote ({issue.upvoteCount || issue.upvotes?.length || 0})
          </button>

          {/* Remarks */}
          <div className="border-t border-gray-100 pt-6">
            <h3 className="font-semibold text-text-primary mb-4 flex items-center gap-2">
              <HiOutlineChatAlt2 className="w-5 h-5" /> Remarks ({issue.remarks?.length || 0})
            </h3>
            {issue.remarks?.length > 0 ? (
              <div className="space-y-3 mb-6">
                {issue.remarks.map((r, i) => (
                  <div key={i} className="bg-gray-50 rounded-xl p-4">
                    <p className="text-sm text-text-secondary">{r.text}</p>
                    <p className="text-xs text-text-muted mt-2">
                      {r.by?.name || 'Officer'} • {new Date(r.createdAt).toLocaleDateString('en-IN')}
                    </p>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-sm text-text-muted mb-6">No remarks yet</p>
            )}

            {/* Officer/Admin controls */}
            {canModify && (
              <div className="bg-gray-50 rounded-xl p-4 space-y-3">
                <h4 className="text-sm font-medium text-text-primary">Officer Actions</h4>
                <div className="flex gap-3">
                  <select value={status} onChange={(e) => setStatus(e.target.value)}
                    className="flex-1 px-3 py-2 rounded-lg border border-gray-200 text-sm cursor-pointer outline-none">
                    <option value="">Update status...</option>
                    <option value="assigned">Assigned</option>
                    <option value="in-progress">In Progress</option>
                    <option value="resolved">Resolved</option>
                    <option value="rejected">Rejected</option>
                  </select>
                  <button onClick={handleStatusUpdate} disabled={!status || submitting}
                    className="px-4 py-2 bg-primary-600 text-white text-sm rounded-lg hover:bg-primary-700 disabled:opacity-50 cursor-pointer">
                    Update
                  </button>
                </div>
                <div className="flex gap-3">
                  <input value={remark} onChange={(e) => setRemark(e.target.value)} placeholder="Add a remark..."
                    className="flex-1 px-3 py-2 rounded-lg border border-gray-200 text-sm outline-none" />
                  <button onClick={handleAddRemark} disabled={!remark.trim() || submitting}
                    className="px-4 py-2 bg-accent-500 text-white text-sm rounded-lg hover:bg-accent-600 disabled:opacity-50 cursor-pointer">
                    Add
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

function InfoBox({ label, value }) {
  return (
    <div className="bg-gray-50 rounded-lg p-3">
      <p className="text-xs text-text-muted">{label}</p>
      <p className="text-sm font-semibold text-text-primary capitalize">{value}</p>
    </div>
  );
}
