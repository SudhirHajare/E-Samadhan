import { Link } from 'react-router-dom';
import { HiOutlineHeart } from 'react-icons/hi';

export default function Footer() {
  return (
    <footer className="bg-white border-t border-primary-100 mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {/* Brand */}
          <div>
            <div className="flex items-center gap-2 mb-3">
              <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-primary-500 to-primary-700 flex items-center justify-center">
                <span className="text-white font-bold text-xs">eSM</span>
              </div>
              <span className="font-heading font-bold text-lg text-primary-800">
                E-Samadhan
              </span>
            </div>
            <p className="text-sm text-text-muted leading-relaxed">
              A civic issue reporting platform empowering citizens to report,
              track, and resolve community issues efficiently.
            </p>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="font-semibold text-text-primary mb-3">
              Quick Links
            </h4>
            <div className="flex flex-col gap-2">
              <Link
                to="/issues"
                className="text-sm text-text-muted hover:text-primary-600 transition-colors"
              >
                Browse Issues
              </Link>
              <Link
                to="/report"
                className="text-sm text-text-muted hover:text-primary-600 transition-colors"
              >
                Report an Issue
              </Link>
              <Link
                to="/login"
                className="text-sm text-text-muted hover:text-primary-600 transition-colors"
              >
                Login / Register
              </Link>
            </div>
          </div>

          {/* Contact */}
          <div>
            <h4 className="font-semibold text-text-primary mb-3">Contact</h4>
            <div className="flex flex-col gap-2 text-sm text-text-muted">
              <p>📧 support@esamadhan.gov.in</p>
              <p>📞 1800-XXX-XXXX (Toll Free)</p>
              <p>🏢 Municipal Corporation Office</p>
            </div>
          </div>
        </div>

        <div className="mt-8 pt-6 border-t border-gray-100 flex flex-col sm:flex-row items-center justify-between gap-2">
          <p className="text-xs text-text-muted">
            © {new Date().getFullYear()} E-Samadhan. All rights reserved.
          </p>
          <p className="text-xs text-text-muted flex items-center gap-1">
            Made with <HiOutlineHeart className="w-3.5 h-3.5 text-danger" /> for
            better civic governance
          </p>
        </div>
      </div>
    </footer>
  );
}
