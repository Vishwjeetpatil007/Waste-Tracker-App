import { useMemo, useState } from 'react';
import { ChevronRight, MapPin, Search, X } from 'lucide-react';
import { computeComplaintCounts } from '../services/complaintService';
import { Complaint, ComplaintStatus, UserProfile } from '../services/types';
import { formatShortDate } from '../utils/formatters';
import { ComplaintPhoto } from './ComplaintPhoto';
import { StatusLabel } from './StatusLabel';

interface AdminDashboardProps {
  admin: UserProfile;
  complaints: Complaint[];
  onSelectComplaint: (complaintId: string) => void;
}

type FilterStatus = 'All' | ComplaintStatus;

const STATUS_FILTERS: FilterStatus[] = ['All', 'Submitted', 'In Progress', 'Resolved'];

export function AdminDashboard({
  admin,
  complaints,
  onSelectComplaint,
}: AdminDashboardProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<FilterStatus>('All');

  const counts = useMemo(() => computeComplaintCounts(complaints), [complaints]);

  const filteredComplaints = useMemo(() => {
    const normalizedQuery = searchQuery.trim().toLowerCase();
    return complaints.filter((item) => {
      if (statusFilter !== 'All' && item.status !== statusFilter) {
        return false;
      }
      if (!normalizedQuery) return true;
      return (
        item.id.toLowerCase().includes(normalizedQuery) ||
        item.title.toLowerCase().includes(normalizedQuery) ||
        item.address.toLowerCase().includes(normalizedQuery) ||
        item.residentName.toLowerCase().includes(normalizedQuery)
      );
    });
  }, [complaints, searchQuery, statusFilter]);

  const hasActiveFilters = searchQuery.trim().length > 0 || statusFilter !== 'All';

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 sm:py-12">
      {/* Header */}
      <div className="pb-8 border-b border-slate-200 flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
        <div>
          <p className="text-sm font-medium text-forest-800">Admin Dashboard</p>
          <h1 className="mt-1 font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
            Municipal Waste Complaints
          </h1>
          <p className="mt-1.5 text-sm text-slate-600">
            Signed in as {admin.name} ({admin.email}). Review incoming reports and update cleanup
            progress.
          </p>
        </div>
      </div>

      {/* Complaint Counts by Status */}
      <div className="grid grid-cols-2 lg:grid-cols-4 border-b border-slate-200">
        <button
          type="button"
          onClick={() => setStatusFilter('All')}
          className={`text-left py-5 px-3 sm:px-4 lg:px-6 border-b lg:border-b-0 border-r border-slate-200 transition-colors cursor-pointer ${
            statusFilter === 'All' ? 'bg-slate-50/90' : 'hover:bg-slate-50/50'
          }`}
        >
          <p className="text-xs font-medium text-slate-500">All Complaints</p>
          <p className="mt-1 font-mono text-2xl font-semibold text-slate-900 tabular-nums">
            {counts.total}
          </p>
        </button>

        <button
          type="button"
          onClick={() => setStatusFilter('Submitted')}
          className={`text-left py-5 px-3 sm:px-4 lg:px-6 border-b lg:border-b-0 lg:border-r border-slate-200 transition-colors cursor-pointer ${
            statusFilter === 'Submitted' ? 'bg-amber-50/60' : 'hover:bg-slate-50/50'
          }`}
        >
          <p className="text-xs font-medium text-amber-800">Submitted</p>
          <p className="mt-1 font-mono text-2xl font-semibold text-amber-800 tabular-nums">
            {counts.submitted}
          </p>
        </button>

        <button
          type="button"
          onClick={() => setStatusFilter('In Progress')}
          className={`text-left py-5 px-3 sm:px-4 lg:px-6 border-r border-slate-200 transition-colors cursor-pointer ${
            statusFilter === 'In Progress' ? 'bg-blue-50/60' : 'hover:bg-slate-50/50'
          }`}
        >
          <p className="text-xs font-medium text-blue-800">In Progress</p>
          <p className="mt-1 font-mono text-2xl font-semibold text-blue-800 tabular-nums">
            {counts.inProgress}
          </p>
        </button>

        <button
          type="button"
          onClick={() => setStatusFilter('Resolved')}
          className={`text-left py-5 px-3 sm:px-4 lg:px-6 transition-colors cursor-pointer ${
            statusFilter === 'Resolved' ? 'bg-emerald-50/60' : 'hover:bg-slate-50/50'
          }`}
        >
          <p className="text-xs font-medium text-emerald-800">Resolved</p>
          <p className="mt-1 font-mono text-2xl font-semibold text-emerald-800 tabular-nums">
            {counts.resolved}
          </p>
        </button>
      </div>

      {/* Search & Status Filter Toolbar */}
      <div className="mt-8 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div className="relative flex-1 max-w-md">
          <label htmlFor="admin-search" className="sr-only">
            Search by complaint ID
          </label>
          <Search
            className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
            aria-hidden="true"
          />
          <input
            id="admin-search"
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by Complaint ID (e.g. WTA-2026-) or address"
            className="w-full min-h-[44px] pl-10 pr-10 py-2 text-sm text-slate-900 bg-white border border-slate-300 rounded-lg focus:border-forest-800 focus:ring-2 focus:ring-forest-800/20 outline-none"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              aria-label="Clear search"
              className="absolute right-1 top-1/2 -translate-y-1/2 min-w-[36px] min-h-[36px] flex items-center justify-center text-slate-400 hover:text-slate-700 cursor-pointer"
            >
              <X className="w-4 h-4" aria-hidden="true" />
            </button>
          )}
        </div>

        <div
          role="group"
          aria-label="Filter complaints by status"
          className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg overflow-x-auto"
        >
          {STATUS_FILTERS.map((status) => {
            const active = statusFilter === status;
            return (
              <button
                key={status}
                type="button"
                onClick={() => setStatusFilter(status)}
                className={`min-h-[38px] px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  active
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {status}
              </button>
            );
          })}
        </div>
      </div>

      {/* Results Count */}
      <div className="mt-4 flex items-center justify-between text-xs text-slate-500">
        <span className="font-mono tabular-nums">
          Showing {filteredComplaints.length} of {complaints.length} complaints (newest first)
        </span>
        {hasActiveFilters && (
          <button
            type="button"
            onClick={() => {
              setSearchQuery('');
              setStatusFilter('All');
            }}
            className="font-medium text-forest-900 hover:text-forest-700 underline underline-offset-4 cursor-pointer"
          >
            Reset filters
          </button>
        )}
      </div>

      {/* Complaints List */}
      <div className="mt-4">
        {complaints.length === 0 ? (
          <div className="border border-slate-200 rounded-xl p-10 text-center bg-slate-50/60">
            <h2 className="font-display text-lg font-semibold text-slate-900">
              No waste complaints submitted yet
            </h2>
            <p className="mt-2 text-sm text-slate-600 max-w-md mx-auto">
              When residents submit uncollected waste reports, they will appear here automatically
              newest first.
            </p>
          </div>
        ) : filteredComplaints.length === 0 ? (
          <div className="border border-slate-200 rounded-xl p-10 text-center bg-slate-50/60">
            <h2 className="font-display text-lg font-semibold text-slate-900">
              No matching complaints found
            </h2>
            <p className="mt-2 text-sm text-slate-600">
              Try a different complaint ID or switch the status filter back to All.
            </p>
            <button
              type="button"
              onClick={() => {
                setSearchQuery('');
                setStatusFilter('All');
              }}
              className="mt-5 min-h-[42px] px-4 py-2 bg-white hover:bg-slate-100 border border-slate-300 rounded-lg text-sm font-medium text-slate-800 cursor-pointer"
            >
              Show All Complaints
            </button>
          </div>
        ) : (
          <>
            {/* Desktop Table */}
            <div className="hidden md:block border border-slate-200 rounded-xl overflow-hidden bg-white">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50/80 text-xs font-semibold text-slate-600">
                    <th className="py-3 px-4">Complaint</th>
                    <th className="py-3 px-4">Location</th>
                    <th className="py-3 px-4">Resident</th>
                    <th className="py-3 px-4">Submitted</th>
                    <th className="py-3 px-4">Status</th>
                    <th className="py-3 px-4 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 text-sm">
                  {filteredComplaints.map((item) => (
                    <tr
                      key={item.id}
                      onClick={() => onSelectComplaint(item.id)}
                      className="hover:bg-slate-50 transition-colors cursor-pointer"
                    >
                      <td className="py-3.5 px-4">
                        <div className="flex items-center gap-3.5 min-w-0">
                          <ComplaintPhoto
                            storageKey={item.photoStorageKey}
                            photoUrl={item.photoUrl}
                            alt={item.title}
                            className="w-16 h-12 rounded-md shrink-0"
                          />
                          <div className="min-w-0">
                            <p className="font-mono text-xs font-semibold text-forest-950 tabular-nums">
                              {item.id}
                            </p>
                            <p className="font-medium text-slate-900 truncate max-w-[230px]">
                              {item.title}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="py-3.5 px-4 text-slate-600 max-w-[220px]">
                        <p className="truncate">{item.address}</p>
                        {item.gps && (
                          <p className="text-xs font-mono text-forest-800 mt-0.5 tabular-nums">
                            GPS attached
                          </p>
                        )}
                      </td>
                      <td className="py-3.5 px-4 text-slate-600">
                        <p className="font-medium text-slate-800 truncate max-w-[150px]">
                          {item.residentName}
                        </p>
                        <p className="text-xs text-slate-500 truncate max-w-[150px]">
                          {item.residentEmail}
                        </p>
                      </td>
                      <td className="py-3.5 px-4 text-xs font-mono text-slate-600 whitespace-nowrap tabular-nums">
                        {formatShortDate(item.createdAt)}
                      </td>
                      <td className="py-3.5 px-4 whitespace-nowrap">
                        <StatusLabel status={item.status} size="sm" />
                      </td>
                      <td className="py-3.5 px-4 text-right whitespace-nowrap">
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            onSelectComplaint(item.id);
                          }}
                          className="text-xs font-semibold text-forest-900 hover:text-forest-700 inline-flex items-center gap-1 cursor-pointer"
                        >
                          <span>Review</span>
                          <ChevronRight className="w-3.5 h-3.5" aria-hidden="true" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Mobile Tap List */}
            <div className="md:hidden border border-slate-200 rounded-xl divide-y divide-slate-200 bg-white overflow-hidden">
              {filteredComplaints.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onSelectComplaint(item.id)}
                  className="w-full text-left p-4 hover:bg-slate-50 transition-colors flex flex-col gap-3 cursor-pointer"
                >
                  <div className="flex items-start gap-3">
                    <ComplaintPhoto
                      storageKey={item.photoStorageKey}
                      photoUrl={item.photoUrl}
                      alt={item.title}
                      className="w-20 h-16 rounded-lg shrink-0"
                    />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-mono text-xs font-semibold text-forest-950 tabular-nums">
                          {item.id}
                        </span>
                        <span className="text-xs font-mono text-slate-500 tabular-nums">
                          {formatShortDate(item.createdAt)}
                        </span>
                      </div>
                      <p className="mt-1 font-display text-sm font-semibold text-slate-900 truncate">
                        {item.title}
                      </p>
                      <p className="mt-0.5 text-xs text-slate-600 flex items-center gap-1 truncate">
                        <MapPin className="w-3 h-3 text-slate-400 shrink-0" aria-hidden="true" />
                        <span className="truncate">{item.address}</span>
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center justify-between pt-2 border-t border-slate-100">
                    <StatusLabel status={item.status} size="sm" />
                    <span className="text-xs font-semibold text-forest-900 inline-flex items-center gap-1">
                      Review Report
                      <ChevronRight className="w-3.5 h-3.5" aria-hidden="true" />
                    </span>
                  </div>
                </button>
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
