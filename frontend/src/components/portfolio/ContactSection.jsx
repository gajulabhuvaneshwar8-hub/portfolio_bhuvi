import { useRef, useState } from 'react';
import { Github, Linkedin, Mail, Send, CheckCircle2 } from 'lucide-react';
import SectionHeading from '../SectionHeading';
import { apiRequest } from '../../lib/api';
import { useToast } from '../ToastContainer';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function ContactSection({ profile }) {
  const { showToast } = useToast();
  const [form, setForm] = useState({
    name: '',
    email: '',
    subject: '',
    message: '',
  });
  const [errors, setErrors] = useState({});
  const [touched, setTouched] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [submittedSuccess, setSubmittedSuccess] = useState(false);

  const nameRef = useRef(null);
  const emailRef = useRef(null);
  const subjectRef = useRef(null);
  const messageRef = useRef(null);

  const validateField = (field, value) => {
    const trimmed = value.trim();
    if (field === 'name') {
      if (!trimmed) return 'Please enter your name.';
      if (trimmed.length < 2) return 'Name must be at least 2 characters.';
      return '';
    }
    if (field === 'email') {
      if (!trimmed) return 'Please enter your email address.';
      if (!EMAIL_RE.test(trimmed)) return 'Please enter a valid email address.';
      return '';
    }
    if (field === 'subject') {
      if (!trimmed) return 'Please enter a subject.';
      if (trimmed.length < 3) return 'Subject must be at least 3 characters.';
      return '';
    }
    if (field === 'message') {
      if (!trimmed) return 'Please enter your message.';
      if (trimmed.length < 10) return 'Message must be at least 10 characters.';
      return '';
    }
    return '';
  };

  const handleChange = (field) => (e) => {
    const nextValue = e.target.value;
    setForm((prev) => ({ ...prev, [field]: nextValue }));
    setSubmittedSuccess(false);
    if (errors[field]) {
      const nextErr = validateField(field, nextValue);
      setErrors((prev) => ({ ...prev, [field]: nextErr }));
    }
  };

  const handleBlur = (field) => () => {
    setTouched((prev) => ({ ...prev, [field]: true }));
    const err = validateField(field, form[field]);
    setErrors((prev) => ({ ...prev, [field]: err }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const nextErrors = {
      name: validateField('name', form.name),
      email: validateField('email', form.email),
      subject: validateField('subject', form.subject),
      message: validateField('message', form.message),
    };
    setErrors(nextErrors);
    setTouched({ name: true, email: true, subject: true, message: true });

    const fieldOrder = [
      ['name', nameRef],
      ['email', emailRef],
      ['subject', subjectRef],
      ['message', messageRef],
    ];
    for (const [key, ref] of fieldOrder) {
      if (nextErrors[key]) {
        ref.current?.focus();
        return;
      }
    }

    setSubmitting(true);
    try {
      await apiRequest('/api/contact', {
        method: 'POST',
        body: JSON.stringify({
          name: form.name.trim(),
          email: form.email.trim(),
          subject: form.subject.trim(),
          message: form.message.trim(),
        }),
      });
      setForm({ name: '', email: '', subject: '', message: '' });
      setErrors({});
      setTouched({});
      setSubmittedSuccess(true);
      showToast('Message sent successfully. Thank you for reaching out!', 'success');
    } catch (err) {
      showToast(err.message || 'Unable to send message right now.', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const inputClasses =
    'min-h-[44px] w-full rounded-lg border border-[#E2E8F0] bg-white px-3.5 py-2.5 text-sm text-[#0F172A] transition placeholder:text-[#94A3B8] focus:border-[#2563EB] focus:outline-none dark:border-slate-700/80 dark:bg-slate-950/70 dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:border-cyan-400';

  return (
    <section
      id="contact"
      className="border-t border-[#E2E8F0] py-20 transition-colors dark:border-slate-800/80 sm:py-24"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="grid gap-12 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <SectionHeading
              eyebrow="Contact"
              title="Let's collaborate on AI/ML & software"
              description="Open to AI/ML engineering internships, research collaborations, and full-stack intelligent product builds."
            />

            <div className="mt-8 space-y-3">
              {profile?.email && (
                <a
                  href={`mailto:${profile.email}`}
                  className="lab-card flex items-center gap-3.5 rounded-xl p-4 transition hover:border-blue-300 dark:hover:border-cyan-400/40"
                >
                  <span className="flex h-10 w-10 items-center justify-center rounded-lg border border-[#E2E8F0] bg-[#EFF6FF] text-[#2563EB] dark:border-cyan-400/25 dark:bg-cyan-500/10 dark:text-cyan-300">
                    <Mail className="h-4 w-4" aria-hidden="true" />
                  </span>
                  <div className="min-w-0">
                    <p className="text-xs font-medium text-[#64748B] dark:text-slate-400">Email</p>
                    <p className="truncate text-sm font-semibold text-[#0F172A] dark:text-white">
                      {profile.email}
                    </p>
                  </div>
                </a>
              )}

              {profile?.linkedin_url && (
                <a
                  href={profile.linkedin_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="lab-card flex items-center gap-3.5 rounded-xl p-4 transition hover:border-blue-300 dark:hover:border-cyan-400/40"
                >
                  <span className="flex h-10 w-10 items-center justify-center rounded-lg border border-[#E2E8F0] bg-[#EFF6FF] text-[#2563EB] dark:border-cyan-400/25 dark:bg-cyan-500/10 dark:text-cyan-300">
                    <Linkedin className="h-4 w-4" aria-hidden="true" />
                  </span>
                  <div className="min-w-0">
                    <p className="text-xs font-medium text-[#64748B] dark:text-slate-400">
                      LinkedIn
                    </p>
                    <p className="truncate text-sm font-semibold text-[#0F172A] dark:text-white">
                      {profile.linkedin_url}
                    </p>
                  </div>
                </a>
              )}

              {profile?.github_url && (
                <a
                  href={profile.github_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="lab-card flex items-center gap-3.5 rounded-xl p-4 transition hover:border-blue-300 dark:hover:border-cyan-400/40"
                >
                  <span className="flex h-10 w-10 items-center justify-center rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] text-[#0F172A] dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100">
                    <Github className="h-4 w-4" aria-hidden="true" />
                  </span>
                  <div className="min-w-0">
                    <p className="text-xs font-medium text-[#64748B] dark:text-slate-400">
                      GitHub
                    </p>
                    <p className="truncate text-sm font-semibold text-[#0F172A] dark:text-white">
                      {profile.github_url}
                    </p>
                  </div>
                </a>
              )}

              {!profile?.email && !profile?.linkedin_url && !profile?.github_url && (
                <div className="lab-card rounded-xl p-4 text-sm text-[#64748B] dark:text-slate-400">
                  Use the contact form to send a direct message, or link Email, GitHub, and
                  LinkedIn profiles from the Admin Dashboard.
                </div>
              )}
            </div>
          </div>

          <div className="lg:col-span-7">
            <form
              noValidate
              onSubmit={handleSubmit}
              aria-label="Contact form"
              className="lab-card rounded-2xl p-6 sm:p-8"
            >
              <div className="grid gap-5 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="contact-name"
                    className="mb-1.5 block text-sm font-medium text-[#0F172A] dark:text-slate-200"
                  >
                    Name <span className="text-red-600 dark:text-rose-400" aria-hidden="true">*</span>
                  </label>
                  <input
                    ref={nameRef}
                    id="contact-name"
                    name="name"
                    type="text"
                    autoComplete="name"
                    enterKeyHint="next"
                    required
                    value={form.name}
                    onChange={handleChange('name')}
                    onBlur={handleBlur('name')}
                    aria-invalid={Boolean(touched.name && errors.name)}
                    aria-describedby={errors.name ? 'contact-name-error' : undefined}
                    className={inputClasses}
                    placeholder="Your full name"
                  />
                  {touched.name && errors.name && (
                    <p id="contact-name-error" className="mt-1.5 text-xs text-red-600 dark:text-rose-400">
                      {errors.name}
                    </p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="contact-email"
                    className="mb-1.5 block text-sm font-medium text-[#0F172A] dark:text-slate-200"
                  >
                    Email <span className="text-red-600 dark:text-rose-400" aria-hidden="true">*</span>
                  </label>
                  <input
                    ref={emailRef}
                    id="contact-email"
                    name="email"
                    type="email"
                    autoComplete="email"
                    spellCheck={false}
                    enterKeyHint="next"
                    required
                    value={form.email}
                    onChange={handleChange('email')}
                    onBlur={handleBlur('email')}
                    aria-invalid={Boolean(touched.email && errors.email)}
                    aria-describedby={errors.email ? 'contact-email-error' : undefined}
                    className={inputClasses}
                    placeholder="you@example.com"
                  />
                  {touched.email && errors.email && (
                    <p id="contact-email-error" className="mt-1.5 text-xs text-red-600 dark:text-rose-400">
                      {errors.email}
                    </p>
                  )}
                </div>
              </div>

              <div className="mt-5">
                <label
                  htmlFor="contact-subject"
                  className="mb-1.5 block text-sm font-medium text-[#0F172A] dark:text-slate-200"
                >
                  Subject <span className="text-red-600 dark:text-rose-400" aria-hidden="true">*</span>
                </label>
                <input
                  ref={subjectRef}
                  id="contact-subject"
                  name="subject"
                  type="text"
                  enterKeyHint="next"
                  required
                  value={form.subject}
                  onChange={handleChange('subject')}
                  onBlur={handleBlur('subject')}
                  aria-invalid={Boolean(touched.subject && errors.subject)}
                  aria-describedby={errors.subject ? 'contact-subject-error' : undefined}
                  className={inputClasses}
                  placeholder="Internship opportunity / Project inquiry"
                />
                {touched.subject && errors.subject && (
                  <p id="contact-subject-error" className="mt-1.5 text-xs text-red-600 dark:text-rose-400">
                    {errors.subject}
                  </p>
                )}
              </div>

              <div className="mt-5">
                <label
                  htmlFor="contact-message"
                  className="mb-1.5 block text-sm font-medium text-[#0F172A] dark:text-slate-200"
                >
                  Message <span className="text-red-600 dark:text-rose-400" aria-hidden="true">*</span>
                </label>
                <textarea
                  ref={messageRef}
                  id="contact-message"
                  name="message"
                  rows={5}
                  required
                  value={form.message}
                  onChange={handleChange('message')}
                  onBlur={handleBlur('message')}
                  aria-invalid={Boolean(touched.message && errors.message)}
                  aria-describedby={errors.message ? 'contact-message-error' : undefined}
                  className="w-full rounded-lg border border-[#E2E8F0] bg-white px-3.5 py-2.5 text-sm text-[#0F172A] transition placeholder:text-[#94A3B8] focus:border-[#2563EB] focus:outline-none dark:border-slate-700/80 dark:bg-slate-950/70 dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:border-cyan-400"
                  placeholder="Share details about your role, project, or collaboration idea…"
                />
                {touched.message && errors.message && (
                  <p id="contact-message-error" className="mt-1.5 text-xs text-red-600 dark:text-rose-400">
                    {errors.message}
                  </p>
                )}
              </div>

              <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
                <div aria-live="polite" className="text-sm">
                  {submittedSuccess && (
                    <span className="inline-flex items-center gap-1.5 font-medium text-emerald-700 dark:text-emerald-300">
                      <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                      Your message has been delivered.
                    </span>
                  )}
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-[#2563EB] px-5 py-2.5 text-sm font-medium text-white shadow-card transition hover:bg-[#1D4ED8] disabled:cursor-not-allowed disabled:opacity-60 dark:bg-gradient-to-r dark:from-blue-600 dark:to-cyan-500 dark:font-semibold dark:text-slate-950 dark:shadow-lab-glow dark:hover:brightness-110"
                >
                  <Send className="h-4 w-4" aria-hidden="true" />
                  {submitting ? 'Sending…' : 'Send Message'}
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </section>
  );
}
