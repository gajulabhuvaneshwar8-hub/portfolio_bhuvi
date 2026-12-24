import { useEffect, useState } from 'react';
import BackgroundGrid from '../components/BackgroundGrid';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import HeroSection from '../components/portfolio/HeroSection';
import AboutSection from '../components/portfolio/AboutSection';
import SkillsSection from '../components/portfolio/SkillsSection';
import ProjectsSection from '../components/portfolio/ProjectsSection';
import CertificationsSection from '../components/portfolio/CertificationsSection';
import ResumeSection from '../components/portfolio/ResumeSection';
import ContactSection from '../components/portfolio/ContactSection';
import { apiRequest } from '../lib/api';

export default function PortfolioPage() {
  const [data, setData] = useState({
    profile: null,
    skills: [],
    projects: [],
    certifications: [],
    resume: null,
  });
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');

  useEffect(() => {
    let active = true;

    async function fetchPortfolio() {
      setLoading(true);
      setLoadError('');
      try {
        const result = await apiRequest('/api/portfolio', { method: 'GET' });
        if (!active) return;
        setData({
          profile: result?.profile || null,
          skills: Array.isArray(result?.skills) ? result.skills : [],
          projects: Array.isArray(result?.projects) ? result.projects : [],
          certifications: Array.isArray(result?.certifications) ? result.certifications : [],
          resume: result?.resume || null,
        });
      } catch (err) {
        if (!active) return;
        setLoadError(err.message || 'Unable to load portfolio data from server.');
      } finally {
        if (active) setLoading(false);
      }
    }

    fetchPortfolio();
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (data.profile?.full_name) {
      document.title = `${data.profile.full_name} — ${data.profile.title || 'AI/ML Engineer'}`;
    }
  }, [data.profile]);

  const enabledSkills = data.skills.filter((s) => s.is_enabled !== false);
  const featuredCount = data.projects.filter((p) => p.is_featured).length;

  return (
    <div className="relative min-h-screen overflow-x-clip text-[#0F172A] transition-colors dark:text-[#F8FAFC]">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-lg focus:bg-[#2563EB] focus:px-4 focus:py-2 focus:text-sm focus:font-medium focus:text-white dark:focus:bg-cyan-500 dark:focus:text-slate-950"
      >
        Skip to main content
      </a>
      <BackgroundGrid />
      <Navbar ownerName={data.profile?.full_name || 'Gajula Bhuvaneshwar'} />

      <main id="main-content">
        {loadError && (
          <div className="mx-auto mt-4 max-w-6xl px-4 sm:px-6 lg:px-8">
            <div
              role="alert"
              className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900 dark:border-amber-400/30 dark:bg-amber-500/10 dark:text-amber-200"
            >
              Unable to reach the backend API ({loadError}). Start the FastAPI server to load live
              skills, projects, certifications, and resume data.
            </div>
          </div>
        )}

        <HeroSection
          profile={data.profile}
          resume={data.resume}
          featuredCount={featuredCount}
          skillCount={enabledSkills.length}
        />
        <AboutSection profile={data.profile} />
        <SkillsSection skills={enabledSkills} loading={loading} />
        <ProjectsSection projects={data.projects} loading={loading} />
        <CertificationsSection certifications={data.certifications} loading={loading} />
        <ResumeSection
          resume={data.resume}
          profile={data.profile}
          skills={enabledSkills}
          projects={data.projects}
          certifications={data.certifications}
          loading={loading}
        />
        <ContactSection profile={data.profile} />
      </main>

      <Footer profile={data.profile} />
    </div>
  );
}
