'use client';

import Link from 'next/link';
import { useState, type FormEvent } from 'react';
import {
  ArrowLeft,
  Check,
  ExternalLink,
  Eye,
  EyeOff,
  FolderKanban,
  Plus,
  Save,
  Trash2,
} from 'lucide-react';
import { usePortfolio, type Project } from '@/context/PortfolioContext';
import ExperienceEditor from '@/components/admin/ExperienceEditor';

const vectorTypes: NonNullable<Project['vectorType']>[] = [
  'divi-erp',
  'field-management',
  'vos-sync',
  'industrial-distribution',
  'mmpa-erp',
  'ai-intelligence',
  'talent-intelligence',
];

const inputClassName =
  'w-full rounded-xl border border-white/10 bg-slate-950/70 px-4 py-3 text-sm text-white outline-none transition-colors placeholder:text-slate-600 focus:border-cyan-400/60';

function createEmptyProject(): Project {
  return {
    title: '',
    description: '',
    tags: [],
    liveUrl: '',
    githubUrl: '',
    category: '',
    vectorType: 'divi-erp',
    imageUrl: '',
    images: [],
    metrics: [],
    features: [],
    featured: false,
  };
}

function parseLines(value: string) {
  return value.split('\n').map((item) => item.trim()).filter(Boolean);
}

export default function AdminPage() {
  const { data, updateData } = usePortfolio();
  const [selectedIndex, setSelectedIndex] = useState<number | null>(
    data.projects.length ? 0 : null,
  );
  const [draft, setDraft] = useState<Project>(
    () => data.projects[0] ?? createEmptyProject(),
  );
  const [notice, setNotice] = useState('');
  const [activeSection, setActiveSection] = useState<'projects' | 'experience'>('projects');

  const updateDraft = <K extends keyof Project>(field: K, value: Project[K]) => {
    setDraft((current) => ({ ...current, [field]: value }));
    setNotice('');
  };

  const selectProject = (index: number) => {
    setSelectedIndex(index);
    setDraft(data.projects[index]);
    setNotice('');
  };

  const startNewProject = () => {
    setSelectedIndex(null);
    setDraft(createEmptyProject());
    setNotice('');
  };

  const saveProject = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const title = draft.title.trim();
    if (!title) {
      setNotice('A project title is required.');
      return;
    }

    const project = { ...draft, title };
    const projects = [...data.projects];
    if (selectedIndex === null) {
      projects.push(project);
      setSelectedIndex(projects.length - 1);
    } else {
      projects[selectedIndex] = project;
    }

    updateData({ projects });
    setDraft(project);
    setNotice('Project saved in this browser.');
  };

  const deleteProject = () => {
    if (selectedIndex === null) return;
    const project = data.projects[selectedIndex];
    if (!window.confirm(`Delete "${project.title}"? This cannot be undone.`)) {
      return;
    }

    const projects = data.projects.filter((_, index) => index !== selectedIndex);
    updateData({ projects });
    if (projects.length) {
      const nextIndex = Math.min(selectedIndex, projects.length - 1);
      setSelectedIndex(nextIndex);
      setDraft(projects[nextIndex]);
    } else {
      setSelectedIndex(null);
      setDraft(createEmptyProject());
    }
    setNotice('Project deleted from this browser.');
  };

  return (
    <main className="min-h-screen bg-zinc-950 px-4 py-8 text-white sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl">
        <header className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div>
            <Link
              href="/"
              className="mb-5 inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-400 transition-colors hover:text-cyan-300"
            >
              <ArrowLeft size={14} /> Back to portfolio
            </Link>
            <h1 className="text-3xl font-black uppercase tracking-tight sm:text-4xl">
              Portfolio <span className="text-cyan-400">Admin</span>
            </h1>
            <p className="mt-2 text-sm text-slate-400">
              Manage the projects and work experience shown on your portfolio.
            </p>
          </div>
          <Link
            href="/projects"
            className="inline-flex items-center gap-2 rounded-xl border border-white/10 bg-white/5 px-4 py-2.5 text-xs font-bold uppercase tracking-wider text-slate-300 transition-colors hover:border-cyan-400/40 hover:text-cyan-300"
          >
            Preview projects <ExternalLink size={14} />
          </Link>
        </header>

        <aside className="mb-8 rounded-2xl border border-amber-400/20 bg-amber-400/5 p-4 text-sm leading-relaxed text-amber-100/80">
          <strong className="text-amber-200">Browser-only editor:</strong> this
          page has no password protection, and saves only to this browser&apos;s
          local storage. Changes won&apos;t appear for other visitors or on your
          live site. Publishing shared changes requires a secured CMS or backend.
        </aside>

        <nav className="mb-6 flex flex-wrap gap-2" aria-label="Portfolio admin sections">
          <button
            type="button"
            aria-pressed={activeSection === 'projects'}
            onClick={() => setActiveSection('projects')}
            className={`inline-flex items-center gap-2 rounded-xl border px-4 py-3 text-xs font-black uppercase tracking-wider transition-colors ${
              activeSection === 'projects'
                ? 'border-cyan-400/40 bg-cyan-400/10 text-cyan-300'
                : 'border-white/10 bg-slate-900/50 text-slate-400 hover:text-white'
            }`}
          >
            <FolderKanban size={15} /> Projects
          </button>
          <button
            type="button"
            aria-pressed={activeSection === 'experience'}
            onClick={() => setActiveSection('experience')}
            className={`rounded-xl border px-4 py-3 text-xs font-black uppercase tracking-wider transition-colors ${
              activeSection === 'experience'
                ? 'border-cyan-400/40 bg-cyan-400/10 text-cyan-300'
                : 'border-white/10 bg-slate-900/50 text-slate-400 hover:text-white'
            }`}
          >
            Work experience
          </button>
        </nav>

        <div className={activeSection === 'projects' ? 'grid gap-6 lg:grid-cols-[320px_minmax(0,1fr)]' : 'hidden'}>
          <section className="h-fit rounded-2xl border border-white/10 bg-slate-900/50 p-4">
            <div className="mb-4 flex items-center justify-between gap-3">
              <div>
                <h2 className="font-bold text-white">Your projects</h2>
                <p className="mt-1 text-xs text-slate-500">
                  {data.projects.length} total
                </p>
              </div>
              <button
                type="button"
                onClick={startNewProject}
                className="inline-flex items-center gap-1.5 rounded-lg bg-cyan-400 px-3 py-2 text-xs font-black uppercase tracking-wide text-slate-950 transition-colors hover:bg-cyan-300"
              >
                <Plus size={14} /> Add
              </button>
            </div>
            <div className="space-y-2">
              {data.projects.map((project, index) => (
                <button
                  type="button"
                  key={`${project.title}-${index}`}
                  onClick={() => selectProject(index)}
                  className={`flex w-full items-start gap-3 rounded-xl border p-3 text-left transition-colors ${
                    selectedIndex === index
                      ? 'border-cyan-400/40 bg-cyan-400/10'
                      : 'border-white/5 bg-slate-950/40 hover:border-white/15'
                  }`}
                >
                  {project.featured ? (
                    <Eye size={15} className="mt-0.5 shrink-0 text-cyan-300" />
                  ) : (
                    <EyeOff size={15} className="mt-0.5 shrink-0 text-slate-600" />
                  )}
                  <span className="min-w-0">
                    <span className="block truncate text-sm font-bold text-slate-100">
                      {project.title || 'Untitled project'}
                    </span>
                    <span className="mt-1 block text-xs text-slate-500">
                      {project.featured ? 'Featured' : 'Not featured'}
                    </span>
                  </span>
                </button>
              ))}
              {data.projects.length === 0 && (
                <p className="rounded-xl border border-dashed border-white/10 p-4 text-sm text-slate-500">
                  No projects yet. Add one to get started.
                </p>
              )}
            </div>
          </section>

          <form
            onSubmit={saveProject}
            className="rounded-2xl border border-white/10 bg-slate-900/50 p-5 sm:p-7"
          >
            <div className="mb-6 flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-5">
              <div>
                <p className="text-[10px] font-black uppercase tracking-[0.2em] text-cyan-400">
                  {selectedIndex === null ? 'New entry' : 'Edit entry'}
                </p>
                <h2 className="mt-1 text-xl font-black uppercase tracking-tight">
                  {draft.title || 'Project details'}
                </h2>
              </div>
              {selectedIndex !== null && (
                <button
                  type="button"
                  onClick={deleteProject}
                  className="inline-flex items-center gap-2 rounded-lg border border-rose-400/20 px-3 py-2 text-xs font-bold uppercase tracking-wide text-rose-300 transition-colors hover:bg-rose-400/10"
                >
                  <Trash2 size={14} /> Delete
                </button>
              )}
            </div>

            <div className="grid gap-5 sm:grid-cols-2">
              <label className="sm:col-span-2">
                <span className="mb-2 block text-xs font-bold uppercase tracking-wider text-slate-400">
                  Project title *
                </span>
                <input
                  required
                  value={draft.title}
                  onChange={(event) => updateDraft('title', event.target.value)}
                  className={inputClassName}
                  placeholder="Project name"
                />
              </label>

              <label className="sm:col-span-2">
                <span className="mb-2 block text-xs font-bold uppercase tracking-wider text-slate-400">
                  Description
                </span>
                <textarea
                  rows={4}
                  value={draft.description}
                  onChange={(event) => updateDraft('description', event.target.value)}
                  className={inputClassName}
                  placeholder="What does this project do?"
                />
              </label>

              <label>
                <span className="mb-2 block text-xs font-bold uppercase tracking-wider text-slate-400">
                  Category
                </span>
                <input
                  value={draft.category ?? ''}
                  onChange={(event) => updateDraft('category', event.target.value)}
                  className={inputClassName}
                  placeholder="ERP Systems"
                />
              </label>

              <label>
                <span className="mb-2 block text-xs font-bold uppercase tracking-wider text-slate-400">
                  Project graphic
                </span>
                <select
                  value={draft.vectorType ?? 'divi-erp'}
                  onChange={(event) => {
                    const vectorType = vectorTypes.find((type) => type === event.target.value);
                    if (vectorType) updateDraft('vectorType', vectorType);
                  }}
                  className={inputClassName}
                >
                  {vectorTypes.map((type) => (
                    <option key={type} value={type}>
                      {type}
                    </option>
                  ))}
                </select>
              </label>

              <label>
                <span className="mb-2 block text-xs font-bold uppercase tracking-wider text-slate-400">
                  Live project URL
                </span>
                <input
                  type="url"
                  value={draft.liveUrl}
                  onChange={(event) => updateDraft('liveUrl', event.target.value)}
                  className={inputClassName}
                  placeholder="https://example.com"
                />
              </label>

              <label>
                <span className="mb-2 block text-xs font-bold uppercase tracking-wider text-slate-400">
                  GitHub URL
                </span>
                <input
                  type="url"
                  value={draft.githubUrl}
                  onChange={(event) => updateDraft('githubUrl', event.target.value)}
                  className={inputClassName}
                  placeholder="https://github.com/..."
                />
              </label>

              <label className="sm:col-span-2">
                <span className="mb-2 block text-xs font-bold uppercase tracking-wider text-slate-400">
                  Main image URL
                </span>
                <input
                  value={draft.imageUrl ?? ''}
                  onChange={(event) => updateDraft('imageUrl', event.target.value)}
                  className={inputClassName}
                  placeholder="/images/projects/screenshot.png"
                />
              </label>

              <label className="sm:col-span-2">
                <span className="mb-2 block text-xs font-bold uppercase tracking-wider text-slate-400">
                  Gallery image URLs (one per line)
                </span>
                <textarea
                  rows={3}
                  value={(draft.images ?? []).join('\n')}
                  onChange={(event) => updateDraft('images', parseLines(event.target.value))}
                  className={inputClassName}
                  placeholder="/images/projects/screenshot-1.png"
                />
              </label>

              <label>
                <span className="mb-2 block text-xs font-bold uppercase tracking-wider text-slate-400">
                  Technologies (comma-separated)
                </span>
                <textarea
                  rows={3}
                  value={draft.tags.join(', ')}
                  onChange={(event) =>
                    updateDraft(
                      'tags',
                      event.target.value.split(',').map((tag) => tag.trim()).filter(Boolean),
                    )
                  }
                  className={inputClassName}
                  placeholder="Next.js, TypeScript"
                />
              </label>

              <label>
                <span className="mb-2 block text-xs font-bold uppercase tracking-wider text-slate-400">
                  Metrics (one per line)
                </span>
                <textarea
                  rows={3}
                  value={(draft.metrics ?? []).join('\n')}
                  onChange={(event) => updateDraft('metrics', parseLines(event.target.value))}
                  className={inputClassName}
                  placeholder="Live inventory tracking"
                />
              </label>

              <label className="sm:col-span-2">
                <span className="mb-2 block text-xs font-bold uppercase tracking-wider text-slate-400">
                  Features (one per line)
                </span>
                <textarea
                  rows={4}
                  value={(draft.features ?? []).join('\n')}
                  onChange={(event) => updateDraft('features', parseLines(event.target.value))}
                  className={inputClassName}
                  placeholder="Describe a key feature"
                />
              </label>

              <label className="sm:col-span-2 flex cursor-pointer items-center gap-3 rounded-xl border border-white/10 bg-slate-950/50 p-4">
                <input
                  type="checkbox"
                  checked={Boolean(draft.featured)}
                  onChange={(event) => updateDraft('featured', event.target.checked)}
                  className="h-4 w-4 accent-cyan-400"
                />
                <span>
                  <span className="block text-sm font-bold text-white">
                    Feature on homepage
                  </span>
                  <span className="mt-1 block text-xs text-slate-500">
                    The first three featured projects are shown there.
                  </span>
                </span>
              </label>
            </div>

            <div className="mt-7 flex flex-wrap items-center justify-between gap-4 border-t border-white/10 pt-5">
              <p role="status" className="text-sm text-cyan-300">
                {notice}
              </p>
              <button
                type="submit"
                className="inline-flex items-center gap-2 rounded-xl bg-cyan-400 px-5 py-3 text-xs font-black uppercase tracking-wider text-slate-950 transition-colors hover:bg-cyan-300"
              >
                {notice.startsWith('Project saved') ? <Check size={15} /> : <Save size={15} />}
                {selectedIndex === null ? 'Add project' : 'Save project'}
              </button>
            </div>
          </form>
        </div>
        <div className={activeSection === 'experience' ? 'block' : 'hidden'}>
          <ExperienceEditor />
        </div>
      </div>
    </main>
  );
}
