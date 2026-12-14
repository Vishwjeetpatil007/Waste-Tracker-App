import React, { useState } from 'react';
import { AlertCircle, CheckCircle2, Eye, EyeOff, Lock, Mail, ShieldCheck, User } from 'lucide-react';
import {
  DEMO_ADMIN_EMAIL,
  DEMO_ADMIN_PASSWORD,
  sendPasswordReset,
  signInWithEmail,
  signUpResident,
} from '../services/authService';
import { UserProfile } from '../services/types';

export type AuthMode = 'resident-login' | 'resident-signup' | 'admin-login';

interface AuthViewProps {
  mode: AuthMode;
  onChangeMode: (mode: AuthMode) => void;
  onAuthenticated: (user: UserProfile) => void;
}

export function AuthView({
  mode,
  onChangeMode,
  onAuthenticated,
}: AuthViewProps) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isResettingPassword, setIsResettingPassword] = useState(false);
  const [resetMessage, setResetMessage] = useState<string | null>(null);

  const switchMode = (next: AuthMode) => {
    setError(null);
    setResetMessage(null);
    setIsResettingPassword(false);
    onChangeMode(next);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting) return;
    setError(null);
    setResetMessage(null);

    if (isResettingPassword) {
      setSubmitting(true);
      try {
        await sendPasswordReset(email);
        setResetMessage(
          'Password reset email sent! Check your inbox (and spam folder) for a link to reset your password.'
        );
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Could not send password reset email.');
      } finally {
        setSubmitting(false);
      }
      return;
    }

    if (mode === 'resident-signup' && password !== confirmPassword) {
      setError('Passwords do not match. Please re-enter your password.');
      return;
    }

    setSubmitting(true);
    try {
      let user: UserProfile;
      if (mode === 'resident-signup') {
        user = await signUpResident({ name, email, password });
      } else if (mode === 'admin-login') {
        user = await signInWithEmail({ email, password, expectedRole: 'admin' });
      } else {
        user = await signInWithEmail({ email, password, expectedRole: 'resident' });
      }
      onAuthenticated(user);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Authentication failed. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const fillDemoAdmin = () => {
    setEmail(DEMO_ADMIN_EMAIL);
    setPassword(DEMO_ADMIN_PASSWORD);
    setError(null);
  };

  return (
    <div className="max-w-lg mx-auto px-4 sm:px-6 py-10 sm:py-16">
      <div className="mb-6">
        <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
          {mode === 'resident-signup'
            ? 'Create a Resident Account'
            : mode === 'admin-login'
              ? 'Administrator Sign In'
              : 'Resident Sign In'}
        </h1>
        <p className="mt-2 text-sm text-slate-600">
          {mode === 'resident-signup'
            ? 'Public sign-up creates a resident account for reporting and tracking waste complaints.'
            : mode === 'admin-login'
              ? 'Sign in with authorized municipal administrator credentials to review and update complaints.'
              : 'Log in to submit new waste reports and check status updates on your complaints.'}
        </p>
      </div>

      {/* Mode Switcher */}
      <div
        role="tablist"
        aria-label="Account access mode"
        className="grid grid-cols-3 gap-1 p-1 bg-slate-100 rounded-lg mb-6"
      >
        <button
          type="button"
          role="tab"
          aria-selected={mode === 'resident-login'}
          onClick={() => switchMode('resident-login')}
          className={`min-h-[40px] px-2 text-xs sm:text-sm font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
            mode === 'resident-login'
              ? 'bg-white text-slate-900 shadow-xs'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          Resident Login
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={mode === 'resident-signup'}
          onClick={() => switchMode('resident-signup')}
          className={`min-h-[40px] px-2 text-xs sm:text-sm font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
            mode === 'resident-signup'
              ? 'bg-white text-slate-900 shadow-xs'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          Sign Up
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={mode === 'admin-login'}
          onClick={() => switchMode('admin-login')}
          className={`min-h-[40px] px-2 text-xs sm:text-sm font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
            mode === 'admin-login'
              ? 'bg-white text-slate-900 shadow-xs'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          Admin Login
        </button>
      </div>

      <div className="bg-white border border-slate-200 rounded-xl p-6 sm:p-8">
        {error && (
          <div
            role="alert"
            className="mb-5 p-3.5 rounded-lg bg-red-50 border border-red-200 flex items-start gap-2.5 text-sm text-red-800"
          >
            <AlertCircle className="w-4 h-4 mt-0.5 text-red-600 shrink-0" aria-hidden="true" />
            <span>{error}</span>
          </div>
        )}

        {resetMessage && (
          <div
            role="status"
            className="mb-5 p-3.5 rounded-lg bg-emerald-50 border border-emerald-200 flex items-start gap-2.5 text-sm text-emerald-800"
          >
            <CheckCircle2 className="w-4 h-4 mt-0.5 text-emerald-600 shrink-0" aria-hidden="true" />
            <span>{resetMessage}</span>
          </div>
        )}

        {isResettingPassword && (
          <div className="mb-4">
            <h2 className="text-base font-semibold text-slate-900">Reset Your Password</h2>
            <p className="mt-1 text-xs text-slate-600">
              Enter your registered email address and we&apos;ll send you a password reset link.
            </p>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4" noValidate>
          {!isResettingPassword && mode === 'resident-signup' && (
            <div>
              <label htmlFor="auth-name" className="block text-sm font-medium text-slate-800 mb-1.5">
                Full Name <span className="text-red-600">*</span>
              </label>
              <div className="relative">
                <User
                  className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                  aria-hidden="true"
                />
                <input
                  id="auth-name"
                  type="text"
                  required
                  autoComplete="name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g., Priya Sharma"
                  className="w-full min-h-[44px] pl-10 pr-3.5 py-2.5 text-sm text-slate-900 bg-white border border-slate-300 rounded-lg focus:border-forest-800 focus:ring-2 focus:ring-forest-800/20 outline-none"
                />
              </div>
            </div>
          )}

          <div>
            <label htmlFor="auth-email" className="block text-sm font-medium text-slate-800 mb-1.5">
              Email Address <span className="text-red-600">*</span>
            </label>
            <div className="relative">
              <Mail
                className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              />
              <input
                id="auth-email"
                type="email"
                required
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder={mode === 'admin-login' ? 'admin@wastetrack.app' : 'resident@example.com'}
                className="w-full min-h-[44px] pl-10 pr-3.5 py-2.5 text-sm text-slate-900 bg-white border border-slate-300 rounded-lg focus:border-forest-800 focus:ring-2 focus:ring-forest-800/20 outline-none"
              />
            </div>
          </div>

          {!isResettingPassword && (
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label
                  htmlFor="auth-password"
                  className="block text-sm font-medium text-slate-800"
                >
                  Password <span className="text-red-600">*</span>
                </label>
                {(mode === 'resident-login' || mode === 'admin-login') && (
                  <button
                    type="button"
                    onClick={() => {
                      setError(null);
                      setResetMessage(null);
                      setIsResettingPassword(true);
                    }}
                    className="text-xs font-medium text-forest-800 hover:text-forest-900 underline underline-offset-4 cursor-pointer"
                  >
                    Forgot password?
                  </button>
                )}
              </div>
              <div className="relative">
                <Lock
                  className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                  aria-hidden="true"
                />
                <input
                  id="auth-password"
                  type={showPassword ? 'text' : 'password'}
                  required
                  minLength={6}
                  autoComplete={mode === 'resident-signup' ? 'new-password' : 'current-password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="At least 6 characters"
                  className="w-full min-h-[44px] pl-10 pr-11 py-2.5 text-sm text-slate-900 bg-white border border-slate-300 rounded-lg focus:border-forest-800 focus:ring-2 focus:ring-forest-800/20 outline-none"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute right-1 top-1/2 -translate-y-1/2 min-w-[40px] min-h-[40px] flex items-center justify-center text-slate-500 hover:text-slate-800 cursor-pointer"
                >
                  {showPassword ? (
                    <EyeOff className="w-4 h-4" aria-hidden="true" />
                  ) : (
                    <Eye className="w-4 h-4" aria-hidden="true" />
                  )}
                </button>
              </div>
            </div>
          )}

          {!isResettingPassword && mode === 'resident-signup' && (
            <div>
              <label
                htmlFor="auth-confirm-password"
                className="block text-sm font-medium text-slate-800 mb-1.5"
              >
                Confirm Password <span className="text-red-600">*</span>
              </label>
              <div className="relative">
                <Lock
                  className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                  aria-hidden="true"
                />
                <input
                  id="auth-confirm-password"
                  type={showPassword ? 'text' : 'password'}
                  required
                  minLength={6}
                  autoComplete="new-password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Re-enter your password"
                  className="w-full min-h-[44px] pl-10 pr-3.5 py-2.5 text-sm text-slate-900 bg-white border border-slate-300 rounded-lg focus:border-forest-800 focus:ring-2 focus:ring-forest-800/20 outline-none"
                />
              </div>
            </div>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="w-full min-h-[46px] mt-2 px-5 py-2.5 bg-forest-900 hover:bg-forest-800 disabled:bg-slate-400 text-white text-sm font-semibold rounded-lg transition-colors cursor-pointer disabled:cursor-not-allowed"
          >
            {submitting
              ? 'Please wait...'
              : isResettingPassword
                ? 'Send Password Reset Link'
                : mode === 'resident-signup'
                  ? 'Create Resident Account'
                  : mode === 'admin-login'
                    ? 'Sign In as Administrator'
                    : 'Sign In as Resident'}
          </button>

          {isResettingPassword && (
            <button
              type="button"
              onClick={() => {
                setError(null);
                setResetMessage(null);
                setIsResettingPassword(false);
              }}
              className="w-full text-center text-xs font-medium text-slate-600 hover:text-slate-900 py-1 cursor-pointer"
            >
              Back to Sign In
            </button>
          )}
        </form>

        {mode === 'admin-login' && (
          <div className="mt-6 pt-5 border-t border-slate-200 space-y-2.5">
            <div className="flex items-start gap-2 text-xs text-slate-600 leading-relaxed">
              <ShieldCheck className="w-4 h-4 text-forest-800 mt-0.5 shrink-0" aria-hidden="true" />
              <div>
                <p className="font-medium text-slate-800">
                  Local Preview Admin Credentials
                </p>
                <p className="mt-1">
                  Email:{' '}
                  <span className="font-mono text-slate-900">{DEMO_ADMIN_EMAIL}</span>
                  {' · '}Password:{' '}
                  <span className="font-mono text-slate-900">{DEMO_ADMIN_PASSWORD}</span>
                </p>
              </div>
            </div>
            <div className="pt-1">
              <button
                type="button"
                onClick={fillDemoAdmin}
                className="text-xs font-semibold text-forest-900 hover:text-forest-700 underline underline-offset-4 cursor-pointer"
              >
                Fill preview admin credentials
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
