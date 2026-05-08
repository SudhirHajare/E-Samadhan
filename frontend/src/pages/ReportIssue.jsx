import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import issueService from '../services/issueService';
import { HiOutlinePhotograph, HiOutlineLocationMarker, HiOutlineX } from 'react-icons/hi';

const CATEGORIES = [
  { value: 'road', label: '🛣️ Road' },
  { value: 'water', label: '💧 Water Supply' },
  { value: 'electricity', label: '⚡ Electricity' },
  { value: 'sanitation', label: '🧹 Sanitation' },
  { value: 'drainage', label: '🔧 Drainage' },
  { value: 'streetlight', label: '💡 Street Light' },
  { value: 'garbage', label: '🗑️ Garbage' },
  { value: 'park', label: '🌳 Park' },
  { value: 'building', label: '🏗️ Building' },
  { value: 'noise', label: '🔊 Noise' },
  { value: 'encroachment', label: '🚧 Encroachment' },
  { value: 'other', label: '📌 Other' },
];
const WARDS = ['Ward-1', 'Ward-2', 'Ward-3', 'Ward-4', 'Ward-5'];

export default function ReportIssue() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [previews, setPreviews] = useState([]);
  const [files, setFiles] = useState([]);
  const [form, setForm] = useState({
    title: '', description: '', category: '', priority: 'medium',
    ward: '', address: '', lat: '', lng: '',
  });

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleGetLocation = (isManual = false) => {
    if ("geolocation" in navigator) {
      let toastId = null;
      if (isManual) {
        toastId = toast.loading("Detecting location...");
      }
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setForm(prev => ({
            ...prev,
            lat: position.coords.latitude,
            lng: position.coords.longitude
          }));
          if (isManual && toastId) toast.success("Location detected!", { id: toastId });
          
          fetch(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${position.coords.latitude}&lon=${position.coords.longitude}`)
            .then(res => res.json())
            .then(data => {
              if (data && data.display_name) {
                setForm(prev => ({ ...prev, address: data.display_name }));
              }
            })
            .catch(err => console.error("Error fetching address:", err));
        },
        (error) => {
          console.error("Error getting location:", error);
          if (isManual && toastId) {
            toast.error("Failed to detect location. Please check browser permissions.", { id: toastId });
          }
        }
      );
    } else if (isManual) {
      toast.error("Geolocation is not supported by your browser");
    }
  };

  useEffect(() => {
    handleGetLocation(false);
  }, []);

  const handleImages = (e) => {
    const selected = Array.from(e.target.files);
    if (files.length + selected.length > 5) { toast.error('Max 5 images'); return; }
    setFiles([...files, ...selected]);
    selected.forEach((file) => {
      const reader = new FileReader();
      reader.onloadend = () => setPreviews((p) => [...p, reader.result]);
      reader.readAsDataURL(file);
    });
  };

  const removeImage = (i) => {
    setFiles(files.filter((_, idx) => idx !== i));
    setPreviews(previews.filter((_, idx) => idx !== i));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.title || !form.description || !form.category || !form.ward || !form.address) {
      toast.error('Please fill all required fields'); return;
    }
    setLoading(true);
    try {
      const fd = new FormData();
      fd.append('title', form.title);
      fd.append('description', form.description);
      fd.append('category', form.category);
      fd.append('priority', form.priority);
      fd.append('ward', form.ward);
      fd.append('location', JSON.stringify({
        address: form.address,
        coordinates: { lat: parseFloat(form.lat) || 0, lng: parseFloat(form.lng) || 0 },
      }));
      files.forEach((f) => fd.append('images', f));
      await issueService.createIssue(fd);
      toast.success('Issue reported successfully!');
      navigate('/dashboard');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to report issue');
    } finally { setLoading(false); }
  };

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-8 animate-fade-in">
      <div className="mb-8">
        <h1 className="text-2xl md:text-3xl font-heading font-bold text-text-primary">Report an Issue</h1>
        <p className="text-text-muted mt-1">Help improve your community by reporting civic issues</p>
      </div>

      <form onSubmit={handleSubmit} className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 md:p-8 space-y-6">
        <div>
          <label className="block text-sm font-medium text-text-primary mb-1.5">Issue Title <span className="text-danger">*</span></label>
          <input type="text" name="title" value={form.title} onChange={handleChange} placeholder="e.g., Pothole on MG Road" maxLength={150}
            className="w-full px-4 py-2.5 rounded-xl border border-gray-200 focus:border-primary-500 focus:ring-2 focus:ring-primary-100 outline-none text-sm" />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-text-primary mb-1.5">Category <span className="text-danger">*</span></label>
            <select name="category" value={form.category} onChange={handleChange}
              className="w-full px-4 py-2.5 rounded-xl border border-gray-200 focus:border-primary-500 outline-none text-sm cursor-pointer">
              <option value="">Select category</option>
              {CATEGORIES.map((c) => <option key={c.value} value={c.value}>{c.label}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-text-primary mb-1.5">Priority</label>
            <select name="priority" value={form.priority} onChange={handleChange}
              className="w-full px-4 py-2.5 rounded-xl border border-gray-200 focus:border-primary-500 outline-none text-sm cursor-pointer">
              <option value="low">Low</option>
              <option value="medium">Medium</option>
              <option value="high">High</option>
              <option value="critical">Critical</option>
            </select>
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-text-primary mb-1.5">Description <span className="text-danger">*</span></label>
          <textarea name="description" value={form.description} onChange={handleChange} rows={4} maxLength={2000} placeholder="Describe the issue in detail..."
            className="w-full px-4 py-2.5 rounded-xl border border-gray-200 focus:border-primary-500 focus:ring-2 focus:ring-primary-100 outline-none text-sm resize-none" />
          <p className="text-xs text-text-muted mt-1 text-right">{form.description.length}/2000</p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-text-primary mb-1.5">Ward <span className="text-danger">*</span></label>
            <select name="ward" value={form.ward} onChange={handleChange}
              className="w-full px-4 py-2.5 rounded-xl border border-gray-200 focus:border-primary-500 outline-none text-sm cursor-pointer">
              <option value="">Select ward</option>
              {WARDS.map((w) => <option key={w} value={w}>{w}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-text-primary mb-1.5">Location <span className="text-danger">*</span></label>
            <div className="relative">
              <HiOutlineLocationMarker className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-text-muted" />
              <input type="text" name="address" value={form.address} onChange={handleChange} placeholder="Exact location"
                className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-gray-200 focus:border-primary-500 outline-none text-sm" />
            </div>
          </div>
        </div>

        {/* Map placeholder */}
        <div className="bg-gray-50 rounded-xl p-5 border-2 border-dashed border-gray-200 text-center">
          <HiOutlineLocationMarker className="w-8 h-8 text-text-muted mx-auto mb-2" />
          <p className="text-sm text-text-muted mb-3">Map integration placeholder</p>
          <button type="button" onClick={() => handleGetLocation(true)} className="mb-4 px-4 py-2 bg-primary-50 text-primary-700 rounded-xl text-sm font-medium hover:bg-primary-100 cursor-pointer transition-colors shadow-sm border border-primary-200">
            Detect My Location
          </button>
          <div className="grid grid-cols-2 gap-3 max-w-xs mx-auto">
            <input type="number" step="any" name="lat" value={form.lat} onChange={handleChange} placeholder="Latitude"
              className="px-3 py-2 rounded-lg border border-gray-200 text-xs text-center outline-none" />
            <input type="number" step="any" name="lng" value={form.lng} onChange={handleChange} placeholder="Longitude"
              className="px-3 py-2 rounded-lg border border-gray-200 text-xs text-center outline-none" />
          </div>
        </div>

        {/* Image Upload */}
        <div>
          <label className="block text-sm font-medium text-text-primary mb-1.5">Photos (max 5)</label>
          <div className="flex flex-wrap gap-3">
            {previews.map((p, i) => (
              <div key={i} className="relative w-24 h-24 rounded-xl overflow-hidden border border-gray-200">
                <img src={p} alt="" className="w-full h-full object-cover" />
                <button type="button" onClick={() => removeImage(i)}
                  className="absolute top-1 right-1 w-5 h-5 bg-red-500 text-white rounded-full flex items-center justify-center cursor-pointer">
                  <HiOutlineX className="w-3 h-3" />
                </button>
              </div>
            ))}
            {files.length < 5 && (
              <label className="w-24 h-24 rounded-xl border-2 border-dashed border-gray-300 flex flex-col items-center justify-center gap-1 text-text-muted hover:border-primary-400 cursor-pointer">
                <HiOutlinePhotograph className="w-6 h-6" />
                <span className="text-xs">Add</span>
                <input type="file" accept="image/*" multiple onChange={handleImages} className="hidden" />
              </label>
            )}
          </div>
        </div>

        <button type="submit" disabled={loading}
          className="w-full py-3 bg-primary-600 text-white font-medium rounded-xl hover:bg-primary-700 disabled:opacity-50 transition-colors shadow-sm cursor-pointer">
          {loading ? 'Submitting...' : 'Submit Issue Report'}
        </button>
      </form>
    </div>
  );
}
