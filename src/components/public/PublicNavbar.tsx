import React, { useState } from 'react';
import { ArrowRight, LogIn, Menu, X } from 'lucide-react';
import { AuthSession, UserRole } from '../../types';

interface PublicNavbarProps {
  currentPath: string;
  session: AuthSession | null;
  onNavigate: (path: string, hash?: string) => void;
  onSignOut: () => void;
}

const ROLE_DASHBOARD_MAP: Record<UserRole, { path: string; label: string }> = {
  customer: { path: '/portal', label: 'My Portal' },
  super_admin: { path: '/admin', label: 'Admin Panel' },
  ops_manager: { path: '/ops', label: 'Ops Console' },
  technician: { path: '/technician', label: 'Technician App' },
};

export const PublicNavbar: React.FC<PublicNavbarProps> = ({
  currentPath,
  session,
  onNavigate,
  onSignOut,
}) => {
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleLinkClick = (path: string, hash?: string) => {
    setMobileOpen(false);
    onNavigate(path, hash);
  };

  const dashboardTarget = session ? ROLE_DASHBOARD_MAP[session.role] : null;

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-slate-200">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-6">
        {/* Brand wordmark */}
        <button
          type="button"
          onClick={() => handleLinkClick('/')}
          className="text-lg font-display font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-teal-700 rounded"
        >
          KleanCraft Mumbai
        </button>

        {/* Desktop Nav Links */}
        <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-slate-600" aria-label="Primary navigation">
          <button
            type="button"
            onClick={() => handleLinkClick('/')}
            className={`whitespace-nowrap shrink-0 transition-colors focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-teal-700 rounded ${
              currentPath === '/' ? 'text-slate-900 font-semibold' : 'hover:text-slate-900'
            }`}
          >
            Home
          </button>
          <button
            type="button"
            onClick={() => handleLinkClick('/', 'services')}
            className="whitespace-nowrap shrink-0 hover:text-slate-900 transition-colors focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-teal-700 rounded"
          >
            Services
          </button>
          <button
            type="button"
            onClick={() => handleLinkClick('/', 'how-it-works')}
            className="whitespace-nowrap shrink-0 hover:text-slate-900 transition-colors focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-teal-700 rounded"
          >
            How It Works
          </button>
          <button
            type="button"
            onClick={() => handleLinkClick('/', 'about-us')}
            className="whitespace-nowrap shrink-0 hover:text-slate-900 transition-colors focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-teal-700 rounded"
          >
            About Us
          </button>
        </nav>

        {/* Desktop Action Buttons */}
        <div className="hidden md:flex items-center gap-3 shrink-0">
          {session && dashboardTarget ? (
            <>
              <button
                type="button"
                onClick={() => handleLinkClick(dashboardTarget.path)}
                className="px-3.5 py-2 text-xs font-medium text-slate-700 bg-slate-100 rounded-lg hover:bg-slate-200 transition-colors whitespace-nowrap shrink-0"
              >
                {dashboardTarget.label}
              </button>
              <button
                type="button"
                onClick={onSignOut}
                className="px-3.5 py-2 text-xs font-medium text-slate-600 hover:text-slate-900 transition-colors whitespace-nowrap shrink-0"
              >
                Sign Out
              </button>
            </>
          ) : (
            <button
              type="button"
              onClick={() => handleLinkClick('/signin')}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 ${
                currentPath === '/signin'
                  ? 'bg-slate-900 text-white border-slate-900'
                  : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-50 hover:text-slate-900'
              }`}
            >
              <LogIn className="w-3.5 h-3.5" />
              <span>Sign In</span>
            </button>
          )}

          <button
            type="button"
            onClick={() => handleLinkClick('/book')}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium text-white bg-teal-700 rounded-lg hover:bg-teal-800 transition-colors whitespace-nowrap shrink-0"
          >
            <span>Book a Service</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Mobile Menu Trigger */}
        <div className="md:hidden flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => handleLinkClick('/book')}
            className="px-3 py-2 text-xs font-medium text-white bg-teal-700 rounded-lg hover:bg-teal-800 whitespace-nowrap"
          >
            Book Now
          </button>
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-100"
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Dropdown Drawer */}
      {mobileOpen && (
        <div className="md:hidden bg-white border-t border-slate-200 px-4 py-4 space-y-2">
          <button
            type="button"
            onClick={() => handleLinkClick('/')}
            className="w-full text-left px-3 py-2.5 text-sm font-medium text-slate-800 rounded-lg hover:bg-slate-50"
          >
            Home
          </button>
          <button
            type="button"
            onClick={() => handleLinkClick('/', 'services')}
            className="w-full text-left px-3 py-2.5 text-sm font-medium text-slate-800 rounded-lg hover:bg-slate-50"
          >
            Services
          </button>
          <button
            type="button"
            onClick={() => handleLinkClick('/', 'how-it-works')}
            className="w-full text-left px-3 py-2.5 text-sm font-medium text-slate-800 rounded-lg hover:bg-slate-50"
          >
            How It Works
          </button>
          <button
            type="button"
            onClick={() => handleLinkClick('/', 'about-us')}
            className="w-full text-left px-3 py-2.5 text-sm font-medium text-slate-800 rounded-lg hover:bg-slate-50"
          >
            About Us
          </button>

          <div className="pt-3 border-t border-slate-100 flex flex-col gap-2">
            {session && dashboardTarget ? (
              <>
                <button
                  type="button"
                  onClick={() => handleLinkClick(dashboardTarget.path)}
                  className="w-full min-h-[44px] px-4 py-2 text-sm font-medium text-white bg-slate-900 rounded-lg"
                >
                  Open {dashboardTarget.label}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMobileOpen(false);
                    onSignOut();
                  }}
                  className="w-full min-h-[44px] px-4 py-2 text-sm font-medium text-slate-700 bg-slate-100 rounded-lg"
                >
                  Sign Out
                </button>
              </>
            ) : (
              <button
                type="button"
                onClick={() => handleLinkClick('/signin')}
                className="w-full min-h-[44px] px-4 py-2 text-sm font-medium text-slate-900 border border-slate-300 rounded-lg hover:bg-slate-50"
              >
                Sign In
              </button>
            )}
          </div>
        </div>
      )}
    </header>
  );
};
