import { useCallback, useEffect, useRef, useState } from 'react';
import { Pencil, Plus, Power, Trash2, X } from 'lucide-react';
import ConfirmDialog from '../../components/ConfirmDialog';
import { useToast } from '../../components/ToastContainer';
import { apiRequest } from '../../lib/api';

const SKILL_CATEGORIES = [
  'Programming Languages',
  'Machine Learning',
  'Deep Learning',
  'Web Development',
  'Frameworks and Libraries',
  'Developer Tools',
];

const EMPTY_FORM = {
  name: '',
  category: SKILL_CATEGORIES[0],
  display_order: 1,
  is_enabled: true,
};

const sortSkills = (list) =>
  [...list].sort((a, b) => {
    const catCmp = (a.category || '').localeCompare(b.category || '');
    if (catCmp !== 0) return catCmp;
    const ordCmp = (a.display_order ?? 0) - (b.display_order ?? 0);
    if (ordCmp !== 0) return ordCmp;
    return (a.id ?? 0) - (b.id ?? 0);
  });

export default function ManageSkills() {
  const { showToast } = useToast();
  const [skills, setSkills] = useState([]);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState(EMPTY_FORM);
  const [editingId, setEditingId] = useState(null);
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const nameInputRef = useRef(null);

  const loadSkills = useCallback(async () => {
    setLoading(true);
    try {
      const list = await apiRequest('/api/skills?include_disabled=true');
      setSkills(Array.isArray(list) ? list : []);
    } catch (err) {
      showToast(err.message || 'Failed to load skills.', 'error');
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    loadSkills();
  }, [loadSkills]);

  const startEdit = (skill) => {
    setEditingId(skill.id);
    setForm({
      name: skill.name,
      category: skill.category,
      display_order: skill.display_order ?? 0,
      is_enabled: Boolean(skill.is_enabled),
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
    nameInputRef.current?.focus();
  };

  const resetForm = () => {
    setEditingId(null);
    setForm(EMPTY_FORM);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.name.trim()) {
      showToast('Skill name is required.', 'error');
      return;
    }

    setSaving(true);
    try {
      const payload = {
        name: form.name.trim(),
        category: form.category.trim(),
        display_order: Number(form.display_order) || 0,
        is_enabled: Boolean(form.is_enabled),
      };

      if (editingId) {
        const updated = await apiRequest(`/api/skills/${editingId}`, {
          method: 'PUT',
          body: JSON.stringify(payload),
        });
        setSkills((prev) => sortSkills(prev.map((s) => (s.id === editingId ? updated : s))));
        showToast('Skill updated.', 'success');
      } else {
        const created = await apiRequest('/api/skills', {
          method: 'POST',
          body: JSON.stringify(payload),
        });
        setSkills((prev) => sortSkills([...prev, created]));
        showToast('Skill added.', 'success');
      }
      resetForm();
    } catch (err) {
      showToast(err.message || 'Failed to save skill.', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleToggleEnabled = async (skill) => {
    try {
      const updated = await apiRequest(`/api/skills/${skill.id}`, {
        method: 'PUT',
        body: JSON.stringify({ is_enabled: !skill.is_enabled }),
      });
      setSkills((prev) => prev.map((s) => (s.id === skill.id ? updated : s)));
      showToast(
        `${updated.name} ${updated.is_enabled ? 'enabled' : 'disabled'}.`,
        'success'
      );
    } catch (err) {
      showToast(err.message || 'Failed to update skill visibility.', 'error');
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await apiRequest(`/api/skills/${deleteTarget.id}`, { method: 'DELETE' });
      setSkills((prev) => prev.filter((s) => s.id !== deleteTarget.id));
      if (editingId === deleteTarget.id) resetForm();
      showToast('Skill deleted.', 'success');
      setDeleteTarget(null);
    } catch (err) {
      showToast(err.message || 'Failed to delete skill.', 'error');
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-[#0F172A] dark:text-white">
          Manage Skills
        </h1>
        <p className="mt-1 text-sm text-[#64748B] dark:text-slate-400">
          Add, categorize, reorder, enable/disable, or remove skills displayed on your portfolio.
        </p>
      </div>

      {/* Add / Edit Skill Form */}
      <form
        onSubmit={handleSubmit}
        className="lab-card rounded-2xl p-6"
      >
        <div className="flex items-center justify-between gap-3 border-b border-[#E2E8F0] pb-4 dark:border-slate-800">
          <h2 className="text-base font-semibold text-[#0F172A] dark:text-white">
            {editingId ? 'Edit Skill' : 'Add New Skill'}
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

        <div className="mt-5 grid gap-4 sm:grid-cols-12">
          <div className="sm:col-span-4">
            <label htmlFor="skill-name" className="mb-1.5 block text-xs font-medium text-[#0F172A] dark:text-slate-200">
              Skill Name *
            </label>
            <input
              ref={nameInputRef}
              id="skill-name"
              type="text"
              required
              value={form.name}
              onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
              placeholder="e.g. PyTorch"
              className="min-h-[42px] w-full rounded-lg border border-[#E2E8F0] bg-white px-3 py-2 text-sm text-[#0F172A] focus:border-[#2563EB] focus:outline-none dark:border-slate-700/80 dark:bg-slate-950/75 dark:text-slate-100 dark:focus:border-cyan-400"
            />
          </div>

          <div className="sm:col-span-4">
            <label
              htmlFor="skill-category"
              className="mb-1.5 block text-xs font-medium text-[#0F172A] dark:text-slate-200"
            >
              Category *
            </label>
            <select
              id="skill-category"
              value={form.category}
              onChange={(e) => setForm((p) => ({ ...p, category: e.target.value }))}
              className="min-h-[42px] w-full rounded-lg border border-[#E2E8F0] bg-white px-3 py-2 text-sm text-[#0F172A] focus:border-[#2563EB] focus:outline-none dark:border-slate-700/80 dark:bg-slate-950/75 dark:text-slate-100 dark:focus:border-cyan-400"
            >
              {SKILL_CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>

          <div className="sm:col-span-2">
            <label
              htmlFor="skill-order"
              className="mb-1.5 block text-xs font-medium text-[#0F172A] dark:text-slate-200"
            >
              Display Order
            </label>
            <input
              id="skill-order"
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
                checked={form.is_enabled}
                onChange={(e) => setForm((p) => ({ ...p, is_enabled: e.target.checked }))}
                className="h-4 w-4 accent-[#2563EB] dark:accent-cyan-400"
              />
              Enabled
            </label>
          </div>
        </div>

        <div className="mt-5 flex justify-end">
          <button
            type="submit"
            disabled={saving}
            className="inline-flex min-h-[42px] items-center gap-2 rounded-lg bg-[#2563EB] px-4 py-2 text-sm font-medium text-white shadow-card transition hover:bg-[#1D4ED8] disabled:opacity-60 dark:bg-gradient-to-r dark:from-blue-600 dark:to-cyan-500 dark:font-semibold dark:text-slate-950"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            {saving ? 'Saving…' : editingId ? 'Update Skill' : 'Add Skill'}
          </button>
        </div>
      </form>

      {/* Skills Table */}
      <div className="lab-card overflow-hidden rounded-2xl">
        <div className="border-b border-[#E2E8F0] px-6 py-4 dark:border-slate-800">
          <h2 className="text-base font-semibold text-[#0F172A] dark:text-white">
            All Skills ({skills.length})
          </h2>
        </div>

        {loading ? (
          <div className="p-6 text-sm text-[#64748B] dark:text-slate-400">Loading skills…</div>
        ) : skills.length === 0 ? (
          <div className="p-8 text-center text-sm text-[#64748B] dark:text-slate-400">No skills configured yet.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-[#E2E8F0] bg-[#F8FAFC] text-xs font-medium uppercase tracking-wider text-[#64748B] dark:border-slate-800 dark:bg-slate-900/70 dark:text-slate-400">
                <tr>
                  <th className="px-6 py-3">Skill</th>
                  <th className="px-6 py-3">Category</th>
                  <th className="px-6 py-3">Order</th>
                  <th className="px-6 py-3">Status</th>
                  <th className="px-6 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E2E8F0] dark:divide-slate-800">
                {skills.map((skill) => (
                  <tr key={skill.id} className="hover:bg-[#F8FAFC]/70 dark:hover:bg-slate-800/40">
                    <td className="px-6 py-3.5 font-medium text-[#0F172A] dark:text-white">{skill.name}</td>
                    <td className="px-6 py-3.5 text-[#64748B] dark:text-slate-400">{skill.category}</td>
                    <td className="px-6 py-3.5 font-mono text-xs text-[#64748B] dark:text-slate-400">
                      {skill.display_order}
                    </td>
                    <td className="px-6 py-3.5">
                      <span
                        className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${
                          skill.is_enabled
                            ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300'
                            : 'bg-slate-100 text-[#64748B] dark:bg-slate-800 dark:text-slate-400'
                        }`}
                      >
                        {skill.is_enabled ? 'Enabled' : 'Disabled'}
                      </span>
                    </td>
                    <td className="px-6 py-3.5">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          type="button"
                          onClick={() => handleToggleEnabled(skill)}
                          title={skill.is_enabled ? 'Disable skill' : 'Enable skill'}
                          className="inline-flex items-center gap-1 rounded-lg border border-[#E2E8F0] px-2.5 py-1.5 text-xs font-medium text-[#0F172A] transition hover:bg-[#F8FAFC] dark:border-slate-700/80 dark:text-slate-200 dark:hover:bg-slate-800"
                        >
                          <Power className="h-3.5 w-3.5" aria-hidden="true" />
                          {skill.is_enabled ? 'Disable' : 'Enable'}
                        </button>
                        <button
                          type="button"
                          onClick={() => startEdit(skill)}
                          className="inline-flex items-center gap-1 rounded-lg border border-[#E2E8F0] px-2.5 py-1.5 text-xs font-medium text-[#0F172A] transition hover:bg-[#F8FAFC] dark:border-slate-700/80 dark:text-slate-200 dark:hover:bg-slate-800"
                        >
                          <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeleteTarget(skill)}
                          className="inline-flex items-center gap-1 rounded-lg border border-[#E2E8F0] px-2.5 py-1.5 text-xs font-medium text-red-600 transition hover:border-red-200 hover:bg-red-50 dark:border-slate-700/80 dark:text-rose-400 dark:hover:border-rose-500/40 dark:hover:bg-rose-500/10"
                        >
                          <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete skill?"
        message={
          deleteTarget
            ? `Are you sure you want to delete "${deleteTarget.name}" from ${deleteTarget.category}?`
            : ''
        }
        confirmLabel="Delete skill"
        loading={deleting}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
      />
    </div>
  );
}
