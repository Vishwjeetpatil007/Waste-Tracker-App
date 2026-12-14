import { ClipboardList, Home, LogIn, LogOut, PlusCircle, ShieldCheck } from 'lucide-react';
import { UserProfile } from '../services/types';

export type AppRoute =
  | 'home'
  | 'auth-resident-login'
  | 'auth-resident-signup'
  | 'auth-admin-login'
  | 'resident-dashboard'
  | 'report-waste'
  | 'complaint-detail'
  | 'admin-dashboard';

interface NavbarProps {
  currentRoute: AppRoute;
  user: UserProfile | null;
  onNavigate: (route: AppRoute) => void;
  onSignOut: () => void;
}

export function Navbar({ currentRoute, user, onNavigate, onSignOut }: NavbarProps) {
  const navLinkClass = (active: boolean) =>
    `text-sm font-medium transition-colors whitespace-nowrap shrink-0 py-1 border-b-2 ${
      active
        ? 'text-forest-900 border-forest-900'
        : 'text-slate-600 border-transparent hover:text-slate-900 hover:border-slate-300'
    }`;

  const isAuthRoute =
    currentRoute === 'auth-resident-login' || currentRoute === 'auth-resident-signup';

  return (
    <>
      {/* Desktop & Mobile Top Navigation Bar (Strict 3-Zone Contract) */}
      <header className="sticky top-0 z-30 h-14 md:h-16 bg-white/95 backdrop-blur-sm border-b border-slate-200">
        <div className="max-w-6xl mx-auto h-full px-4 sm:px-6 flex items-center justify-between gap-3 sm:gap-8">
          {/* Zone 1: Single-element Brand Wordmark */}
          <button
            type="button"
            onClick={() => onNavigate('home')}
            className="font-display text-lg font-bold tracking-tight text-forest-950 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4"
          >
            WasteTrackApp
          </button>

          {/* Zone 2: Role-aware clean single-line text links */}
          <nav aria-label="Main navigation" className="hidden md:flex items-center gap-6">
            <button
              type="button"
              onClick={() => onNavigate('home')}
              className={`${navLinkClass(currentRoute === 'home')} cursor-pointer`}
            >
              Home
            </button>

            {user?.role === 'resident' && (
              <>
                <button
                  type="button"
                  onClick={() => onNavigate('report-waste')}
                  className={`${navLinkClass(currentRoute === 'report-waste')} cursor-pointer`}
                >
                  Report Waste
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate('resident-dashboard')}
                  className={`${navLinkClass(
                    currentRoute === 'resident-dashboard' || currentRoute === 'complaint-detail'
                  )} cursor-pointer`}
                >
                  My Complaints
                </button>
              </>
            )}

            {user?.role === 'admin' && (
              <button
                type="button"
                onClick={() => onNavigate('admin-dashboard')}
                className={`${navLinkClass(
                  currentRoute === 'admin-dashboard' || currentRoute === 'complaint-detail'
                )} cursor-pointer`}
              >
                Admin Dashboard
              </button>
            )}

            {!user && (
              <>
                <button
                  type="button"
                  onClick={() => onNavigate('auth-resident-login')}
                  className={`${navLinkClass(isAuthRoute)} cursor-pointer`}
                >
                  Resident Login
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate('auth-admin-login')}
                  className={`${navLinkClass(currentRoute === 'auth-admin-login')} cursor-pointer`}
                >
                  Admin Login
                </button>
              </>
            )}
          </nav>

          {/* Zone 3: Single Primary Action */}
          <div className="flex items-center shrink-0">
            {user ? (
              <button
                type="button"
                onClick={onSignOut}
                className="min-h-[40px] px-4 py-2 text-sm font-medium text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 hover:text-slate-900 transition-colors whitespace-nowrap shrink-0 cursor-pointer inline-flex items-center gap-2"
              >
                <LogOut className="w-4 h-4" aria-hidden="true" />
                <span>Sign Out</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={() => onNavigate('auth-resident-signup')}
                className="min-h-[40px] px-4 py-2 text-sm font-semibold text-white bg-forest-900 rounded-lg hover:bg-forest-800 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                Report Waste
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Mobile Bottom Navigation Bar (Thumb Zone, Compact 56px height) */}
      <nav
        aria-label="Mobile navigation"
        className="md:hidden fixed bottom-0 left-0 right-0 z-30 h-14 bg-white/95 backdrop-blur-sm border-t border-slate-200"
      >
        <div className="grid grid-cols-3 h-full max-w-lg mx-auto">
          <button
            type="button"
            onClick={() => onNavigate('home')}
            className={`min-h-[44px] flex flex-col items-center justify-center gap-0.5 text-[11px] font-medium transition-colors ${
              currentRoute === 'home' ? 'text-forest-900' : 'text-slate-500'
            }`}
          >
            <Home className="w-5 h-5" aria-hidden="true" />
            <span className="whitespace-nowrap">Home</span>
          </button>

          {user?.role === 'resident' && (
            <>
              <button
                type="button"
                onClick={() => onNavigate('report-waste')}
                className={`min-h-[44px] flex flex-col items-center justify-center gap-0.5 text-[11px] font-medium transition-colors ${
                  currentRoute === 'report-waste' ? 'text-forest-900' : 'text-slate-500'
                }`}
              >
                <PlusCircle className="w-5 h-5" aria-hidden="true" />
                <span className="whitespace-nowrap">Report</span>
              </button>
              <button
                type="button"
                onClick={() => onNavigate('resident-dashboard')}
                className={`min-h-[44px] flex flex-col items-center justify-center gap-0.5 text-[11px] font-medium transition-colors ${
                  currentRoute === 'resident-dashboard' || currentRoute === 'complaint-detail'
                    ? 'text-forest-900'
                    : 'text-slate-500'
                }`}
              >
                <ClipboardList className="w-5 h-5" aria-hidden="true" />
                <span className="whitespace-nowrap">Complaints</span>
              </button>
            </>
          )}

          {user?.role === 'admin' && (
            <>
              <button
                type="button"
                onClick={() => onNavigate('admin-dashboard')}
                className={`min-h-[44px] flex flex-col items-center justify-center gap-0.5 text-[11px] font-medium transition-colors ${
                  currentRoute === 'admin-dashboard' || currentRoute === 'complaint-detail'
                    ? 'text-forest-900'
                    : 'text-slate-500'
                }`}
              >
                <ShieldCheck className="w-5 h-5" aria-hidden="true" />
                <span className="whitespace-nowrap">Dashboard</span>
              </button>
              <button
                type="button"
                onClick={onSignOut}
                className="min-h-[44px] flex flex-col items-center justify-center gap-0.5 text-[11px] font-medium text-slate-500"
              >
                <LogOut className="w-5 h-5" aria-hidden="true" />
                <span className="whitespace-nowrap">Sign Out</span>
              </button>
            </>
          )}

          {!user && (
            <>
              <button
                type="button"
                onClick={() => onNavigate('auth-resident-login')}
                className={`min-h-[44px] flex flex-col items-center justify-center gap-0.5 text-[11px] font-medium transition-colors ${
                  isAuthRoute ? 'text-forest-900' : 'text-slate-500'
                }`}
              >
                <LogIn className="w-5 h-5" aria-hidden="true" />
                <span className="whitespace-nowrap">Resident</span>
              </button>
              <button
                type="button"
                onClick={() => onNavigate('auth-admin-login')}
                className={`min-h-[44px] flex flex-col items-center justify-center gap-0.5 text-[11px] font-medium transition-colors ${
                  currentRoute === 'auth-admin-login' ? 'text-forest-900' : 'text-slate-500'
                }`}
              >
                <ShieldCheck className="w-5 h-5" aria-hidden="true" />
                <span className="whitespace-nowrap">Admin</span>
              </button>
            </>
          )}
        </div>
      </nav>
    </>
  );
}
