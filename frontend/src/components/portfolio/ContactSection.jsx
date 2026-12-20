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
    // Clear existing errors as the user fixes them (per Modern Web Guidance)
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

  return (
    <section id="contact" className="border-t border-[#E2E8F0] py-20 sm:py-24">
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
                  className="flex items-center gap-3.5 rounded-xl border border-[#E2E8F0] bg-white p-4 shadow-card transition hover:border-[#CBD5E1]"
                >
                  <span className="flex h-10 w-10 items-center justify-center rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] text-[#2563EB]">
                    <Mail className="h-4 w-4" aria-hidden="true" />
                  </span>
                  <div className="min-w-0">
                    <p className="text-xs font-medium text-[#64748B]">Email</p>
                    <p className="truncate text-sm font-semibold text-[#0F172A]">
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
                  className="flex items-center gap-3.5 rounded-xl border border-[#E2E8F0] bg-white p-4 shadow-card transition hover:border-[#CBD5E1]"
                >
                  <span className="flex h-10 w-10 items-center justify-center rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] text-[#2563EB]">
                    <Linkedin className="h-4 w-4" aria-hidden="true" />
                  </span>
                  <div className="min-w-0">
                    <p className="text-xs font-medium text-[#64748B]">LinkedIn</p>
                    <p className="truncate text-sm font-semibold text-[#0F172A]">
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
                  className="flex items-center gap-3.5 rounded-xl border border-[#E2E8F0] bg-white p-4 shadow-card transition hover:border-[#CBD5E1]"
                >
                  <span className="flex h-10 w-10 items-center justify-center rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] text-[#0F172A]">
                    <Github className="h-4 w-4" aria-hidden="true" />
                  </span>
                  <div className="min-w-0">
                    <p className="text-xs font-medium text-[#64748B]">GitHub</p>
                    <p className="truncate text-sm font-semibold text-[#0F172A]">
                      {profile.github_url}
                    </p>
                  </div>
                </a>
              )}

              {!profile?.email && !profile?.linkedin_url && !profile?.github_url && (
                <div className="rounded-xl border border-[#E2E8F0] bg-white p-4 text-sm text-[#64748B] shadow-card">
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
              className="rounded-2xl border border-[#E2E8F0] bg-white p-6 shadow-card sm:p-8"
            >
              <div className="grid gap-5 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="contact-name"
                    className="mb-1.5 block text-sm font-medium text-[#0F172A]"
                  >
                    Name <span className="text-red-600" aria-hidden="true">*</span>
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
                    className="min-h-[44px] w-full rounded-lg border border-[#E2E8F0] bg-white px-3.5 py-2.5 text-sm text-[#0F172A] transition placeholder:text-[#94A3B8] focus:border-[#2563EB] focus:outline-none"
                    placeholder="Your full name"
                  />
                  {touched.name && errors.name && (
                    <p id="contact-name-error" className="mt-1.5 text-xs text-red-600">
                      {errors.name}
                    </p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="contact-email"
                    className="mb-1.5 block text-sm font-medium text-[#0F172A]"
                  >
                    Email <span className="text-red-600" aria-hidden="true">*</span>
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
                    className="min-h-[44px] w-full rounded-lg border border-[#E2E8F0] bg-white px-3.5 py-2.5 text-sm text-[#0F172A] transition placeholder:text-[#94A3B8] focus:border-[#2563EB] focus:outline-none"
                    placeholder="you@example.com"
                  />
                  {touched.email && errors.email && (
                    <p id="contact-email-error" className="mt-1.5 text-xs text-red-600">
                      {errors.email}
                    </p>
                  )}
                </div>
              </div>

              <div className="mt-5">
                <label
                  htmlFor="contact-subject"
                  className="mb-1.5 block text-sm font-medium text-[#0F172A]"
                >
                  Subject <span className="text-red-600" aria-hidden="true">*</span>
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
                  className="min-h-[44px] w-full rounded-lg border border-[#E2E8F0] bg-white px-3.5 py-2.5 text-sm text-[#0F172A] transition placeholder:text-[#94A3B8] focus:border-[#2563EB] focus:outline-none"
                  placeholder="Internship opportunity / Project inquiry"
                />
                {touched.subject && errors.subject && (
                  <p id="contact-subject-error" className="mt-1.5 text-xs text-red-600">
                    {errors.subject}
                  </p>
                )}
              </div>

              <div className="mt-5">
                <label
                  htmlFor="contact-message"
                  className="mb-1.5 block text-sm font-medium text-[#0F172A]"
                >
                  Message <span className="text-red-600" aria-hidden="true">*</span>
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
                  className="w-full rounded-lg border border-[#E2E8F0] bg-white px-3.5 py-2.5 text-sm text-[#0F172A] transition placeholder:text-[#94A3B8] focus:border-[#2563EB] focus:outline-none"
                  placeholder="Share details about your role, project, or collaboration idea…"
                />
                {touched.message && errors.message && (
                  <p id="contact-message-error" className="mt-1.5 text-xs text-red-600">
                    {errors.message}
                  </p>
                )}
              </div>

              <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
                <div aria-live="polite" className="text-sm">
                  {submittedSuccess && (
                    <span className="inline-flex items-center gap-1.5 font-medium text-emerald-700">
                      <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                      Your message has been delivered.
                    </span>
                  )}
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-[#2563EB] px-5 py-2.5 text-sm font-medium text-white shadow-card transition hover:bg-[#1D4ED8] disabled:cursor-not-allowed disabled:opacity-60"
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
