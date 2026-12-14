import { ChevronRight, MapPin, PlusCircle } from 'lucide-react';
import { computeComplaintCounts } from '../services/complaintService';
import { Complaint, UserProfile } from '../services/types';
import { formatShortDate } from '../utils/formatters';
import { ComplaintPhoto } from './ComplaintPhoto';
import { StatusLabel } from './StatusLabel';

interface ResidentDashboardProps {
  resident: UserProfile;
  complaints: Complaint[];
  onReportWaste: () => void;
  onSelectComplaint: (complaintId: string) => void;
}

export function ResidentDashboard({
  resident,
  complaints,
  onReportWaste,
  onSelectComplaint,
}: ResidentDashboardProps) {
  const counts = computeComplaintCounts(complaints);

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 sm:py-12">
      {/* Header Row */}
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4 pb-8 border-b border-slate-200">
        <div>
          <p className="text-sm font-medium text-forest-800">Resident Dashboard</p>
          <h1 className="mt-1 font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
            Welcome, {resident.name}
          </h1>
          <p className="mt-1.5 text-sm text-slate-600">
            Submit uncollected waste reports and monitor updates on your submitted complaints.
          </p>
        </div>

        <button
          type="button"
          onClick={onReportWaste}
          className="min-h-[48px] px-5 py-3 bg-forest-900 hover:bg-forest-800 text-white text-sm font-semibold rounded-lg transition-colors inline-flex items-center justify-center gap-2 whitespace-nowrap shrink-0 cursor-pointer"
        >
          <PlusCircle className="w-4 h-4" aria-hidden="true" />
          <span>Report Waste</span>
        </button>
      </div>

      {/* Resident Complaint Summary Counts */}
      <div className="grid grid-cols-2 lg:grid-cols-4 border-b border-slate-200">
        <div className="py-5 pr-4 border-b lg:border-b-0 border-r border-slate-200">
          <p className="text-xs font-medium text-slate-500">Total Reports</p>
          <p className="mt-1 font-mono text-2xl font-semibold text-slate-900 tabular-nums">
            {counts.total}
          </p>
        </div>
        <div className="py-5 pl-4 lg:px-6 border-b lg:border-b-0 lg:border-r border-slate-200">
          <p className="text-xs font-medium text-amber-800">Submitted</p>
          <p className="mt-1 font-mono text-2xl font-semibold text-amber-800 tabular-nums">
            {counts.submitted}
          </p>
        </div>
        <div className="py-5 pr-4 lg:px-6 border-r border-slate-200">
          <p className="text-xs font-medium text-blue-800">In Progress</p>
          <p className="mt-1 font-mono text-2xl font-semibold text-blue-800 tabular-nums">
            {counts.inProgress}
          </p>
        </div>
        <div className="py-5 pl-4 lg:pl-6">
          <p className="text-xs font-medium text-emerald-800">Resolved</p>
          <p className="mt-1 font-mono text-2xl font-semibold text-emerald-800 tabular-nums">
            {counts.resolved}
          </p>
        </div>
      </div>

      {/* My Complaints Section */}
      <section aria-labelledby="my-complaints-heading" className="mt-10">
        <div className="flex items-baseline justify-between gap-4 mb-5">
          <h2
            id="my-complaints-heading"
            className="font-display text-xl font-bold tracking-tight text-slate-900"
          >
            My Complaints
          </h2>
          <span className="text-xs font-mono text-slate-500 tabular-nums">
            {complaints.length} {complaints.length === 1 ? 'report' : 'reports'}
          </span>
        </div>

        {complaints.length === 0 ? (
          <div className="border border-slate-200 rounded-xl p-10 text-center bg-slate-50/60">
            <h3 className="font-display text-lg font-semibold text-slate-900">
              You have not submitted any complaints yet
            </h3>
            <p className="mt-2 text-sm text-slate-600 max-w-md mx-auto">
              Spot uncollected waste on your street? Upload a photo and address to get a unique
              complaint ID and track cleanup progress.
            </p>
            <button
              type="button"
              onClick={onReportWaste}
              className="mt-6 min-h-[46px] px-5 py-2.5 bg-forest-900 hover:bg-forest-800 text-white text-sm font-semibold rounded-lg transition-colors inline-flex items-center gap-2 cursor-pointer"
            >
              <PlusCircle className="w-4 h-4" aria-hidden="true" />
              <span>Report First Complaint</span>
            </button>
          </div>
        ) : (
          <div className="border border-slate-200 rounded-xl divide-y divide-slate-200 bg-white overflow-hidden">
            {complaints.map((complaint) => (
              <button
                key={complaint.id}
                type="button"
                onClick={() => onSelectComplaint(complaint.id)}
                className="w-full text-left p-4 sm:p-5 hover:bg-slate-50 transition-colors flex flex-col sm:flex-row sm:items-center gap-4 cursor-pointer focus-visible:bg-slate-50"
              >
                <ComplaintPhoto
                  storageKey={complaint.photoStorageKey}
                  photoUrl={complaint.photoUrl}
                  alt={complaint.title}
                  className="w-full sm:w-28 h-40 sm:h-20 rounded-lg shrink-0"
                />

                <div className="flex-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-slate-500">
                    <span className="font-mono font-medium text-slate-700 tabular-nums">
                      {complaint.id}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="tabular-nums">{formatShortDate(complaint.createdAt)}</span>
                  </div>

                  <h3 className="mt-1 font-display text-base font-semibold text-slate-900 truncate">
                    {complaint.title}
                  </h3>

                  <p className="mt-1 text-sm text-slate-600 flex items-center gap-1.5 truncate">
                    <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" aria-hidden="true" />
                    <span className="truncate">{complaint.address}</span>
                  </p>
                </div>

                <div className="flex items-center justify-between sm:justify-end gap-4 pt-2 sm:pt-0 border-t sm:border-t-0 border-slate-100 shrink-0">
                  <StatusLabel status={complaint.status} size="md" />
                  <ChevronRight className="w-4 h-4 text-slate-400 shrink-0" aria-hidden="true" />
                </div>
              </button>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
