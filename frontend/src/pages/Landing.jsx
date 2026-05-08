import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
  HiOutlineClipboardList,
  HiOutlineShieldCheck,
  HiOutlineLightningBolt,
  HiOutlineChartBar,
  HiOutlineArrowRight,
} from 'react-icons/hi';

export default function Landing() {
  const { isAuthenticated } = useAuth();

  return (
    <div className="animate-fade-in">
      {/* Hero */}
      <section className="relative overflow-hidden bg-gradient-to-br from-primary-600 via-primary-700 to-primary-900 text-white">
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-20 left-10 w-72 h-72 bg-white rounded-full blur-3xl" />
          <div className="absolute bottom-10 right-20 w-96 h-96 bg-primary-300 rounded-full blur-3xl" />
        </div>
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 md:py-32">
          <div className="max-w-3xl">
            <div className="inline-flex items-center gap-2 px-3 py-1.5 bg-white/15 backdrop-blur rounded-full text-sm mb-6">
              <span className="w-2 h-2 bg-green-400 rounded-full animate-pulse" />
              Empowering Citizens
            </div>
            <h1 className="text-4xl md:text-6xl font-heading font-bold leading-tight mb-6">
              Report Civic Issues.
              <br />
              <span className="text-primary-200">Get Them Resolved.</span>
            </h1>
            <p className="text-lg md:text-xl text-primary-100 leading-relaxed mb-8 max-w-2xl">
              E-Samadhan is your platform to report potholes, water issues,
              broken streetlights, and more. Track progress and hold authorities
              accountable.
            </p>
            <div className="flex flex-wrap gap-4">
              {isAuthenticated ? (
                <Link
                  to="/report"
                  className="inline-flex items-center gap-2 px-6 py-3 bg-white text-primary-700 font-semibold rounded-xl hover:bg-primary-50 transition-colors shadow-lg"
                >
                  Report an Issue
                  <HiOutlineArrowRight className="w-5 h-5" />
                </Link>
              ) : (
                <Link
                  to="/register"
                  className="inline-flex items-center gap-2 px-6 py-3 bg-white text-primary-700 font-semibold rounded-xl hover:bg-primary-50 transition-colors shadow-lg"
                >
                  Get Started
                  <HiOutlineArrowRight className="w-5 h-5" />
                </Link>
              )}
              <Link
                to="/issues"
                className="inline-flex items-center gap-2 px-6 py-3 border-2 border-white/30 text-white font-semibold rounded-xl hover:bg-white/10 transition-colors"
              >
                Browse Issues
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="py-16 md:py-24 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-14">
            <h2 className="text-3xl md:text-4xl font-heading font-bold text-text-primary mb-3">
              How E-Samadhan Works
            </h2>
            <p className="text-text-muted max-w-xl mx-auto">
              A simple, transparent process to get your community issues resolved
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {features.map((f, i) => (
              <div
                key={i}
                className="p-6 rounded-2xl border border-gray-100 hover:shadow-lg hover:border-primary-200 transition-all group"
              >
                <div className="w-12 h-12 rounded-xl bg-primary-50 flex items-center justify-center mb-4 group-hover:bg-primary-100 transition-colors">
                  {f.icon}
                </div>
                <h3 className="font-semibold text-lg text-text-primary mb-2">
                  {f.title}
                </h3>
                <p className="text-sm text-text-muted leading-relaxed">
                  {f.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Stats bar */}
      <section className="bg-gradient-to-r from-primary-50 to-primary-100 py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 text-center">
            {stats.map((s, i) => (
              <div key={i}>
                <p className="text-3xl md:text-4xl font-bold text-primary-700">
                  {s.value}
                </p>
                <p className="text-sm text-text-muted mt-1">{s.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-16 md:py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="bg-gradient-to-br from-primary-600 to-primary-800 rounded-3xl p-8 md:p-14 text-white text-center relative overflow-hidden">
            <div className="absolute inset-0 opacity-10">
              <div className="absolute top-0 right-0 w-64 h-64 bg-white rounded-full blur-3xl transform translate-x-1/2 -translate-y-1/2" />
            </div>
            <div className="relative">
              <h2 className="text-3xl md:text-4xl font-heading font-bold mb-4">
                Ready to make a difference?
              </h2>
              <p className="text-primary-100 max-w-xl mx-auto mb-8">
                Join thousands of citizens who are actively improving their
                communities through E-Samadhan.
              </p>
              <Link
                to={isAuthenticated ? '/report' : '/register'}
                className="inline-flex items-center gap-2 px-8 py-3.5 bg-white text-primary-700 font-semibold rounded-xl hover:bg-primary-50 transition-colors shadow-lg"
              >
                {isAuthenticated ? 'Report an Issue' : 'Create Free Account'}
                <HiOutlineArrowRight className="w-5 h-5" />
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

const features = [
  {
    icon: <HiOutlineClipboardList className="w-6 h-6 text-primary-600" />,
    title: 'Report Issues',
    description:
      'Submit civic issues with photos and location details. It takes less than a minute.',
  },
  {
    icon: <HiOutlineShieldCheck className="w-6 h-6 text-primary-600" />,
    title: 'Auto-Assignment',
    description:
      'Issues are automatically assigned to the responsible ward officer.',
  },
  {
    icon: <HiOutlineLightningBolt className="w-6 h-6 text-primary-600" />,
    title: 'Track Progress',
    description:
      'Follow real-time status updates and officer remarks on your reported issues.',
  },
  {
    icon: <HiOutlineChartBar className="w-6 h-6 text-primary-600" />,
    title: 'Analytics',
    description:
      'View ward-wise statistics and hold authorities accountable with data.',
  },
];

const stats = [
  { value: '1200+', label: 'Issues Reported' },
  { value: '5', label: 'Active Wards' },
  { value: '85%', label: 'Resolution Rate' },
  { value: '10K+', label: 'Citizens Served' },
];
