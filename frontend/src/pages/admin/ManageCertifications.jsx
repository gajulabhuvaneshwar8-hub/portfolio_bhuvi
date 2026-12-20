import { useCallback, useEffect, useRef, useState } from 'react';
import { Award, ExternalLink, ImagePlus, Pencil, Plus, Trash2, X } from 'lucide-react';
import ConfirmDialog from '../../components/ConfirmDialog';
import { useToast } from '../../components/ToastContainer';
import { apiRequest, resolveMediaUrl } from '../../lib/api';

const EMPTY_FORM = {
  title: '',
  issuer: '',
  issue_date: '',
  description: '',
  credential_url: '',
  display_order: 1,
};

const sortCertifications = (list) =>
  [...list].sort((a, b) => {
    const ordCmp = (a.display_order ?? 0) - (b.display_order ?? 0);
    if (ordCmp !== 0) return ordCmp;
    return (a.id ?? 0) - (b.id ?? 0);
  });

export default function ManageCertifications() {
  const { showToast } = useToast();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState(EMPTY_FORM);
  const [pendingFile, setPendingFile] = useState(null);
  const [editingId, setEditingId] = useState(null);
  const [saving, setSaving] = useState(false);
  const [uploadingId, setUploadingId] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const fileInputRef = useRef(null);

  const loadCertifications = useCallback(async () => {
    setLoading(true);
    try {
      const list = await apiRequest('/api/certifications');
      setItems(Array.isArray(list) ? list : []);
    } catch (err) {
      showToast(err.message || 'Failed to load certifications.', 'error');
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    loadCertifications();
  }, [loadCertifications]);

  const startEdit = (cert) => {
    setEditingId(cert.id);
    setPendingFile(null);
    setForm({
      title: cert.title,
      issuer: cert.issuer || '',
      issue_date: cert.issue_date || '',
      description: cert.description || '',
      credential_url: cert.credential_url || '',
      display_order: cert.display_order ?? 1,
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const resetForm = () => {
    setEditingId(null);
    setPendingFile(null);
    setForm(EMPTY_FORM);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const uploadCertImage = async (certId, file) => {
    if (!['image/png', 'image/jpeg', 'image/webp'].includes(file.type)) {
      showToast('Certificate image must be PNG, JPG, or WEBP.', 'error');
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      showToast('Certificate image must be 5 MB or smaller.', 'error');
      return;
    }
    const fd = new FormData();
    fd.append('file', file);
    setUploadingId(certId);
    try {
      const updated = await apiRequest(`/api/certifications/${certId}/image`, {
        method: 'POST',
        body: fd,
      });
      setItems((prev) => prev.map((c) => (c.id === certId ? updated : c)));
      showToast('Certificate image uploaded.', 'success');
    } catch (err) {
      showToast(err.message || 'Failed to upload certificate image.', 'error');
    } finally {
      setUploadingId(null);
    }
  };

  const removeCertImage = async (certId) => {
    setUploadingId(certId);
    try {
      const updated = await apiRequest(`/api/certifications/${certId}/image`, {
        method: 'DELETE',
      });
      setItems((prev) => prev.map((c) => (c.id === certId ? updated : c)));
      showToast('Certificate image removed.', 'success');
    } catch (err) {
      showToast(err.message || 'Failed to remove certificate image.', 'error');
    } finally {
      setUploadingId(null);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.title.trim()) {
      showToast('Certification title is required.', 'error');
      return;
    }

    setSaving(true);
    try {
      const payload = {
        title: form.title.trim(),
        issuer: form.issuer.trim() || null,
        issue_date: form.issue_date.trim() || null,
        description: form.description.trim() || null,
        credential_url: form.credential_url.trim() || null,
        display_order: Number(form.display_order) || 0,
      };

      let saved;
      if (editingId) {
        saved = await apiRequest(`/api/certifications/${editingId}`, {
          method: 'PUT',
          body: JSON.stringify(payload),
        });
        setItems((prev) =>
          sortCertifications(prev.map((c) => (c.id === editingId ? saved : c)))
        );
        showToast('Certification updated.', 'success');
      } else {
        saved = await apiRequest('/api/certifications', {
          method: 'POST',
          body: JSON.stringify(payload),
        });
        setItems((prev) => sortCertifications([...prev, saved]));
        showToast('Certification added.', 'success');
      }

      if (pendingFile && saved?.id) {
        await uploadCertImage(saved.id, pendingFile);
      }
      resetForm();
    } catch (err) {
      showToast(err.message || 'Failed to save certification.', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await apiRequest(`/api/certifications/${deleteTarget.id}`, { method: 'DELETE' });
      setItems((prev) => prev.filter((c) => c.id !== deleteTarget.id));
      if (editingId === deleteTarget.id) resetForm();
      showToast('Certification deleted.', 'success');
      setDeleteTarget(null);
    } catch (err) {
      showToast(err.message || 'Failed to delete certification.', 'error');
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-[#0F172A]">
          Manage Certifications
        </h1>
        <p className="mt-1 text-sm text-[#64748B]">
          Add, edit, or delete certifications, upload certificate images, and attach credential URLs.
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        className="rounded-2xl border border-[#E2E8F0] bg-white p-6 shadow-card"
      >
        <div className="flex items-center justify-between border-b border-[#E2E8F0] pb-4">
          <h2 className="text-base font-semibold text-[#0F172A]">
            {editingId ? 'Edit Certification' : 'Add Certification'}
          </h2>
          {editingId && (
            <button
              type="button"
              onClick={resetForm}
              className="inline-flex items-center gap-1 rounded-lg border border-[#E2E8F0] px-2.5 py-1 text-xs font-medium text-[#64748B] hover:text-[#0F172A]"
            >
              <X className="h-3.5 w-3.5" aria-hidden="true" />
              Cancel edit
            </button>
          )}
        </div>

        <div className="mt-5 grid gap-4 sm:grid-cols-12">
          <div className="sm:col-span-6">
            <label htmlFor="cert-title" className="mb-1.5 block text-xs font-medium text-[#0F172A]">
              Title *
            </label>
            <input
              id="cert-title"
              type="text"
              required
              value={form.title}
              onChange={(e) => setForm((p) => ({ ...p, title: e.target.value }))}
              placeholder="e.g. Kaggle Prompt Engineering"
              className="min-h-[42px] w-full rounded-lg border border-[#E2E8F0] px-3 py-2 text-sm focus:border-[#2563EB] focus:outline-none"
            />
          </div>

          <div className="sm:col-span-4">
            <label htmlFor="cert-issuer" className="mb-1.5 block text-xs font-medium text-[#0F172A]">
              Issuer
            </label>
            <input
              id="cert-issuer"
              type="text"
              value={form.issuer}
              onChange={(e) => setForm((p) => ({ ...p, issuer: e.target.value }))}
              placeholder="e.g. Kaggle / Coursera"
              className="min-h-[42px] w-full rounded-lg border border-[#E2E8F0] px-3 py-2 text-sm focus:border-[#2563EB] focus:outline-none"
            />
          </div>

          <div className="sm:col-span-2">
            <label htmlFor="cert-order" className="mb-1.5 block text-xs font-medium text-[#0F172A]">
              Order
            </label>
            <input
              id="cert-order"
              type="number"
              min={0}
              max={10000}
              value={form.display_order}
              onChange={(e) => setForm((p) => ({ ...p, display_order: e.target.value }))}
              className="min-h-[42px] w-full rounded-lg border border-[#E2E8F0] px-3 py-2 text-sm focus:border-[#2563EB] focus:outline-none"
            />
          </div>

          <div className="sm:col-span-4">
            <label htmlFor="cert-date" className="mb-1.5 block text-xs font-medium text-[#0F172A]">
              Issue Date
            </label>
            <input
              id="cert-date"
              type="text"
              value={form.issue_date}
              onChange={(e) => setForm((p) => ({ ...p, issue_date: e.target.value }))}
              placeholder="e.g. March 2026"
              className="min-h-[42px] w-full rounded-lg border border-[#E2E8F0] px-3 py-2 text-sm focus:border-[#2563EB] focus:outline-none"
            />
          </div>

          <div className="sm:col-span-8">
            <label htmlFor="cert-url" className="mb-1.5 block text-xs font-medium text-[#0F172A]">
              Certificate Verification URL
            </label>
            <input
              id="cert-url"
              type="url"
              value={form.credential_url}
              onChange={(e) => setForm((p) => ({ ...p, credential_url: e.target.value }))}
              placeholder="https://..."
              className="min-h-[42px] w-full rounded-lg border border-[#E2E8F0] px-3 py-2 text-sm focus:border-[#2563EB] focus:outline-none"
            />
          </div>

          <div className="sm:col-span-12">
            <label htmlFor="cert-desc" className="mb-1.5 block text-xs font-medium text-[#0F172A]">
              Description
            </label>
            <textarea
              id="cert-desc"
              rows={2}
              value={form.description}
              onChange={(e) => setForm((p) => ({ ...p, description: e.target.value }))}
              placeholder="Brief summary of topics covered or recognition received…"
              className="w-full rounded-lg border border-[#E2E8F0] px-3 py-2 text-sm focus:border-[#2563EB] focus:outline-none"
            />
          </div>

          <div className="sm:col-span-12">
            <label htmlFor="cert-img" className="mb-1.5 block text-xs font-medium text-[#0F172A]">
              Certificate Image (PNG, JPG, WEBP · max 5 MB)
            </label>
            <input
              ref={fileInputRef}
              id="cert-img"
              type="file"
              accept="image/png,image/jpeg,image/webp"
              onChange={(e) => setPendingFile(e.target.files?.[0] || null)}
              className="block w-full text-xs text-[#64748B] file:mr-3 file:rounded-lg file:border file:border-[#E2E8F0] file:bg-[#F8FAFC] file:px-3 py-2 file:text-xs file:font-medium file:text-[#0F172A]"
            />
          </div>
        </div>

        <div className="mt-5 flex justify-end">
          <button
            type="submit"
            disabled={saving}
            className="inline-flex min-h-[42px] items-center gap-2 rounded-lg bg-[#2563EB] px-4 py-2 text-sm font-medium text-white shadow-card transition hover:bg-[#1D4ED8] disabled:opacity-60"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            {saving ? 'Saving…' : editingId ? 'Update Certification' : 'Add Certification'}
          </button>
        </div>
      </form>

      <div className="space-y-4">
        <h2 className="text-base font-semibold text-[#0F172A]">
          All Certifications ({items.length})
        </h2>

        {loading ? (
          <div className="rounded-xl border border-[#E2E8F0] bg-white p-6 text-sm text-[#64748B]">
            Loading certifications…
          </div>
        ) : items.length === 0 ? (
          <div className="rounded-xl border border-dashed border-[#E2E8F0] bg-white p-8 text-center text-sm text-[#64748B]">
            No certifications added yet.
          </div>
        ) : (
          <div className="grid gap-4 md:grid-cols-2">
            {items.map((cert) => {
              const imgUrl = resolveMediaUrl(cert.image_url);
              const isUploading = uploadingId === cert.id;
              return (
                <article
                  key={cert.id}
                  className="flex flex-col justify-between rounded-2xl border border-[#E2E8F0] bg-white p-5 shadow-card"
                >
                  <div>
                    <div className="flex items-start gap-3">
                      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-[#E2E8F0] bg-[#EFF6FF] text-[#2563EB]">
                        <Award className="h-4 w-4" aria-hidden="true" />
                      </span>
                      <div className="min-w-0 flex-1">
                        <h3 className="text-base font-semibold text-[#0F172A]">{cert.title}</h3>
                        <p className="text-xs text-[#64748B]">
                          {[cert.issuer, cert.issue_date].filter(Boolean).join(' · ') || 'Credential'}
                        </p>
                      </div>
                    </div>

                    {imgUrl && (
                      <div className="mt-3 overflow-hidden rounded-lg border border-[#E2E8F0] bg-[#F8FAFC]">
                        <img
                          src={imgUrl}
                          alt={`${cert.title} certificate`}
                          className="h-32 w-full object-cover"
                        />
                      </div>
                    )}

                    {cert.description && (
                      <p className="mt-3 text-sm text-[#64748B]">{cert.description}</p>
                    )}

                    {cert.credential_url && (
                      <a
                        href={cert.credential_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="mt-3 inline-flex items-center gap-1 text-xs font-medium text-[#2563EB]"
                      >
                        <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                        Verify Credential
                      </a>
                    )}
                  </div>

                  <div className="mt-5 flex flex-wrap items-center justify-between gap-2 border-t border-[#E2E8F0] pt-4">
                    <div className="flex items-center gap-2">
                      <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-[#E2E8F0] px-2.5 py-1.5 text-xs font-medium text-[#0F172A] hover:bg-[#F8FAFC]">
                        <ImagePlus className="h-3.5 w-3.5 text-[#2563EB]" aria-hidden="true" />
                        {isUploading ? 'Uploading…' : imgUrl ? 'Replace Image' : 'Upload Image'}
                        <input
                          type="file"
                          accept="image/png,image/jpeg,image/webp"
                          className="visually-hidden"
                          disabled={isUploading}
                          onChange={(e) => {
                            const f = e.target.files?.[0];
                            if (f) uploadCertImage(cert.id, f);
                            e.target.value = '';
                          }}
                        />
                      </label>
                      {imgUrl && (
                        <button
                          type="button"
                          disabled={isUploading}
                          onClick={() => removeCertImage(cert.id)}
                          className="rounded-lg border border-[#E2E8F0] px-2.5 py-1.5 text-xs font-medium text-[#64748B] hover:text-red-600"
                        >
                          Remove Image
                        </button>
                      )}
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => startEdit(cert)}
                        className="inline-flex items-center gap-1 rounded-lg border border-[#E2E8F0] px-2.5 py-1.5 text-xs font-medium text-[#0F172A] hover:bg-[#F8FAFC]"
                      >
                        <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeleteTarget(cert)}
                        className="inline-flex items-center gap-1 rounded-lg border border-[#E2E8F0] px-2.5 py-1.5 text-xs font-medium text-red-600 hover:border-red-200 hover:bg-red-50"
                      >
                        <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                        Delete
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete certification?"
        message={
          deleteTarget
            ? `Are you sure you want to delete "${deleteTarget.title}"?`
            : ''
        }
        confirmLabel="Delete certification"
        loading={deleting}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
      />
    </div>
  );
}
