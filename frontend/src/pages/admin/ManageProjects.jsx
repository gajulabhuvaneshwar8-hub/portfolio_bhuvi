import { useCallback, useEffect, useRef, useState } from 'react';
import {
  ExternalLink,
  Github,
  ImagePlus,
  Pencil,
  Plus,
  Star,
  Trash2,
  X,
} from 'lucide-react';
import ConfirmDialog from '../../components/ConfirmDialog';
import { useToast } from '../../components/ToastContainer';
import { apiRequest, resolveMediaUrl } from '../../lib/api';

const SUGGESTED_TECH = [
  'Python',
  'FastAPI',
  'React',
  'TensorFlow',
  'Machine Learning',
  'Deep Learning',
  'CNN',
  'RNN',
  'SQLite',
  'JavaScript',
  'Tailwind CSS',
];

const EMPTY_FORM = {
  title: '',
  description: '',
  technologies: [],
  techInput: '',
  github_url: '',
  live_demo_url: '',
  is_featured: false,
  display_order: 1,
};

const sortProjects = (list) =>
  [...list].sort((a, b) => {
    if (Boolean(a.is_featured) !== Boolean(b.is_featured)) {
      return a.is_featured ? -1 : 1;
    }
    const ordCmp = (a.display_order ?? 0) - (b.display_order ?? 0);
    if (ordCmp !== 0) return ordCmp;
    return (a.id ?? 0) - (b.id ?? 0);
  });

export default function ManageProjects() {
  const { showToast } = useToast();
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState(EMPTY_FORM);
  const [pendingImageFile, setPendingImageFile] = useState(null);
  const [editingId, setEditingId] = useState(null);
  const [saving, setSaving] = useState(false);
  const [uploadingId, setUploadingId] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const fileInputRef = useRef(null);

  const loadProjects = useCallback(async () => {
    setLoading(true);
    try {
      const list = await apiRequest('/api/projects');
      setProjects(Array.isArray(list) ? list : []);
    } catch (err) {
      showToast(err.message || 'Failed to load projects.', 'error');
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    loadProjects();
  }, [loadProjects]);

  const addTech = (tech) => {
    const cleaned = tech.trim();
    if (!cleaned) return;
    setForm((prev) =>
      prev.technologies.includes(cleaned)
        ? prev
        : { ...prev, technologies: [...prev.technologies, cleaned], techInput: '' }
    );
  };

  const removeTech = (tech) => {
    setForm((prev) => ({
      ...prev,
      technologies: prev.technologies.filter((t) => t !== tech),
    }));
  };

  const startEdit = (project) => {
    setEditingId(project.id);
    setPendingImageFile(null);
    setForm({
      title: project.title,
      description: project.description,
      technologies: Array.isArray(project.technologies) ? project.technologies : [],
      techInput: '',
      github_url: project.github_url || '',
      live_demo_url: project.live_demo_url || '',
      is_featured: Boolean(project.is_featured),
      display_order: project.display_order ?? 1,
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const resetForm = () => {
    setEditingId(null);
    setPendingImageFile(null);
    setForm(EMPTY_FORM);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const validateImageFile = (file) => {
    const allowedTypes = ['image/png', 'image/jpeg', 'image/webp'];
    if (!allowedTypes.includes(file.type)) {
      return 'Project image must be PNG, JPG, or WEBP.';
    }
    if (file.size > 4 * 1024 * 1024) {
      return 'Project image must be 4 MB or smaller.';
    }
    return '';
  };

  const uploadImageForProject = async (projectId, file) => {
    const err = validateImageFile(file);
    if (err) {
      showToast(err, 'error');
      return null;
    }
    const fd = new FormData();
    fd.append('file', file);
    setUploadingId(projectId);
    try {
      const updated = await apiRequest(`/api/projects/${projectId}/image`, {
        method: 'POST',
        body: fd,
      });
      setProjects((prev) => prev.map((p) => (p.id === projectId ? updated : p)));
      showToast('Project image uploaded.', 'success');
      return updated;
    } catch (uploadErr) {
      showToast(uploadErr.message || 'Image upload failed.', 'error');
      return null;
    } finally {
      setUploadingId(null);
    }
  };

  const handleRemoveImage = async (projectId) => {
    setUploadingId(projectId);
    try {
      const updated = await apiRequest(`/api/projects/${projectId}/image`, {
        method: 'DELETE',
      });
      setProjects((prev) => prev.map((p) => (p.id === projectId ? updated : p)));
      showToast('Project image removed.', 'success');
    } catch (err) {
      showToast(err.message || 'Failed to remove project image.', 'error');
    } finally {
      setUploadingId(null);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.title.trim() || form.description.trim().length < 10) {
      showToast('Provide a title and description (min 10 characters).', 'error');
      return;
    }

    const extraTech = form.techInput.trim();
    const technologies =
      extraTech && !form.technologies.includes(extraTech)
        ? [...form.technologies, extraTech]
        : form.technologies;

    setSaving(true);
    try {
      const payload = {
        title: form.title.trim(),
        description: form.description.trim(),
        technologies,
        github_url: form.github_url.trim() || null,
        live_demo_url: form.live_demo_url.trim() || null,
        is_featured: Boolean(form.is_featured),
        display_order: Number(form.display_order) || 0,
      };

      let saved;
      if (editingId) {
        saved = await apiRequest(`/api/projects/${editingId}`, {
          method: 'PUT',
          body: JSON.stringify(payload),
        });
        setProjects((prev) => sortProjects(prev.map((p) => (p.id === editingId ? saved : p))));
        showToast('Project updated.', 'success');
      } else {
        saved = await apiRequest('/api/projects', {
          method: 'POST',
          body: JSON.stringify(payload),
        });
        setProjects((prev) => sortProjects([...prev, saved]));
        showToast('Project created.', 'success');
      }

      if (pendingImageFile && saved?.id) {
        await uploadImageForProject(saved.id, pendingImageFile);
      }
      resetForm();
    } catch (err) {
      showToast(err.message || 'Failed to save project.', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleToggleFeatured = async (project) => {
    try {
      const updated = await apiRequest(`/api/projects/${project.id}`, {
        method: 'PUT',
        body: JSON.stringify({ is_featured: !project.is_featured }),
      });
      setProjects((prev) => prev.map((p) => (p.id === project.id ? updated : p)));
      showToast(
        `${updated.title} ${updated.is_featured ? 'marked as featured' : 'unfeatured'}.`,
        'success'
      );
    } catch (err) {
      showToast(err.message || 'Failed to toggle featured status.', 'error');
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await apiRequest(`/api/projects/${deleteTarget.id}`, { method: 'DELETE' });
      setProjects((prev) => prev.filter((p) => p.id !== deleteTarget.id));
      if (editingId === deleteTarget.id) resetForm();
      showToast('Project deleted.', 'success');
      setDeleteTarget(null);
    } catch (err) {
      showToast(err.message || 'Failed to delete project.', 'error');
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-[#0F172A] dark:text-white">
          Manage Projects
        </h1>
        <p className="mt-1 text-sm text-[#64748B] dark:text-slate-400">
          Create and edit AI/ML projects, upload cover images, select technologies, and link GitHub or live demos.
        </p>
      </div>

      {/* Add / Edit Project Form */}
      <form
        onSubmit={handleSubmit}
        className="lab-card rounded-2xl p-6"
      >
        <div className="flex items-center justify-between border-b border-[#E2E8F0] pb-4 dark:border-slate-800">
          <h2 className="text-base font-semibold text-[#0F172A] dark:text-white">
            {editingId ? 'Edit Project' : 'Add New Project'}
          </h2>
          {editingId && (
            <button
              type="button"
              onClick={resetForm}
              className="inline-flex items-center gap-1 rounded-lg border border-[#E2E8F0] px-2.5 py-1 text-xs font-medium text-[#64748B] hover:text-[#0F172A] dark:border-slate-700 dark:text-slate-400 dark:hover:text-white"
            >
              <X className="h-3.5 w-3.5" aria-hidden="true" />
              Cancel edit
            </button>
          )}
        </div>

        <div className="mt-5 grid gap-5 sm:grid-cols-12">
          <div className="sm:col-span-8">
            <label htmlFor="proj-title" className="mb-1.5 block text-xs font-medium text-[#0F172A] dark:text-slate-200">
              Project Title *
            </label>
            <input
              id="proj-title"
              type="text"
              required
              value={form.title}
              onChange={(e) => setForm((p) => ({ ...p, title: e.target.value }))}
              placeholder="e.g. ModelLab AI"
              className="min-h-[42px] w-full rounded-lg border border-[#E2E8F0] bg-white px-3 py-2 text-sm text-[#0F172A] focus:border-[#2563EB] focus:outline-none dark:border-slate-700/80 dark:bg-slate-950/75 dark:text-slate-100 dark:focus:border-cyan-400"
            />
          </div>

          <div className="sm:col-span-2">
            <label htmlFor="proj-order" className="mb-1.5 block text-xs font-medium text-[#0F172A] dark:text-slate-200">
              Display Order
            </label>
            <input
              id="proj-order"
              type="number"
              min={0}
              max={10000}
              value={form.display_order}
              onChange={(e) => setForm((p) => ({ ...p, display_order: e.target.value }))}
              className="min-h-[42px] w-full rounded-lg border border-[#E2E8F0] bg-white px-3 py-2 text-sm text-[#0F172A] focus:border-[#2563EB] focus:outline-none dark:border-slate-700/80 dark:bg-slate-950/75 dark:text-slate-100 dark:focus:border-cyan-400"
            />
          </div>

          <div className="flex items-end sm:col-span-2">
            <label className="flex min-h-[42px] w-full cursor-pointer items-center gap-2 rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] px-3 text-sm font-medium text-[#0F172A] dark:border-slate-700/80 dark:bg-slate-900/70 dark:text-slate-200">
              <input
                type="checkbox"
                checked={form.is_featured}
                onChange={(e) => setForm((p) => ({ ...p, is_featured: e.target.checked }))}
                className="h-4 w-4 accent-[#2563EB] dark:accent-cyan-400"
              />
              Featured
            </label>
          </div>

          <div className="sm:col-span-12">
            <label htmlFor="proj-desc" className="mb-1.5 block text-xs font-medium text-[#0F172A] dark:text-slate-200">
              Description *
            </label>
            <textarea
              id="proj-desc"
              rows={3}
              required
              minLength={10}
              value={form.description}
              onChange={(e) => setForm((p) => ({ ...p, description: e.target.value }))}
              placeholder="Summarize the problem, architecture, model/stack, and outcome…"
              className="w-full rounded-lg border border-[#E2E8F0] bg-white px-3 py-2 text-sm text-[#0F172A] focus:border-[#2563EB] focus:outline-none dark:border-slate-700/80 dark:bg-slate-950/75 dark:text-slate-100 dark:focus:border-cyan-400"
            />
          </div>

          <div className="sm:col-span-6">
            <label htmlFor="proj-github" className="mb-1.5 block text-xs font-medium text-[#0F172A] dark:text-slate-200">
              GitHub Repository URL
            </label>
            <input
              id="proj-github"
              type="url"
              value={form.github_url}
              onChange={(e) => setForm((p) => ({ ...p, github_url: e.target.value }))}
              placeholder="https://github.com/username/repo"
              className="min-h-[42px] w-full rounded-lg border border-[#E2E8F0] bg-white px-3 py-2 text-sm text-[#0F172A] focus:border-[#2563EB] focus:outline-none dark:border-slate-700/80 dark:bg-slate-950/75 dark:text-slate-100 dark:focus:border-cyan-400"
            />
          </div>

          <div className="sm:col-span-6">
            <label htmlFor="proj-demo" className="mb-1.5 block text-xs font-medium text-[#0F172A] dark:text-slate-200">
              Live Demo URL
            </label>
            <input
              id="proj-demo"
              type="url"
              value={form.live_demo_url}
              onChange={(e) => setForm((p) => ({ ...p, live_demo_url: e.target.value }))}
              placeholder="https://your-demo-url.com"
              className="min-h-[42px] w-full rounded-lg border border-[#E2E8F0] bg-white px-3 py-2 text-sm text-[#0F172A] focus:border-[#2563EB] focus:outline-none dark:border-slate-700/80 dark:bg-slate-950/75 dark:text-slate-100 dark:focus:border-cyan-400"
            />
          </div>

          <div className="sm:col-span-12">
            <label htmlFor="proj-tech" className="mb-1.5 block text-xs font-medium text-[#0F172A] dark:text-slate-200">
              Technologies
            </label>
            <div className="flex gap-2">
              <input
                id="proj-tech"
                type="text"
                value={form.techInput}
                onChange={(e) => setForm((p) => ({ ...p, techInput: e.target.value }))}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    addTech(form.techInput);
                  }
                }}
                placeholder="Type a technology and press Enter or Add"
                className="min-h-[42px] flex-1 rounded-lg border border-[#E2E8F0] bg-white px-3 py-2 text-sm text-[#0F172A] focus:border-[#2563EB] focus:outline-none dark:border-slate-700/80 dark:bg-slate-950/75 dark:text-slate-100 dark:focus:border-cyan-400"
              />
              <button
                type="button"
                onClick={() => addTech(form.techInput)}
                className="rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] px-3.5 py-2 text-xs font-medium text-[#0F172A] hover:bg-[#F1F5F9] dark:border-slate-700/80 dark:bg-slate-900 dark:text-slate-100 dark:hover:bg-slate-800"
              >
                Add
              </button>
            </div>

            <div className="mt-2.5 flex flex-wrap gap-1.5">
              {SUGGESTED_TECH.map((tech) => {
                const selected = form.technologies.includes(tech);
                return (
                  <button
                    key={tech}
                    type="button"
                    onClick={() => (selected ? removeTech(tech) : addTech(tech))}
                    className={`rounded-md border px-2 py-1 text-xs font-medium transition ${
                      selected
                        ? 'border-[#2563EB] bg-[#EFF6FF] text-[#2563EB] dark:border-cyan-400/50 dark:bg-cyan-500/15 dark:text-cyan-200'
                        : 'border-[#E2E8F0] bg-white text-[#64748B] hover:text-[#0F172A] dark:border-slate-800 dark:bg-slate-900/70 dark:text-slate-400 dark:hover:text-white'
                    }`}
                  >
                    {selected ? `✓ ${tech}` : `+ ${tech}`}
                  </button>
                );
              })}
            </div>

            {form.technologies.length > 0 && (
              <div className="mt-3 flex flex-wrap gap-1.5">
                {form.technologies.map((tech) => (
                  <span
                    key={tech}
                    className="inline-flex items-center gap-1 rounded-md border border-[#E2E8F0] bg-[#F8FAFC] px-2.5 py-1 text-xs font-medium text-[#0F172A] dark:border-slate-700/80 dark:bg-slate-900 dark:text-cyan-200"
                  >
                    {tech}
                    <button
                      type="button"
                      aria-label={`Remove ${tech}`}
                      onClick={() => removeTech(tech)}
                      className="text-[#64748B] hover:text-red-600 dark:text-slate-400 dark:hover:text-rose-400"
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </span>
                ))}
              </div>
            )}
          </div>

          <div className="sm:col-span-12">
            <label htmlFor="proj-image" className="mb-1.5 block text-xs font-medium text-[#0F172A] dark:text-slate-200">
              Project Cover Image (PNG, JPG, WEBP · max 4 MB)
            </label>
            <input
              ref={fileInputRef}
              id="proj-image"
              type="file"
              accept="image/png,image/jpeg,image/webp"
              onChange={(e) => setPendingImageFile(e.target.files?.[0] || null)}
              className="block w-full text-xs text-[#64748B] file:mr-3 file:rounded-lg file:border file:border-[#E2E8F0] file:bg-[#F8FAFC] file:px-3 py-2 file:text-xs file:font-medium file:text-[#0F172A] dark:text-slate-400 dark:file:border-slate-700 dark:file:bg-slate-900 dark:file:text-slate-200"
            />
          </div>
        </div>

        <div className="mt-6 flex justify-end">
          <button
            type="submit"
            disabled={saving}
            className="inline-flex min-h-[42px] items-center gap-2 rounded-lg bg-[#2563EB] px-4 py-2 text-sm font-medium text-white shadow-card transition hover:bg-[#1D4ED8] disabled:opacity-60 dark:bg-gradient-to-r dark:from-blue-600 dark:to-cyan-500 dark:font-semibold dark:text-slate-950"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            {saving ? 'Saving…' : editingId ? 'Update Project' : 'Add Project'}
          </button>
        </div>
      </form>

      {/* Projects List */}
      <div className="space-y-4">
        <h2 className="text-base font-semibold text-[#0F172A] dark:text-white">
          All Projects ({projects.length})
        </h2>

        {loading ? (
          <div className="lab-card rounded-xl p-6 text-sm text-[#64748B] dark:text-slate-400">
            Loading projects…
          </div>
        ) : projects.length === 0 ? (
          <div className="lab-card rounded-xl border-dashed p-8 text-center text-sm text-[#64748B] dark:text-slate-400">
            No projects added yet.
          </div>
        ) : (
          <div className="grid gap-4 md:grid-cols-2">
            {projects.map((project) => {
              const imgUrl = resolveMediaUrl(project.image_url);
              const isUploading = uploadingId === project.id;

              return (
                <article
                  key={project.id}
                  className="lab-card flex flex-col justify-between rounded-2xl p-5"
                >
                  <div>
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <div className="flex items-center gap-2">
                          <h3 className="text-base font-semibold text-[#0F172A] dark:text-white">
                            {project.title}
                          </h3>
                          {project.is_featured && (
                            <span className="inline-flex items-center gap-1 rounded-full bg-[#EFF6FF] px-2 py-0.5 text-[11px] font-medium text-[#2563EB] dark:bg-cyan-500/15 dark:text-cyan-300">
                              <Star className="h-3 w-3 fill-[#2563EB] dark:fill-cyan-300" aria-hidden="true" />
                              Featured
                            </span>
                          )}
                        </div>
                        <p className="mt-0.5 font-mono text-xs text-[#64748B] dark:text-slate-400">
                          Order: {project.display_order}
                        </p>
                      </div>

                      <button
                        type="button"
                        onClick={() => handleToggleFeatured(project)}
                        className="rounded-lg border border-[#E2E8F0] px-2.5 py-1 text-xs font-medium text-[#0F172A] hover:bg-[#F8FAFC] dark:border-slate-700/80 dark:text-slate-200 dark:hover:bg-slate-800"
                      >
                        {project.is_featured ? 'Unfeature' : 'Feature'}
                      </button>
                    </div>

                    {imgUrl && (
                      <div className="mt-3 overflow-hidden rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] dark:border-slate-800 dark:bg-slate-900">
                        <img
                          src={imgUrl}
                          alt={`${project.title} cover`}
                          className="h-36 w-full object-cover"
                        />
                      </div>
                    )}

                    <p className="mt-3 text-sm leading-relaxed text-[#64748B] dark:text-slate-400">
                      {project.description}
                    </p>

                    {Array.isArray(project.technologies) && project.technologies.length > 0 && (
                      <div className="mt-3 flex flex-wrap gap-1.5">
                        {project.technologies.map((t) => (
                          <span
                            key={t}
                            className="rounded-md border border-[#E2E8F0] bg-[#F8FAFC] px-2 py-0.5 font-mono text-[11px] text-[#0F172A] dark:border-slate-700/80 dark:bg-slate-900 dark:text-cyan-200"
                          >
                            {t}
                          </span>
                        ))}
                      </div>
                    )}

                    <div className="mt-3 flex flex-wrap gap-3 text-xs text-[#64748B] dark:text-slate-400">
                      {project.github_url && (
                        <a
                          href={project.github_url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 text-[#0F172A] hover:text-[#2563EB] dark:text-slate-200 dark:hover:text-cyan-300"
                        >
                          <Github className="h-3.5 w-3.5" aria-hidden="true" />
                          GitHub
                        </a>
                      )}
                      {project.live_demo_url && (
                        <a
                          href={project.live_demo_url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 text-[#2563EB] dark:text-cyan-300"
                        >
                          <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                          Live Demo
                        </a>
                      )}
                    </div>
                  </div>

                  <div className="mt-5 flex flex-wrap items-center justify-between gap-2 border-t border-[#E2E8F0] pt-4 dark:border-slate-800">
                    <div className="flex items-center gap-2">
                      <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-[#E2E8F0] px-2.5 py-1.5 text-xs font-medium text-[#0F172A] hover:bg-[#F8FAFC] dark:border-slate-700/80 dark:text-slate-200 dark:hover:bg-slate-800">
                        <ImagePlus className="h-3.5 w-3.5 text-[#2563EB] dark:text-cyan-400" aria-hidden="true" />
                        {isUploading ? 'Uploading…' : imgUrl ? 'Replace Image' : 'Upload Image'}
                        <input
                          type="file"
                          accept="image/png,image/jpeg,image/webp"
                          className="visually-hidden"
                          disabled={isUploading}
                          onChange={(e) => {
                            const f = e.target.files?.[0];
                            if (f) uploadImageForProject(project.id, f);
                            e.target.value = '';
                          }}
                        />
                      </label>

                      {imgUrl && (
                        <button
                          type="button"
                          disabled={isUploading}
                          onClick={() => handleRemoveImage(project.id)}
                          className="rounded-lg border border-[#E2E8F0] px-2.5 py-1.5 text-xs font-medium text-[#64748B] hover:text-red-600 dark:border-slate-700/80 dark:text-slate-400 dark:hover:text-rose-400"
                        >
                          Remove Image
                        </button>
                      )}
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => startEdit(project)}
                        className="inline-flex items-center gap-1 rounded-lg border border-[#E2E8F0] px-2.5 py-1.5 text-xs font-medium text-[#0F172A] hover:bg-[#F8FAFC] dark:border-slate-700/80 dark:text-slate-200 dark:hover:bg-slate-800"
                      >
                        <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeleteTarget(project)}
                        className="inline-flex items-center gap-1 rounded-lg border border-[#E2E8F0] px-2.5 py-1.5 text-xs font-medium text-red-600 hover:border-red-200 hover:bg-red-50 dark:border-slate-700/80 dark:text-rose-400 dark:hover:border-rose-500/40 dark:hover:bg-rose-500/10"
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
        title="Delete project?"
        message={
          deleteTarget
            ? `Are you sure you want to delete "${deleteTarget.title}"? This action cannot be undone.`
            : ''
        }
        confirmLabel="Delete project"
        loading={deleting}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
      />
    </div>
  );
}
