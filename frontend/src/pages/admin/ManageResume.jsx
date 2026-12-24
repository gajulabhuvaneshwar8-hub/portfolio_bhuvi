import { useCallback, useEffect, useState } from 'react';
import { Download, Eye, FileText, Trash2, Upload } from 'lucide-react';
import ConfirmDialog from '../../components/ConfirmDialog';
import { useToast } from '../../components/ToastContainer';
import { apiRequest, resolveMediaUrl } from '../../lib/api';

function formatBytes(bytes) {
  if (!bytes || bytes <= 0) return '0 B';
  const kb = bytes / 1024;
  if (kb < 1024) return `${kb.toFixed(1)} KB`;
  return `${(kb / 1024).toFixed(2)} MB`;
}

export default function ManageResume() {
  const { showToast } = useToast();
  const [resume, setResume] = useState(null);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [confirmRemove, setConfirmRemove] = useState(false);
  const [removing, setRemoving] = useState(false);

  const loadResume = useCallback(async () => {
    setLoading(true);
    try {
      const data = await apiRequest('/api/resume');
      setResume(data);
    } catch (err) {
      showToast(err.message || 'Failed to load resume status.', 'error');
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    loadResume();
  }, [loadResume]);

  const handleFileUpload = async (file) => {
    if (!file) return;
    if (file.type !== 'application/pdf' && !file.name.toLowerCase().endsWith('.pdf')) {
      showToast('Invalid file type. Only PDF (.pdf) files are allowed.', 'error');
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      showToast('Resume PDF exceeds the 10 MB maximum file size.', 'error');
      return;
    }

    const fd = new FormData();
    fd.append('file', file);
    setUploading(true);
    try {
      const updated = await apiRequest('/api/resume', {
        method: 'POST',
        body: fd,
      });
      setResume(updated);
      showToast('Resume PDF uploaded successfully.', 'success');
    } catch (err) {
      showToast(err.message || 'Resume upload failed.', 'error');
    } finally {
      setUploading(false);
    }
  };

  const handleDeleteResume = async () => {
    setRemoving(true);
    try {
      const updated = await apiRequest('/api/resume', { method: 'DELETE' });
      setResume(updated);
      showToast('Resume removed.', 'success');
      setConfirmRemove(false);
    } catch (err) {
      showToast(err.message || 'Failed to remove resume.', 'error');
    } finally {
      setRemoving(false);
    }
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-[#0F172A] dark:text-white">
          Manage Resume
        </h1>
        <p className="mt-1 text-sm text-[#64748B] dark:text-slate-400">
          Upload, replace, or remove your public PDF resume. Only PDF files up to 10 MB are accepted.
        </p>
      </div>

      <div className="lab-card rounded-2xl p-6">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#E2E8F0] pb-5 dark:border-slate-800">
          <div className="flex items-center gap-3.5">
            <span className="flex h-11 w-11 items-center justify-center rounded-xl border border-[#E2E8F0] bg-[#EFF6FF] text-[#2563EB] dark:border-cyan-400/25 dark:bg-cyan-500/10 dark:text-cyan-300">
              <FileText className="h-5 w-5" aria-hidden="true" />
            </span>
            <div>
              <h2 className="text-base font-semibold text-[#0F172A] dark:text-white">
                {loading
                  ? 'Checking resume…'
                  : resume?.has_file
                    ? resume.original_filename
                    : 'No resume PDF uploaded'}
              </h2>
              <p className="text-xs text-[#64748B] dark:text-slate-400">
                {resume?.has_file
                  ? `${formatBytes(resume.file_size)} · Updated ${new Date(
                      resume.updated_at
                    ).toLocaleString()}`
                  : 'Upload a PDF so visitors can preview and download your resume.'}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <label className="inline-flex min-h-[42px] cursor-pointer items-center gap-2 rounded-lg bg-[#2563EB] px-4 py-2 text-sm font-medium text-white shadow-card transition hover:bg-[#1D4ED8] dark:bg-gradient-to-r dark:from-blue-600 dark:to-cyan-500 dark:font-semibold dark:text-slate-950">
              <Upload className="h-4 w-4" aria-hidden="true" />
              {uploading
                ? 'Uploading…'
                : resume?.has_file
                  ? 'Replace PDF'
                  : 'Upload PDF'}
              <input
                type="file"
                accept="application/pdf,.pdf"
                className="visually-hidden"
                disabled={uploading}
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  if (f) handleFileUpload(f);
                  e.target.value = '';
                }}
              />
            </label>

            {resume?.has_file && (
              <>
                <a
                  href={resolveMediaUrl('/api/resume/download')}
                  download={resume.original_filename || 'Resume.pdf'}
                  className="inline-flex min-h-[42px] items-center gap-1.5 rounded-lg border border-[#E2E8F0] bg-white px-3.5 py-2 text-sm font-medium text-[#0F172A] hover:bg-[#F8FAFC] dark:border-slate-700/80 dark:bg-slate-900 dark:text-slate-100 dark:hover:bg-slate-800"
                >
                  <Download className="h-4 w-4" aria-hidden="true" />
                  Download
                </a>
                <a
                  href={resolveMediaUrl('/api/resume/view')}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[42px] items-center gap-1.5 rounded-lg border border-[#E2E8F0] bg-white px-3.5 py-2 text-sm font-medium text-[#0F172A] hover:bg-[#F8FAFC] dark:border-slate-700/80 dark:bg-slate-900 dark:text-slate-100 dark:hover:bg-slate-800"
                >
                  <Eye className="h-4 w-4" aria-hidden="true" />
                  Open
                </a>
                <button
                  type="button"
                  onClick={() => setConfirmRemove(true)}
                  className="inline-flex min-h-[42px] items-center gap-1.5 rounded-lg border border-[#E2E8F0] px-3.5 py-2 text-sm font-medium text-red-600 hover:border-red-200 hover:bg-red-50 dark:border-slate-700/80 dark:text-rose-400 dark:hover:border-rose-500/40 dark:hover:bg-rose-500/10"
                >
                  <Trash2 className="h-4 w-4" aria-hidden="true" />
                  Remove
                </button>
              </>
            )}
          </div>
        </div>

        {resume?.has_file && (
          <div className="mt-6">
            <iframe
              src={resolveMediaUrl('/api/resume/view')}
              title="Current resume PDF preview"
              className="h-[540px] w-full rounded-xl border border-[#E2E8F0]"
            />
          </div>
        )}
      </div>

      <ConfirmDialog
        open={confirmRemove}
        title="Remove uploaded resume?"
        message="Are you sure you want to remove the current PDF resume from your portfolio?"
        confirmLabel="Remove resume"
        loading={removing}
        onCancel={() => setConfirmRemove(false)}
        onConfirm={handleDeleteResume}
      />
    </div>
  );
}
