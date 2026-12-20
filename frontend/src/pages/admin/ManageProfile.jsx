import { useCallback, useEffect, useState } from 'react';
import { ImagePlus, Save, Trash2, User } from 'lucide-react';
import { useToast } from '../../components/ToastContainer';
import { apiRequest, resolveMediaUrl } from '../../lib/api';

export default function ManageProfile() {
  const { showToast } = useToast();
  const [form, setForm] = useState({
    full_name: '',
    title: '',
    hero_intro: '',
    about_bio: '',
    availability: '',
    location: '',
    email: '',
    github_url: '',
    linkedin_url: '',
  });
  const [avatarUrl, setAvatarUrl] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploadingAvatar, setUploadingAvatar] = useState(false);

  const loadProfile = useCallback(async () => {
    setLoading(true);
    try {
      const data = await apiRequest('/api/profile');
      setForm({
        full_name: data.full_name || '',
        title: data.title || '',
        hero_intro: data.hero_intro || '',
        about_bio: data.about_bio || '',
        availability: data.availability || '',
        location: data.location || '',
        email: data.email || '',
        github_url: data.github_url || '',
        linkedin_url: data.linkedin_url || '',
      });
      setAvatarUrl(data.avatar_url || '');
    } catch (err) {
      showToast(err.message || 'Failed to load profile.', 'error');
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    loadProfile();
  }, [loadProfile]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const updated = await apiRequest('/api/profile', {
        method: 'PUT',
        body: JSON.stringify({
          full_name: form.full_name.trim(),
          title: form.title.trim(),
          hero_intro: form.hero_intro.trim(),
          about_bio: form.about_bio.trim(),
          availability: form.availability.trim(),
          location: form.location.trim() || null,
          email: form.email.trim() || null,
          github_url: form.github_url.trim() || null,
          linkedin_url: form.linkedin_url.trim() || null,
        }),
      });
      setAvatarUrl(updated.avatar_url || '');
      showToast('Profile settings saved.', 'success');
    } catch (err) {
      showToast(err.message || 'Failed to update profile.', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleAvatarUpload = async (file) => {
    if (!['image/png', 'image/jpeg', 'image/webp'].includes(file.type)) {
      showToast('Profile image must be PNG, JPG, or WEBP.', 'error');
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      showToast('Profile image must be 5 MB or smaller.', 'error');
      return;
    }

    const fd = new FormData();
    fd.append('file', file);
    setUploadingAvatar(true);
    try {
      const updated = await apiRequest('/api/profile/avatar', {
        method: 'POST',
        body: fd,
      });
      setAvatarUrl(updated.avatar_url || '');
      showToast('Profile photo updated.', 'success');
    } catch (err) {
      showToast(err.message || 'Failed to upload profile photo.', 'error');
    } finally {
      setUploadingAvatar(false);
    }
  };

  const handleAvatarRemove = async () => {
    setUploadingAvatar(true);
    try {
      await apiRequest('/api/profile/avatar', { method: 'DELETE' });
      setAvatarUrl('');
      showToast('Profile photo removed.', 'success');
    } catch (err) {
      showToast(err.message || 'Failed to remove profile photo.', 'error');
    } finally {
      setUploadingAvatar(false);
    }
  };

  if (loading) {
    return (
      <div className="rounded-2xl border border-[#E2E8F0] bg-white p-6 text-sm text-[#64748B]">
        Loading profile settings…
      </div>
    );
  }

  const resolvedAvatar = resolveMediaUrl(avatarUrl);

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-[#0F172A]">
          Manage Profile
        </h1>
        <p className="mt-1 text-sm text-[#64748B]">
          Update your headline, bio, contact links, and profile portrait displayed on the public site.
        </p>
      </div>

      {/* Avatar Card */}
      <div className="flex flex-wrap items-center justify-between gap-6 rounded-2xl border border-[#E2E8F0] bg-white p-6 shadow-card">
        <div className="flex items-center gap-4">
          <div className="flex h-20 w-20 items-center justify-center overflow-hidden rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] text-[#2563EB]">
            {resolvedAvatar ? (
              <img
                src={resolvedAvatar}
                alt="Profile portrait"
                className="h-full w-full object-cover"
              />
            ) : (
              <User className="h-8 w-8" aria-hidden="true" />
            )}
          </div>
          <div>
            <h2 className="text-sm font-semibold text-[#0F172A]">Profile Photo</h2>
            <p className="mt-0.5 text-xs text-[#64748B]">
              PNG, JPG, or WEBP up to 5 MB.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <label className="inline-flex min-h-[40px] cursor-pointer items-center gap-1.5 rounded-lg border border-[#E2E8F0] bg-white px-3.5 py-2 text-xs font-medium text-[#0F172A] hover:bg-[#F8FAFC]">
            <ImagePlus className="h-4 w-4 text-[#2563EB]" aria-hidden="true" />
            {uploadingAvatar ? 'Uploading…' : resolvedAvatar ? 'Replace Photo' : 'Upload Photo'}
            <input
              type="file"
              accept="image/png,image/jpeg,image/webp"
              className="visually-hidden"
              disabled={uploadingAvatar}
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (f) handleAvatarUpload(f);
                e.target.value = '';
              }}
            />
          </label>

          {resolvedAvatar && (
            <button
              type="button"
              disabled={uploadingAvatar}
              onClick={handleAvatarRemove}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-[#E2E8F0] px-3.5 py-2 text-xs font-medium text-red-600 hover:border-red-200 hover:bg-red-50"
            >
              <Trash2 className="h-4 w-4" aria-hidden="true" />
              Remove
            </button>
          )}
        </div>
      </div>

      {/* Profile Form */}
      <form
        onSubmit={handleSubmit}
        className="rounded-2xl border border-[#E2E8F0] bg-white p-6 shadow-card"
      >
        <div className="grid gap-5 sm:grid-cols-2">
          <div>
            <label htmlFor="prof-name" className="mb-1.5 block text-xs font-medium text-[#0F172A]">
              Full Name *
            </label>
            <input
              id="prof-name"
              type="text"
              required
              value={form.full_name}
              onChange={(e) => setForm((p) => ({ ...p, full_name: e.target.value }))}
              className="min-h-[42px] w-full rounded-lg border border-[#E2E8F0] px-3 py-2 text-sm focus:border-[#2563EB] focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor="prof-title" className="mb-1.5 block text-xs font-medium text-[#0F172A]">
              Headline / Title *
            </label>
            <input
              id="prof-title"
              type="text"
              required
              value={form.title}
              onChange={(e) => setForm((p) => ({ ...p, title: e.target.value }))}
              className="min-h-[42px] w-full rounded-lg border border-[#E2E8F0] px-3 py-2 text-sm focus:border-[#2563EB] focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="prof-availability"
              className="mb-1.5 block text-xs font-medium text-[#0F172A]"
            >
              Availability Badge *
            </label>
            <input
              id="prof-availability"
              type="text"
              required
              value={form.availability}
              onChange={(e) => setForm((p) => ({ ...p, availability: e.target.value }))}
              className="min-h-[42px] w-full rounded-lg border border-[#E2E8F0] px-3 py-2 text-sm focus:border-[#2563EB] focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="prof-location"
              className="mb-1.5 block text-xs font-medium text-[#0F172A]"
            >
              Location
            </label>
            <input
              id="prof-location"
              type="text"
              value={form.location}
              onChange={(e) => setForm((p) => ({ ...p, location: e.target.value }))}
              className="min-h-[42px] w-full rounded-lg border border-[#E2E8F0] px-3 py-2 text-sm focus:border-[#2563EB] focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor="prof-email" className="mb-1.5 block text-xs font-medium text-[#0F172A]">
              Public Contact Email
            </label>
            <input
              id="prof-email"
              type="email"
              value={form.email}
              onChange={(e) => setForm((p) => ({ ...p, email: e.target.value }))}
              placeholder="name@example.com"
              className="min-h-[42px] w-full rounded-lg border border-[#E2E8F0] px-3 py-2 text-sm focus:border-[#2563EB] focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor="prof-github" className="mb-1.5 block text-xs font-medium text-[#0F172A]">
              GitHub URL
            </label>
            <input
              id="prof-github"
              type="url"
              value={form.github_url}
              onChange={(e) => setForm((p) => ({ ...p, github_url: e.target.value }))}
              placeholder="https://github.com/..."
              className="min-h-[42px] w-full rounded-lg border border-[#E2E8F0] px-3 py-2 text-sm focus:border-[#2563EB] focus:outline-none"
            />
          </div>

          <div className="sm:col-span-2">
            <label
              htmlFor="prof-linkedin"
              className="mb-1.5 block text-xs font-medium text-[#0F172A]"
            >
              LinkedIn URL
            </label>
            <input
              id="prof-linkedin"
              type="url"
              value={form.linkedin_url}
              onChange={(e) => setForm((p) => ({ ...p, linkedin_url: e.target.value }))}
              placeholder="https://www.linkedin.com/in/..."
              className="min-h-[42px] w-full rounded-lg border border-[#E2E8F0] px-3 py-2 text-sm focus:border-[#2563EB] focus:outline-none"
            />
          </div>

          <div className="sm:col-span-2">
            <label htmlFor="prof-intro" className="mb-1.5 block text-xs font-medium text-[#0F172A]">
              Hero Introduction *
            </label>
            <textarea
              id="prof-intro"
              rows={3}
              required
              minLength={10}
              value={form.hero_intro}
              onChange={(e) => setForm((p) => ({ ...p, hero_intro: e.target.value }))}
              className="w-full rounded-lg border border-[#E2E8F0] px-3 py-2 text-sm focus:border-[#2563EB] focus:outline-none"
            />
          </div>

          <div className="sm:col-span-2">
            <label htmlFor="prof-bio" className="mb-1.5 block text-xs font-medium text-[#0F172A]">
              About Me Bio *
            </label>
            <textarea
              id="prof-bio"
              rows={4}
              required
              minLength={10}
              value={form.about_bio}
              onChange={(e) => setForm((p) => ({ ...p, about_bio: e.target.value }))}
              className="w-full rounded-lg border border-[#E2E8F0] px-3 py-2 text-sm focus:border-[#2563EB] focus:outline-none"
            />
          </div>
        </div>

        <div className="mt-6 flex justify-end">
          <button
            type="submit"
            disabled={saving}
            className="inline-flex min-h-[42px] items-center gap-2 rounded-lg bg-[#2563EB] px-5 py-2 text-sm font-medium text-white shadow-card transition hover:bg-[#1D4ED8] disabled:opacity-60"
          >
            <Save className="h-4 w-4" aria-hidden="true" />
            {saving ? 'Saving…' : 'Save Profile'}
          </button>
        </div>
      </form>
    </div>
  );
}
