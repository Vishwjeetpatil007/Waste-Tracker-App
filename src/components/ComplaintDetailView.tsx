import React, { useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  Calendar,
  CheckCircle2,
  ExternalLink,
  Loader2,
  MapPin,
  User,
} from 'lucide-react';
import { updateComplaintStatus } from '../services/complaintService';
import {
  Complaint,
  ComplaintStatus,
  UserProfile,
  VALID_STATUS_TRANSITIONS,
} from '../services/types';
import { buildGoogleMapsUrl, formatDateTime } from '../utils/formatters';
import { ComplaintPhoto } from './ComplaintPhoto';
import { StatusLabel } from './StatusLabel';

interface ComplaintDetailViewProps {
  complaint: Complaint;
  viewer: UserProfile;
  onBack: () => void;
  onComplaintUpdated: (updated: Complaint) => void;
}

export function ComplaintDetailView({
  complaint,
  viewer,
  onBack,
  onComplaintUpdated,
}: ComplaintDetailViewProps) {
  const isAdmin = viewer.role === 'admin';
  const availableNextStatuses = VALID_STATUS_TRANSITIONS[complaint.status];

  const [selectedStatus, setSelectedStatus] = useState<ComplaintStatus | ''>(
    availableNextStatuses[0] ?? ''
  );
  const [adminNote, setAdminNote] = useState('');
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [saveSuccess, setSaveSuccess] = useState<string | null>(null);

  const saveLockRef = useRef(false);

  useEffect(() => {
    const nextOptions = VALID_STATUS_TRANSITIONS[complaint.status];
    setSelectedStatus(nextOptions[0] ?? '');
  }, [complaint.id, complaint.status]);

  const handleStatusUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isAdmin || !selectedStatus || saveLockRef.current || saving) return;

    setSaveError(null);
    setSaveSuccess(null);
    saveLockRef.current = true;
    setSaving(true);

    try {
      const updated = await updateComplaintStatus(viewer, complaint.id, selectedStatus, adminNote);
      onComplaintUpdated(updated);
      setAdminNote('');
      setSaveSuccess(`Status updated to "${updated.status}" and recorded in the timeline.`);
    } catch (err) {
      setSaveError(
        err instanceof Error ? err.message : 'Failed to update complaint status. Please retry.'
      );
    } finally {
      setSaving(false);
      saveLockRef.current = false;
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 sm:py-12">
      <button
        type="button"
        onClick={onBack}
        className="min-h-[40px] mb-5 inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-slate-900 transition-colors cursor-pointer"
      >
        <ArrowLeft className="w-4 h-4" aria-hidden="true" />
        <span>{isAdmin ? 'Back to Admin Dashboard' : 'Back to My Complaints'}</span>
      </button>

      {/* Top Header Summary */}
      <div className="pb-6 border-b border-slate-200 flex flex-col md:flex-row md:items-start md:justify-between gap-4">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-500">
            <span className="font-mono font-semibold text-forest-950 text-sm tabular-nums">
              {complaint.id}
            </span>
            <span aria-hidden="true">·</span>
            <span className="inline-flex items-center gap-1 tabular-nums">
              <Calendar className="w-3.5 h-3.5" aria-hidden="true" />
              Submitted {formatDateTime(complaint.createdAt)}
            </span>
          </div>
          <h1 className="mt-2 font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 break-words">
            {complaint.title}
          </h1>
        </div>

        <div className="pt-1 shrink-0">
          <StatusLabel status={complaint.status} size="md" />
        </div>
      </div>

      {/* Main Content 2-Column Grid */}
      <div className="mt-8 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10">
        {/* Left Column: Photo, Location & Description */}
        <div className="lg:col-span-7 space-y-6">
          <div className="border border-slate-200 rounded-xl overflow-hidden bg-slate-50">
            <ComplaintPhoto
              storageKey={complaint.photoStorageKey}
              photoUrl={complaint.photoUrl}
              alt={complaint.title}
              className="w-full max-h-[460px] object-cover"
            />
          </div>

          <div className="space-y-5 pt-2">
            <div>
              <h2 className="text-xs font-semibold text-slate-500">Location &amp; Address</h2>
              <p className="mt-1.5 text-base font-medium text-slate-900 flex items-start gap-2">
                <MapPin className="w-4 h-4 text-forest-800 mt-1 shrink-0" aria-hidden="true" />
                <span className="break-words min-w-0">{complaint.address}</span>
              </p>

              {complaint.gps && (
                <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm">
                  <span className="font-mono text-xs text-slate-600 tabular-nums">
                    GPS: {complaint.gps.latitude.toFixed(6)}, {complaint.gps.longitude.toFixed(6)}
                  </span>
                  <a
                    href={buildGoogleMapsUrl(complaint.gps.latitude, complaint.gps.longitude)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="min-h-[36px] px-3 py-1.5 bg-forest-50 hover:bg-forest-100 text-forest-900 border border-forest-200 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5 transition-colors whitespace-nowrap"
                  >
                    <span>Open in Maps</span>
                    <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                  </a>
                </div>
              )}
            </div>

            <div className="pt-5 border-t border-slate-200">
              <h2 className="text-xs font-semibold text-slate-500">Resident Description</h2>
              <p className="mt-1.5 text-sm sm:text-base text-slate-700 leading-relaxed whitespace-pre-wrap">
                {complaint.description || 'No additional description was provided.'}
              </p>
            </div>

            {isAdmin && (
              <div className="pt-5 border-t border-slate-200">
                <h2 className="text-xs font-semibold text-slate-500">Reported By</h2>
                <p className="mt-1.5 text-sm text-slate-800 flex flex-wrap items-center gap-x-2 gap-y-1">
                  <User className="w-4 h-4 text-slate-400 shrink-0" aria-hidden="true" />
                  <span className="font-medium">{complaint.residentName}</span>
                  <span className="text-slate-400" aria-hidden="true">·</span>
                  <span className="text-slate-600 break-all">{complaint.residentEmail}</span>
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Right Column: Admin Update Controls (Admin Only) + Status Timeline */}
        <div className="lg:col-span-5 space-y-8">
          {isAdmin && (
            <section
              aria-labelledby="admin-update-heading"
              className="border border-slate-200 rounded-xl p-5 sm:p-6 bg-slate-50/70"
            >
              <h2
                id="admin-update-heading"
                className="font-display text-lg font-semibold text-slate-900"
              >
                Update Complaint Status
              </h2>
              <p className="mt-1 text-xs text-slate-600">
                Status changes and notes are saved together in the complaint timeline.
              </p>

              {saveSuccess && (
                <div
                  role="status"
                  className="mt-4 p-3 rounded-lg bg-emerald-50 border border-emerald-200 flex items-start gap-2 text-xs text-emerald-900"
                >
                  <CheckCircle2
                    className="w-4 h-4 text-emerald-600 mt-0.5 shrink-0"
                    aria-hidden="true"
                  />
                  <span>{saveSuccess}</span>
                </div>
              )}

              {saveError && (
                <div
                  role="alert"
                  className="mt-4 p-3 rounded-lg bg-red-50 border border-red-200 flex items-start gap-2 text-xs text-red-800"
                >
                  <AlertCircle className="w-4 h-4 text-red-600 mt-0.5 shrink-0" aria-hidden="true" />
                  <span>{saveError}</span>
                </div>
              )}

              {availableNextStatuses.length === 0 ? (
                <div className="mt-4 p-4 rounded-lg bg-white border border-slate-200 text-sm text-slate-700 flex items-center gap-2.5">
                  <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" aria-hidden="true" />
                  <span>This complaint is already marked as Resolved.</span>
                </div>
              ) : (
                <form onSubmit={handleStatusUpdate} className="mt-5 space-y-4">
                  <div>
                    <p
                      id="next-status-label"
                      className="block text-xs font-semibold text-slate-700 mb-2"
                    >
                      Move Status To
                    </p>
                    <div
                      className="grid grid-cols-1 sm:grid-cols-2 gap-2"
                      role="radiogroup"
                      aria-labelledby="next-status-label"
                    >
                      {availableNextStatuses.map((statusOption) => {
                        const active = selectedStatus === statusOption;
                        return (
                          <button
                            key={statusOption}
                            type="button"
                            role="radio"
                            aria-checked={active}
                            disabled={saving}
                            onClick={() => setSelectedStatus(statusOption)}
                            className={`min-h-[44px] px-3.5 py-2 rounded-lg border text-sm font-medium transition-colors flex items-center justify-center cursor-pointer ${
                              active
                                ? 'bg-white border-forest-900 ring-2 ring-forest-900/15 text-slate-900'
                                : 'bg-white border-slate-200 text-slate-600 hover:border-slate-300'
                            }`}
                          >
                            <StatusLabel status={statusOption} size="sm" />
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div>
                    <div className="flex items-baseline justify-between mb-1.5">
                      <label htmlFor="admin-note" className="text-xs font-semibold text-slate-700">
                        Admin Note <span className="font-normal text-slate-500">(Optional)</span>
                      </label>
                      <span className="text-[11px] font-mono text-slate-400 tabular-nums">
                        {adminNote.length}/600
                      </span>
                    </div>
                    <textarea
                      id="admin-note"
                      rows={3}
                      maxLength={600}
                      disabled={saving}
                      value={adminNote}
                      onChange={(e) => setAdminNote(e.target.value)}
                      placeholder="e.g., Sanitation truck #12 dispatched to clear the corner."
                      className="w-full px-3 py-2.5 text-sm text-slate-900 bg-white border border-slate-300 rounded-lg focus:border-forest-800 focus:ring-2 focus:ring-forest-800/20 outline-none resize-y"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={saving || !selectedStatus}
                    className="w-full min-h-[46px] px-4 py-2.5 bg-forest-900 hover:bg-forest-800 disabled:bg-slate-400 text-white text-sm font-semibold rounded-lg transition-colors cursor-pointer disabled:cursor-not-allowed inline-flex items-center justify-center gap-2"
                  >
                    {saving ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                        <span>Saving Update...</span>
                      </>
                    ) : (
                      <span>Save Status as {selectedStatus}</span>
                    )}
                  </button>
                </form>
              )}
            </section>
          )}

          {/* Status & Notes Timeline */}
          <section aria-labelledby="timeline-heading">
            <h2
              id="timeline-heading"
              className="font-display text-lg font-semibold text-slate-900 mb-5"
            >
              Status Timeline
            </h2>

            <ol className="relative border-l border-slate-200 ml-2.5 space-y-6">
              {complaint.timeline.map((entry) => {
                const nodeColor =
                  entry.status === 'Resolved'
                    ? 'bg-emerald-600'
                    : entry.status === 'In Progress'
                      ? 'bg-blue-600'
                      : 'bg-amber-500';

                return (
                  <li key={entry.id} className="pl-6 relative">
                    <span
                      className={`w-3 h-3 rounded-full ${nodeColor} ring-4 ring-white absolute -left-[6.5px] top-1.5`}
                      aria-hidden="true"
                    />

                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <StatusLabel status={entry.status} size="sm" />
                      <time
                        dateTime={entry.createdAt}
                        className="text-xs font-mono text-slate-500 tabular-nums"
                      >
                        {formatDateTime(entry.createdAt)}
                      </time>
                    </div>

                    <p className="mt-2 text-sm text-slate-700 leading-relaxed">{entry.note}</p>

                    <p className="mt-1.5 text-xs text-slate-500">
                      {entry.updatedByRole === 'admin' ? 'Admin' : 'Resident'} ·{' '}
                      {entry.updatedByName}
                    </p>
                  </li>
                );
              })}
            </ol>
          </section>
        </div>
      </div>
    </div>
  );
}
