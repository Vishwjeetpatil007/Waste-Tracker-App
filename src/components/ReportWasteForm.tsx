import React, { useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  Camera,
  Check,
  CheckCircle2,
  Copy,
  Crosshair,
  Loader2,
  MapPin,
  Trash2,
  Upload,
} from 'lucide-react';
import { createComplaint } from '../services/complaintService';
import { formatFileSize, validatePhotoFile } from '../services/storageService';
import { Complaint, GpsCoordinates, UserProfile } from '../services/types';
import { StatusLabel } from './StatusLabel';

interface ReportWasteFormProps {
  resident: UserProfile;
  onBack: () => void;
  onViewComplaint: (complaintId: string) => void;
  onGoToMyComplaints: () => void;
}

export function ReportWasteForm({
  resident,
  onBack,
  onViewComplaint,
  onGoToMyComplaints,
}: ReportWasteFormProps) {
  const [title, setTitle] = useState('');
  const [address, setAddress] = useState('');
  const [description, setDescription] = useState('');
  const [gps, setGps] = useState<GpsCoordinates | null>(null);
  const [gpsLoading, setGpsLoading] = useState(false);
  const [gpsMessage, setGpsMessage] = useState<{ type: 'info' | 'warning'; text: string } | null>(
    null
  );

  const [photoFile, setPhotoFile] = useState<File | null>(null);
  const [photoPreviewUrl, setPhotoPreviewUrl] = useState<string | null>(null);
  const [photoError, setPhotoError] = useState<string | null>(null);

  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);

  const [submittedComplaint, setSubmittedComplaint] = useState<Complaint | null>(null);
  const [copiedId, setCopiedId] = useState(false);

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const submitLockRef = useRef(false);

  useEffect(() => {
    return () => {
      if (photoPreviewUrl) {
        URL.revokeObjectURL(photoPreviewUrl);
      }
    };
  }, [photoPreviewUrl]);

  const handlePhotoSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    setPhotoError(null);
    setFormError(null);

    const file = e.target.files?.[0] ?? null;
    if (!file) return;

    const validation = validatePhotoFile(file);
    if (!validation.valid) {
      setPhotoError(validation.error ?? 'Invalid image file.');
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
      return;
    }

    if (photoPreviewUrl) {
      URL.revokeObjectURL(photoPreviewUrl);
    }

    setPhotoFile(file);
    setPhotoPreviewUrl(URL.createObjectURL(file));
  };

  const handleRemovePhoto = () => {
    if (photoPreviewUrl) {
      URL.revokeObjectURL(photoPreviewUrl);
    }
    setPhotoFile(null);
    setPhotoPreviewUrl(null);
    setPhotoError(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleCaptureLocation = () => {
    setGpsMessage(null);

    if (typeof navigator === 'undefined' || !navigator.geolocation) {
      setGpsMessage({
        type: 'warning',
        text: 'GPS is unavailable in this browser. You can still submit using the typed address above.',
      });
      return;
    }

    setGpsLoading(true);

    const onSuccess = (position: GeolocationPosition) => {
      setGps({
        latitude: Number(position.coords.latitude.toFixed(6)),
        longitude: Number(position.coords.longitude.toFixed(6)),
        accuracy: Math.round(position.coords.accuracy),
      });
      setGpsLoading(false);
      setGpsMessage({
        type: 'info',
        text: 'GPS coordinates attached. Your typed address remains the primary location label.',
      });
    };

    const showFailure = (geoError: GeolocationPositionError) => {
      setGpsLoading(false);
      let reason = 'Location could not be determined right now.';
      if (geoError.code === geoError.PERMISSION_DENIED) {
        reason = 'Location permission was denied.';
      } else if (geoError.code === geoError.POSITION_UNAVAILABLE) {
        reason = 'Location information is currently unavailable.';
      } else if (geoError.code === geoError.TIMEOUT) {
        reason = 'Location request timed out.';
      }
      setGpsMessage({
        type: 'warning',
        text: `${reason} No problem — you can still submit using your typed address above.`,
      });
    };

    navigator.geolocation.getCurrentPosition(
      onSuccess,
      (geoError) => {
        // On mobile indoors, high-accuracy satellite GPS often times out;
        // fall back to network/Wi-Fi location before reporting failure.
        if (
          geoError.code === geoError.TIMEOUT ||
          geoError.code === geoError.POSITION_UNAVAILABLE
        ) {
          navigator.geolocation.getCurrentPosition(
            onSuccess,
            showFailure,
            { enableHighAccuracy: false, timeout: 12000, maximumAge: 300000 }
          );
          return;
        }
        showFailure(geoError);
      },
      { enableHighAccuracy: true, timeout: 12000, maximumAge: 60000 }
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitLockRef.current || submitting) return;

    setFormError(null);
    setPhotoError(null);

    const trimmedTitle = title.trim();
    const trimmedAddress = address.trim();

    if (trimmedTitle.length < 4) {
      setFormError('Please enter a short complaint title (at least 4 characters).');
      return;
    }
    if (trimmedTitle.length > 120) {
      setFormError('Complaint title must be 120 characters or fewer.');
      return;
    }

    const photoCheck = validatePhotoFile(photoFile);
    if (!photoCheck.valid || !photoFile) {
      setPhotoError(photoCheck.error ?? 'A valid photo is required.');
      setFormError('Please attach a valid JPG, PNG, or WebP photo up to 5 MB.');
      return;
    }

    if (trimmedAddress.length < 4) {
      setFormError('Please enter a street address or nearby landmark so crews can find the waste.');
      return;
    }

    submitLockRef.current = true;
    setSubmitting(true);
    setUploadProgress(10);

    try {
      const created = await createComplaint(
        resident,
        {
          title: trimmedTitle,
          address: trimmedAddress,
          description: description.trim(),
          gps,
          photoFile,
        },
        (percent) => setUploadProgress(percent)
      );
      setSubmittedComplaint(created);
    } catch (err) {
      // Preserve all user inputs so they can immediately retry
      setFormError(
        err instanceof Error
          ? err.message
          : 'Could not submit your complaint. Your inputs have been preserved — please retry.'
      );
      setUploadProgress(0);
    } finally {
      setSubmitting(false);
      submitLockRef.current = false;
    }
  };

  const handleCopyId = async () => {
    if (!submittedComplaint) return;
    try {
      await navigator.clipboard.writeText(submittedComplaint.id);
      setCopiedId(true);
      setTimeout(() => setCopiedId(false), 2000);
    } catch {
      // Clipboard fallback ignored quietly
    }
  };

  const handleStartAnother = () => {
    setSubmittedComplaint(null);
    setTitle('');
    setAddress('');
    setDescription('');
    setGps(null);
    setGpsMessage(null);
    handleRemovePhoto();
    setUploadProgress(0);
    setFormError(null);
  };

  if (submittedComplaint) {
    return (
      <div className="max-w-2xl mx-auto px-4 sm:px-6 py-10 sm:py-14">
        <div className="bg-white border border-slate-200 rounded-xl p-6 sm:p-8">
          <div className="w-12 h-12 rounded-xl bg-emerald-50 text-emerald-700 flex items-center justify-center mb-5">
            <CheckCircle2 className="w-6 h-6" aria-hidden="true" />
          </div>

          <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
            Waste Complaint Submitted
          </h1>
          <p className="mt-2 text-sm sm:text-base text-slate-600">
            Your report has been recorded and queued for sanitation review. Keep your complaint ID
            to track updates.
          </p>

          <div className="mt-6 p-4 sm:p-5 bg-slate-50 border border-slate-200 rounded-lg flex flex-wrap items-center justify-between gap-4">
            <div>
              <p className="text-xs font-medium text-slate-500">Unique Complaint ID</p>
              <p className="mt-1 font-mono text-xl sm:text-2xl font-semibold text-forest-950 tabular-nums">
                {submittedComplaint.id}
              </p>
            </div>
            <button
              type="button"
              onClick={handleCopyId}
              className="min-h-[42px] px-4 py-2 bg-white hover:bg-slate-100 border border-slate-300 rounded-lg text-sm font-medium text-slate-800 inline-flex items-center gap-2 transition-colors whitespace-nowrap cursor-pointer"
            >
              {copiedId ? (
                <>
                  <Check className="w-4 h-4 text-emerald-700" aria-hidden="true" />
                  <span>Copied</span>
                </>
              ) : (
                <>
                  <Copy className="w-4 h-4 text-slate-500" aria-hidden="true" />
                  <span>Copy ID</span>
                </>
              )}
            </button>
          </div>

          <dl className="mt-6 divide-y divide-slate-200 border-t border-b border-slate-200 text-sm">
            <div className="py-3 flex flex-col sm:flex-row sm:justify-between gap-1">
              <dt className="text-slate-500">Complaint Title</dt>
              <dd className="font-medium text-slate-900">{submittedComplaint.title}</dd>
            </div>
            <div className="py-3 flex flex-col sm:flex-row sm:justify-between gap-1">
              <dt className="text-slate-500">Location</dt>
              <dd className="font-medium text-slate-900">{submittedComplaint.address}</dd>
            </div>
            <div className="py-3 flex flex-col sm:flex-row sm:justify-between gap-1">
              <dt className="text-slate-500">Current Status</dt>
              <dd>
                <StatusLabel status={submittedComplaint.status} size="sm" />
              </dd>
            </div>
          </dl>

          <div className="mt-7 flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
            <button
              type="button"
              onClick={() => onViewComplaint(submittedComplaint.id)}
              className="min-h-[46px] px-5 py-2.5 bg-forest-900 hover:bg-forest-800 text-white text-sm font-semibold rounded-lg transition-colors cursor-pointer"
            >
              View Complaint Details
            </button>
            <button
              type="button"
              onClick={onGoToMyComplaints}
              className="min-h-[46px] px-5 py-2.5 bg-white hover:bg-slate-50 text-slate-800 border border-slate-300 text-sm font-medium rounded-lg transition-colors cursor-pointer"
            >
              Go to My Complaints
            </button>
            <button
              type="button"
              onClick={handleStartAnother}
              className="min-h-[46px] px-4 py-2.5 text-sm font-medium text-forest-900 hover:text-forest-700 transition-colors cursor-pointer"
            >
              Submit Another
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto px-4 sm:px-6 py-8 sm:py-12">
      <button
        type="button"
        onClick={onBack}
        className="min-h-[40px] mb-4 inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-slate-900 transition-colors cursor-pointer"
      >
        <ArrowLeft className="w-4 h-4" aria-hidden="true" />
        <span>Back to My Complaints</span>
      </button>

      <div className="mb-6">
        <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
          Report Uncollected Waste
        </h1>
        <p className="mt-2 text-sm text-slate-600">
          Add a clear photo and street address or landmark. New reports begin as{' '}
          <span className="font-semibold text-amber-800">Submitted</span> and receive a unique ID.
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        noValidate
        className="bg-white border border-slate-200 rounded-xl p-5 sm:p-8 space-y-6"
      >
        {formError && (
          <div
            role="alert"
            className="p-3.5 rounded-lg bg-red-50 border border-red-200 flex items-start gap-2.5 text-sm text-red-800"
          >
            <AlertCircle className="w-4 h-4 mt-0.5 text-red-600 shrink-0" aria-hidden="true" />
            <span>{formError}</span>
          </div>
        )}

        {/* 1. Complaint Title */}
        <div>
          <div className="flex items-baseline justify-between mb-1.5">
            <label htmlFor="complaint-title" className="text-sm font-medium text-slate-800">
              Complaint Title <span className="text-red-600">*</span>
            </label>
            <span className="text-xs font-mono text-slate-400 tabular-nums">
              {title.length}/120
            </span>
          </div>
          <input
            id="complaint-title"
            type="text"
            required
            maxLength={120}
            disabled={submitting}
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g., Overflowing bin near Library Main Gate"
            className="w-full min-h-[46px] px-3.5 py-2.5 text-sm text-slate-900 bg-white border border-slate-300 rounded-lg focus:border-forest-800 focus:ring-2 focus:ring-forest-800/20 outline-none disabled:bg-slate-50"
          />
        </div>

        {/* 2. Required Photo with Preview */}
        <div>
          <label htmlFor="complaint-photo" className="block text-sm font-medium text-slate-800 mb-1.5">
            Photo of Uncollected Waste <span className="text-red-600">*</span>
          </label>
          <p className="text-xs text-slate-500 mb-3">
            Accepted formats: JPG, PNG, or WebP. Maximum file size: 5 MB.
          </p>

          <input
            ref={fileInputRef}
            id="complaint-photo"
            type="file"
            accept="image/jpeg,image/png,image/webp"
            disabled={submitting}
            onChange={handlePhotoSelect}
            className="sr-only"
          />

          {!photoPreviewUrl ? (
            <button
              type="button"
              disabled={submitting}
              onClick={() => fileInputRef.current?.click()}
              className="w-full min-h-[156px] px-5 py-7 border-2 border-dashed border-slate-300 hover:border-forest-800 hover:bg-forest-50/40 rounded-xl flex flex-col items-center justify-center text-center transition-colors cursor-pointer disabled:opacity-60"
            >
              <div className="w-11 h-11 rounded-lg bg-forest-50 text-forest-900 flex items-center justify-center mb-3">
                <Camera className="w-5 h-5" aria-hidden="true" />
              </div>
              <span className="text-sm font-semibold text-slate-900">
                Take Photo or Choose Image
              </span>
              <span className="mt-1 text-xs text-slate-500">
                Tap to open camera or photo gallery (JPG, PNG, WebP · max 5 MB)
              </span>
            </button>
          ) : (
            <div className="border border-slate-200 rounded-xl overflow-hidden bg-slate-50">
              <div className="aspect-[16/10] w-full bg-slate-100 overflow-hidden">
                <img
                  src={photoPreviewUrl}
                  alt="Preview of uploaded waste complaint photo"
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="p-3.5 flex flex-wrap items-center justify-between gap-3 bg-white border-t border-slate-200">
                <div className="min-w-0">
                  <p className="text-sm font-medium text-slate-900 truncate max-w-[240px]">
                    {photoFile?.name}
                  </p>
                  <p className="text-xs font-mono text-slate-500 tabular-nums">
                    {photoFile ? formatFileSize(photoFile.size) : ''}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    disabled={submitting}
                    onClick={() => fileInputRef.current?.click()}
                    className="min-h-[40px] px-3 py-1.5 text-xs font-medium text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    <Upload className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Replace</span>
                  </button>
                  <button
                    type="button"
                    disabled={submitting}
                    onClick={handleRemovePhoto}
                    className="min-h-[40px] px-3 py-1.5 text-xs font-medium text-red-700 bg-white border border-red-200 rounded-lg hover:bg-red-50 inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Remove</span>
                  </button>
                </div>
              </div>
            </div>
          )}

          {photoError && (
            <p role="alert" className="mt-2 text-xs font-medium text-red-700 flex items-center gap-1.5">
              <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>{photoError}</span>
            </p>
          )}
        </div>

        {/* 3. Required Manual Address / Landmark */}
        <div>
          <label htmlFor="complaint-address" className="block text-sm font-medium text-slate-800 mb-1.5">
            Address or Landmark <span className="text-red-600">*</span>
          </label>
          <div className="relative">
            <MapPin
              className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5 pointer-events-none"
              aria-hidden="true"
            />
            <input
              id="complaint-address"
              type="text"
              required
              maxLength={240}
              disabled={submitting}
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              placeholder="e.g., 42 Elm Street, opposite North Campus Bus Stop"
              className="w-full min-h-[46px] pl-10 pr-3.5 py-2.5 text-sm text-slate-900 bg-white border border-slate-300 rounded-lg focus:border-forest-800 focus:ring-2 focus:ring-forest-800/20 outline-none disabled:bg-slate-50"
            />
          </div>

          {/* Optional GPS Capture */}
          <div className="mt-3 flex flex-wrap items-center gap-3">
            <button
              type="button"
              disabled={gpsLoading || submitting}
              onClick={handleCaptureLocation}
              className="min-h-[42px] px-3.5 py-2 text-xs sm:text-sm font-medium text-forest-900 bg-forest-50 hover:bg-forest-100 border border-forest-200 rounded-lg inline-flex items-center gap-2 transition-colors whitespace-nowrap cursor-pointer disabled:opacity-60"
            >
              {gpsLoading ? (
                <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
              ) : (
                <Crosshair className="w-4 h-4" aria-hidden="true" />
              )}
              <span>{gpsLoading ? 'Getting GPS Coordinates...' : 'Use My Current Location'}</span>
            </button>

            {gps && (
              <div className="flex items-center gap-2 text-xs text-slate-700">
                <span className="font-mono tabular-nums">
                  {gps.latitude.toFixed(5)}, {gps.longitude.toFixed(5)}
                </span>
                <button
                  type="button"
                  disabled={submitting}
                  onClick={() => {
                    setGps(null);
                    setGpsMessage(null);
                  }}
                  className="text-slate-500 hover:text-red-700 underline underline-offset-2 cursor-pointer"
                >
                  Clear GPS
                </button>
              </div>
            )}
          </div>

          {gpsMessage && (
            <p
              className={`mt-2 text-xs leading-relaxed ${
                gpsMessage.type === 'warning' ? 'text-amber-800' : 'text-forest-800'
              }`}
            >
              {gpsMessage.text}
            </p>
          )}
        </div>

        {/* 4. Optional Description */}
        <div>
          <div className="flex items-baseline justify-between mb-1.5">
            <label htmlFor="complaint-desc" className="text-sm font-medium text-slate-800">
              Description <span className="text-slate-400 font-normal">(Optional)</span>
            </label>
            <span className="text-xs font-mono text-slate-400 tabular-nums">
              {description.length}/1000
            </span>
          </div>
          <textarea
            id="complaint-desc"
            rows={4}
            maxLength={1000}
            disabled={submitting}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Add helpful context such as how long the waste has been there, access notes, or type of waste."
            className="w-full px-3.5 py-2.5 text-sm text-slate-900 bg-white border border-slate-300 rounded-lg focus:border-forest-800 focus:ring-2 focus:ring-forest-800/20 outline-none resize-y disabled:bg-slate-50"
          />
        </div>

        {/* Upload Progress Feedback */}
        {submitting && (
          <div aria-live="polite" className="space-y-2 pt-1">
            <div className="flex items-center justify-between text-xs font-medium text-forest-900">
              <span className="inline-flex items-center gap-2">
                <Loader2 className="w-3.5 h-3.5 animate-spin" aria-hidden="true" />
                Uploading photo and submitting complaint...
              </span>
              <span className="font-mono tabular-nums">{uploadProgress}%</span>
            </div>
            <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
              <div
                className="h-full bg-forest-800 transition-all duration-200"
                style={{ width: `${uploadProgress}%` }}
              />
            </div>
          </div>
        )}

        {/* Submit Action */}
        <div className="pt-2 flex flex-col-reverse sm:flex-row sm:items-center sm:justify-end gap-3">
          <button
            type="button"
            disabled={submitting}
            onClick={onBack}
            className="min-h-[46px] px-5 py-2.5 text-sm font-medium text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 transition-colors cursor-pointer disabled:opacity-60"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={submitting}
            className="min-h-[48px] px-6 py-2.5 text-sm font-semibold text-white bg-forest-900 hover:bg-forest-800 disabled:bg-slate-400 rounded-lg transition-colors cursor-pointer disabled:cursor-not-allowed inline-flex items-center justify-center gap-2"
          >
            {submitting ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                <span>Submitting Report...</span>
              </>
            ) : (
              <span>Submit Waste Complaint</span>
            )}
          </button>
        </div>
      </form>
    </div>
  );
}
