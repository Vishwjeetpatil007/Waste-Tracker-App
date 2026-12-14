import { useCallback, useEffect, useState } from 'react';
import { AdminDashboard } from './components/AdminDashboard';
import { AuthMode, AuthView } from './components/AuthView';
import { ComplaintDetailView } from './components/ComplaintDetailView';
import { HomeView } from './components/HomeView';
import { AppRoute, Navbar } from './components/Navbar';
import { ReportWasteForm } from './components/ReportWasteForm';
import { ResidentDashboard } from './components/ResidentDashboard';
import { signOutUser, subscribeAuth } from './services/authService';
import { subscribeComplaintsForUser } from './services/complaintService';
import { Complaint, UserProfile } from './services/types';

export default function App() {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [route, setRoute] = useState<AppRoute>('home');
  const [selectedComplaintId, setSelectedComplaintId] = useState<string | null>(null);
  const [complaints, setComplaints] = useState<Complaint[]>([]);

  useEffect(() => {
    const unsubAuth = subscribeAuth((nextUser) => {
      setUser(nextUser);
      if (nextUser) {
        setRoute((prev) => {
          if (
            prev === 'home' ||
            prev === 'auth-resident-login' ||
            prev === 'auth-resident-signup' ||
            prev === 'auth-admin-login'
          ) {
            return nextUser.role === 'admin' ? 'admin-dashboard' : 'resident-dashboard';
          }
          return prev;
        });
      }
    });
    return () => {
      unsubAuth();
    };
  }, []);

  useEffect(() => {
    if (!user) {
      setComplaints([]);
      return;
    }

    const unsubComplaints = subscribeComplaintsForUser(
      user,
      (nextComplaints) => {
        setComplaints(nextComplaints);
      },
      () => {
        setComplaints([]);
      }
    );

    return () => {
      unsubComplaints();
    };
  }, [user]);

  const navigate = useCallback(
    (target: AppRoute) => {
      window.scrollTo({ top: 0, behavior: 'instant' });

      // Enforce role-based access at navigation boundaries
      if (target === 'admin-dashboard') {
        if (!user || user.role !== 'admin') {
          setRoute('auth-admin-login');
          return;
        }
      }

      if (target === 'resident-dashboard' || target === 'report-waste') {
        if (!user) {
          setRoute('auth-resident-login');
          return;
        }
        if (user.role !== 'resident') {
          setRoute('admin-dashboard');
          return;
        }
      }

      if (target !== 'complaint-detail') {
        setSelectedComplaintId(null);
      }

      setRoute(target);
    },
    [user]
  );

  const handleAuthenticated = (authenticatedUser: UserProfile) => {
    setUser(authenticatedUser);
    if (authenticatedUser.role === 'admin') {
      setRoute('admin-dashboard');
    } else {
      setRoute('resident-dashboard');
    }
    window.scrollTo({ top: 0, behavior: 'instant' });
  };

  const handleSignOut = async () => {
    await signOutUser();
    setUser(null);
    setComplaints([]);
    setSelectedComplaintId(null);
    setRoute('home');
    window.scrollTo({ top: 0, behavior: 'instant' });
  };

  const handleOpenComplaint = (complaintId: string) => {
    setSelectedComplaintId(complaintId);
    setRoute('complaint-detail');
    window.scrollTo({ top: 0, behavior: 'instant' });
  };

  const handleAuthModeChange = (mode: AuthMode) => {
    if (mode === 'resident-login') setRoute('auth-resident-login');
    else if (mode === 'resident-signup') setRoute('auth-resident-signup');
    else setRoute('auth-admin-login');
  };

  const authMode: AuthMode =
    route === 'auth-resident-signup'
      ? 'resident-signup'
      : route === 'auth-admin-login'
        ? 'admin-login'
        : 'resident-login';

  const activeComplaint: Complaint | null =
    route === 'complaint-detail' && selectedComplaintId && user
      ? complaints.find((c) => c.id === selectedComplaintId) ?? null
      : null;

  return (
    <div className="min-h-screen flex flex-col bg-white text-slate-900 overflow-x-hidden">
      <Navbar
        currentRoute={route}
        user={user}
        onNavigate={navigate}
        onSignOut={handleSignOut}
      />

      <main className="flex-1 pb-20 md:pb-12">
        {route === 'home' && <HomeView user={user} onNavigate={navigate} />}

        {(route === 'auth-resident-login' ||
          route === 'auth-resident-signup' ||
          route === 'auth-admin-login') && (
          <AuthView
            mode={authMode}
            onChangeMode={handleAuthModeChange}
            onAuthenticated={handleAuthenticated}
          />
        )}

        {route === 'resident-dashboard' && user?.role === 'resident' && (
          <ResidentDashboard
            resident={user}
            complaints={complaints}
            onReportWaste={() => navigate('report-waste')}
            onSelectComplaint={handleOpenComplaint}
          />
        )}

        {route === 'report-waste' && user?.role === 'resident' && (
          <ReportWasteForm
            resident={user}
            onBack={() => navigate('resident-dashboard')}
            onViewComplaint={handleOpenComplaint}
            onGoToMyComplaints={() => navigate('resident-dashboard')}
          />
        )}

        {route === 'admin-dashboard' && user?.role === 'admin' && (
          <AdminDashboard
            admin={user}
            complaints={complaints}
            onSelectComplaint={handleOpenComplaint}
          />
        )}

        {route === 'complaint-detail' && user && activeComplaint && (
          <ComplaintDetailView
            complaint={activeComplaint}
            viewer={user}
            onBack={() =>
              navigate(user.role === 'admin' ? 'admin-dashboard' : 'resident-dashboard')
            }
            onComplaintUpdated={() => {
              // Firestore onSnapshot updates complaints automatically
            }}
          />
        )}

        {route === 'complaint-detail' && (!user || !activeComplaint) && (
          <div className="max-w-lg mx-auto px-4 py-16 text-center">
            <h1 className="font-display text-2xl font-bold text-slate-900">
              Complaint Not Available
            </h1>
            <p className="mt-2 text-sm text-slate-600">
              This complaint could not be found or you do not have permission to view it.
            </p>
            <button
              type="button"
              onClick={() =>
                navigate(
                  !user
                    ? 'home'
                    : user.role === 'admin'
                      ? 'admin-dashboard'
                      : 'resident-dashboard'
                )
              }
              className="mt-6 min-h-[44px] px-5 py-2.5 bg-forest-900 hover:bg-forest-800 text-white text-sm font-semibold rounded-lg transition-colors cursor-pointer"
            >
              Return to Dashboard
            </button>
          </div>
        )}

      </main>

      <footer className="border-t border-slate-200 bg-white mb-14 md:mb-0">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
          <p>© {new Date().getFullYear()} WasteTrackApp · Civic Waste Reporting Platform</p>
          <div className="flex items-center gap-5">
            <button
              type="button"
              onClick={() => navigate('home')}
              className="hover:text-slate-900 transition-colors cursor-pointer"
            >
              Home
            </button>
            {!user && (
              <button
                type="button"
                onClick={() => navigate('auth-admin-login')}
                className="hover:text-slate-900 transition-colors cursor-pointer"
              >
                Admin Login
              </button>
            )}
          </div>
        </div>
      </footer>
    </div>
  );
}
