import { ArrowRight, Camera, CheckCircle2, Clock, MapPin, ShieldCheck, Wrench } from 'lucide-react';
import { UserProfile } from '../services/types';
import { AppRoute } from './Navbar';

interface HomeViewProps {
  user: UserProfile | null;
  onNavigate: (route: AppRoute) => void;
}

export function HomeView({ user, onNavigate }: HomeViewProps) {
  const handlePrimaryCta = () => {
    if (!user) {
      onNavigate('auth-resident-signup');
    } else if (user.role === 'admin') {
      onNavigate('admin-dashboard');
    } else {
      onNavigate('report-waste');
    }
  };

  const primaryCtaLabel = !user
    ? 'Report Uncollected Waste'
    : user.role === 'admin'
      ? 'Open Admin Dashboard'
      : 'Report Waste Now';

  return (
    <div className="bg-white">
      {/* Hero Section */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 pt-12 pb-16 lg:pt-20 lg:pb-24">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-14 items-stretch">
          {/* Left Column: Focal Copy & Primary Action */}
          <div className="lg:col-span-7 flex flex-col justify-center">
            <p className="text-sm font-medium text-forest-800 mb-4">
              Civic Waste Reporting &amp; Resolution Platform
            </p>
            <h1 className="font-display text-4xl sm:text-5xl font-bold tracking-tight text-slate-900 leading-[1.1] max-w-2xl">
              Report uncollected waste and track every cleanup to resolution.
            </h1>
            <p className="mt-6 text-base sm:text-lg text-slate-600 leading-relaxed max-w-xl">
              Submit a photo and street address from your phone in under a minute. Receive a unique
              complaint ID and follow dated updates as municipal crews dispatch and clear the site.
            </p>

            <div className="mt-8 flex flex-col sm:flex-row sm:flex-wrap sm:items-center gap-3 sm:gap-4">
              <button
                type="button"
                onClick={handlePrimaryCta}
                className="w-full sm:w-auto min-h-[48px] px-6 py-3 bg-forest-900 hover:bg-forest-800 text-white text-sm font-semibold rounded-lg transition-colors inline-flex items-center justify-center gap-2 whitespace-nowrap shrink-0 cursor-pointer"
              >
                <span>{primaryCtaLabel}</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>

              {!user && (
                <button
                  type="button"
                  onClick={() => onNavigate('auth-resident-login')}
                  className="w-full sm:w-auto min-h-[48px] px-5 py-3 bg-white hover:bg-slate-50 text-slate-800 border border-slate-300 text-sm font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Resident Sign In
                </button>
              )}

              {user?.role === 'resident' && (
                <button
                  type="button"
                  onClick={() => onNavigate('resident-dashboard')}
                  className="w-full sm:w-auto min-h-[48px] px-5 py-3 bg-white hover:bg-slate-50 text-slate-800 border border-slate-300 text-sm font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  View My Complaints
                </button>
              )}
            </div>

            {!user && (
              <div className="mt-6 flex flex-wrap items-center gap-x-3 gap-y-2 text-sm text-slate-500">
                <span>Municipal staff?</span>
                <button
                  type="button"
                  onClick={() => onNavigate('auth-admin-login')}
                  className="font-medium text-forest-900 hover:text-forest-700 underline underline-offset-4 cursor-pointer"
                >
                  Sign in to Admin Dashboard
                </button>
              </div>
            )}
          </div>

          {/* Right Column: Live Lifecycle Specification Card */}
          <div className="lg:col-span-5 flex flex-col">
            <div className="lg:h-full bg-slate-50 border border-slate-200 rounded-xl p-6 sm:p-8 flex flex-col justify-between">
              <div>
                <div className="flex items-baseline justify-between gap-4 pb-5 border-b border-slate-200">
                  <div>
                    <p className="text-xs font-medium text-slate-500">Complaint Lifecycle</p>
                    <h2 className="mt-1 font-display text-lg font-semibold text-slate-900">
                      Transparent Status Timeline
                    </h2>
                  </div>
                  <span className="font-mono text-xs text-slate-500 tabular-nums">
                    WTA-2026-4821
                  </span>
                </div>

                <ol className="mt-6 space-y-6">
                  <li className="flex items-start gap-3.5">
                    <div className="mt-0.5 text-amber-600 shrink-0">
                      <Clock className="w-5 h-5" aria-hidden="true" />
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 text-sm">
                        <span className="font-semibold text-amber-800">Submitted</span>
                        <span className="text-slate-400" aria-hidden="true">·</span>
                        <span className="text-xs font-mono text-slate-500 tabular-nums">Step 1</span>
                      </div>
                      <p className="mt-1 text-sm text-slate-600 leading-relaxed">
                        Resident uploads a photo, enters the street address or landmark, and receives
                        a unique tracking ID immediately.
                      </p>
                    </div>
                  </li>

                  <li className="flex items-start gap-3.5">
                    <div className="mt-0.5 text-blue-600 shrink-0">
                      <Wrench className="w-5 h-5" aria-hidden="true" />
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 text-sm">
                        <span className="font-semibold text-blue-800">In Progress</span>
                        <span className="text-slate-400" aria-hidden="true">·</span>
                        <span className="text-xs font-mono text-slate-500 tabular-nums">Step 2</span>
                      </div>
                      <p className="mt-1 text-sm text-slate-600 leading-relaxed">
                        Sanitation admin reviews the photo and location, dispatches a crew, and logs
                        an update note on the timeline.
                      </p>
                    </div>
                  </li>

                  <li className="flex items-start gap-3.5">
                    <div className="mt-0.5 text-emerald-600 shrink-0">
                      <CheckCircle2 className="w-5 h-5" aria-hidden="true" />
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 text-sm">
                        <span className="font-semibold text-emerald-800">Resolved</span>
                        <span className="text-slate-400" aria-hidden="true">·</span>
                        <span className="text-xs font-mono text-slate-500 tabular-nums">Step 3</span>
                      </div>
                      <p className="mt-1 text-sm text-slate-600 leading-relaxed">
                        Cleanup is verified complete. The resident sees the Resolved status and
                        final admin note on their dashboard.
                      </p>
                    </div>
                  </li>
                </ol>
              </div>

              <div className="mt-6 pt-5 border-t border-slate-200 flex items-center justify-between text-xs text-slate-500">
                <span>Works on mobile &amp; desktop</span>
                <span>No map API required</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* How It Works Section */}
      <section className="border-t border-slate-200 bg-white">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-16 lg:py-20">
          <div className="max-w-2xl">
            <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
              Built for clear civic accountability
            </h2>
            <p className="mt-3 text-base text-slate-600">
              Every report connects residents directly with municipal sanitation teams through
              verifiable photos, plain-text addresses, and dated status records.
            </p>
          </div>

          <div className="mt-12 grid grid-cols-1 md:grid-cols-3 gap-10">
            <div className="pt-6 border-t border-slate-200">
              <div className="w-10 h-10 rounded-lg bg-forest-50 text-forest-900 flex items-center justify-center mb-4">
                <Camera className="w-5 h-5" aria-hidden="true" />
              </div>
              <h3 className="font-display text-lg font-semibold text-slate-900">
                01. Photo Evidence &amp; Address
              </h3>
              <p className="mt-2 text-sm text-slate-600 leading-relaxed">
                Attach a JPG, PNG, or WebP photo up to 5 MB with instant preview. Type any street
                address or landmark manually, with optional one-tap GPS capture.
              </p>
            </div>

            <div className="pt-6 border-t border-slate-200">
              <div className="w-10 h-10 rounded-lg bg-forest-50 text-forest-900 flex items-center justify-center mb-4">
                <MapPin className="w-5 h-5" aria-hidden="true" />
              </div>
              <h3 className="font-display text-lg font-semibold text-slate-900">
                02. Private Resident Tracking
              </h3>
              <p className="mt-2 text-sm text-slate-600 leading-relaxed">
                Residents only see their own submitted complaints, each with its unique ID, photo,
                submission date, and complete resolution timeline.
              </p>
            </div>

            <div className="pt-6 border-t border-slate-200">
              <div className="w-10 h-10 rounded-lg bg-forest-50 text-forest-900 flex items-center justify-center mb-4">
                <ShieldCheck className="w-5 h-5" aria-hidden="true" />
              </div>
              <h3 className="font-display text-lg font-semibold text-slate-900">
                03. Dedicated Admin Dispatch
              </h3>
              <p className="mt-2 text-sm text-slate-600 leading-relaxed">
                Administrators search by complaint ID, filter by status, open GPS pins in Maps when
                available, and record status changes with notes atomically.
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
