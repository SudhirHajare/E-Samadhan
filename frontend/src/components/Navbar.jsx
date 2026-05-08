import { Link, useNavigate } from 'react-router-dom';
import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import {
  HiOutlineMenu,
  HiOutlineX,
  HiOutlineLogout,
  HiOutlineUser,
  HiOutlineHome,
  HiOutlineClipboardList,
  HiOutlineChartBar,
  HiOutlinePlusCircle,
} from 'react-icons/hi';

export default function Navbar() {
  const { user, isAuthenticated, logout } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const getDashboardLink = () => {
    if (!user) return '/';
    switch (user.role) {
      case 'admin':
        return '/admin/dashboard';
      case 'officer':
        return '/officer/dashboard';
      default:
        return '/dashboard';
    }
  };

  return (
    <nav className="bg-white/80 backdrop-blur-lg border-b border-primary-100 sticky top-0 z-50 shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-2 group">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-primary-500 to-primary-700 flex items-center justify-center shadow-md group-hover:shadow-lg transition-shadow">
              <span className="text-white font-bold text-sm">eSM</span>
            </div>
            <span className="font-heading font-bold text-xl text-primary-800 hidden sm:block">
              E-Samadhan
            </span>
          </Link>

          {/* Desktop Nav */}
          <div className="hidden md:flex items-center gap-1">
            <NavLink to="/" icon={<HiOutlineHome />} label="Home" />
            <NavLink
              to="/issues"
              icon={<HiOutlineClipboardList />}
              label="Issues"
            />
            {isAuthenticated && (
              <>
                <NavLink
                  to={getDashboardLink()}
                  icon={<HiOutlineChartBar />}
                  label="Dashboard"
                />
                {user?.role === 'citizen' && (
                  <NavLink
                    to="/report"
                    icon={<HiOutlinePlusCircle />}
                    label="Report Issue"
                    highlight
                  />
                )}
              </>
            )}
          </div>

          {/* Right side */}
          <div className="hidden md:flex items-center gap-3">
            {isAuthenticated ? (
              <div className="flex items-center gap-3">
                <div className="text-right">
                  <p className="text-sm font-semibold text-text-primary leading-tight">
                    {user?.name}
                  </p>
                  <p className="text-xs text-text-muted capitalize">
                    {user?.role}
                  </p>
                </div>
                <div className="w-9 h-9 rounded-full bg-primary-100 flex items-center justify-center">
                  <HiOutlineUser className="w-5 h-5 text-primary-600" />
                </div>
                <button
                  onClick={handleLogout}
                  className="p-2 rounded-lg text-text-muted hover:text-danger hover:bg-red-50 transition-colors cursor-pointer"
                  title="Logout"
                >
                  <HiOutlineLogout className="w-5 h-5" />
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <Link
                  to="/login"
                  className="px-4 py-2 text-sm font-medium text-primary-700 hover:bg-primary-50 rounded-lg transition-colors"
                >
                  Login
                </Link>
                <Link
                  to="/register"
                  className="px-4 py-2 text-sm font-medium text-white bg-primary-600 hover:bg-primary-700 rounded-lg shadow-sm hover:shadow transition-all"
                >
                  Register
                </Link>
              </div>
            )}
          </div>

          {/* Mobile menu button */}
          <button
            onClick={() => setMobileOpen(!mobileOpen)}
            className="md:hidden p-2 rounded-lg text-text-secondary hover:bg-primary-50 cursor-pointer"
          >
            {mobileOpen ? (
              <HiOutlineX className="w-6 h-6" />
            ) : (
              <HiOutlineMenu className="w-6 h-6" />
            )}
          </button>
        </div>

        {/* Mobile Menu */}
        {mobileOpen && (
          <div className="md:hidden pb-4 pt-2 border-t border-primary-100 animate-fade-in">
            <div className="flex flex-col gap-1">
              <MobileLink to="/" label="Home" onClick={() => setMobileOpen(false)} />
              <MobileLink to="/issues" label="Browse Issues" onClick={() => setMobileOpen(false)} />
              {isAuthenticated ? (
                <>
                  <MobileLink
                    to={getDashboardLink()}
                    label="Dashboard"
                    onClick={() => setMobileOpen(false)}
                  />
                  {user?.role === 'citizen' && (
                    <MobileLink
                      to="/report"
                      label="Report Issue"
                      onClick={() => setMobileOpen(false)}
                    />
                  )}
                  <button
                    onClick={() => {
                      handleLogout();
                      setMobileOpen(false);
                    }}
                    className="text-left px-4 py-2.5 text-sm text-danger hover:bg-red-50 rounded-lg transition-colors cursor-pointer"
                  >
                    Logout
                  </button>
                </>
              ) : (
                <>
                  <MobileLink to="/login" label="Login" onClick={() => setMobileOpen(false)} />
                  <MobileLink to="/register" label="Register" onClick={() => setMobileOpen(false)} />
                </>
              )}
            </div>
          </div>
        )}
      </div>
    </nav>
  );
}

function NavLink({ to, icon, label, highlight }) {
  return (
    <Link
      to={to}
      className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
        highlight
          ? 'text-white bg-primary-600 hover:bg-primary-700 shadow-sm'
          : 'text-text-secondary hover:text-primary-700 hover:bg-primary-50'
      }`}
    >
      {icon}
      {label}
    </Link>
  );
}

function MobileLink({ to, label, onClick }) {
  return (
    <Link
      to={to}
      onClick={onClick}
      className="px-4 py-2.5 text-sm text-text-secondary hover:text-primary-700 hover:bg-primary-50 rounded-lg transition-colors"
    >
      {label}
    </Link>
  );
}
