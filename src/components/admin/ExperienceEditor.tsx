'use client';

import { useState, type FormEvent } from 'react';
import { Save, Trash2 } from 'lucide-react';
import { usePortfolio, type Experience } from '@/context/PortfolioContext';

const inputClassName =
  'w-full rounded-xl border border-white/10 bg-slate-950/70 px-4 py-3 text-sm text-white outline-none transition-colors placeholder:text-slate-600 focus:border-cyan-400/60';

function createEmptyExperience(): Experience {
  return {
    role: '',
    company: '',
    location: '',
    date: '',
    category: 'IT',
    description: [],
  };
}

function parseLines(value: string) {
  return value.split('\n').map((item) => item.trim()).filter(Boolean);
}

export default function ExperienceEditor() {
  const { data, updateData } = usePortfolio();
  const [selectedIndex, setSelectedIndex] = useState<number | null>(
    data.experiences.length ? 0 : null,
  );
  const [draft, setDraft] = useState<Experience>(
    () => data.experiences[0] ?? createEmptyExperience(),
  );
  const [notice, setNotice] = useState('');

  const updateDraft = <K extends keyof Experience>(field: K, value: Experience[K]) => {
    setDraft((current) => ({ ...current, [field]: value }));
    setNotice('');
  };

  const selectExperience = (index: number) => {
    setSelectedIndex(index);
    setDraft(data.experiences[index]);
    setNotice('');
  };

  const startNewExperience = () => {
    setSelectedIndex(null);
    setDraft(createEmptyExperience());
    setNotice('');
  };

  const saveExperience = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const role = draft.role.trim();
    const company = draft.company.trim();
    if (!role || !company) {
      setNotice('Role and company are required.');
      return;
    }

    const experience = { ...draft, role, company };
    const experiences = [...data.experiences];
    if (selectedIndex === null) {
      experiences.push(experience);
      setSelectedIndex(experiences.length - 1);
    } else {
      experiences[selectedIndex] = experience;
    }

    updateData({ experiences });
    setDraft(experience);
    setNotice('Work experience saved in this browser.');
  };

  const deleteExperience = () => {
    if (selectedIndex === null) return;
    const experience = data.experiences[selectedIndex];
    if (!window.confirm(`Delete "${experience.role} at ${experience.company}"? This cannot be undone.`)) {
      return;
    }

    const experiences = data.experiences.filter((_, index) => index !== selectedIndex);
    updateData({ experiences });
    if (experiences.length) {
      const nextIndex = Math.min(selectedIndex, experiences.length - 1);
      setSelectedIndex(nextIndex);
      setDraft(experiences[nextIndex]);
    } else {
      setSelectedIndex(null);
      setDraft(createEmptyExperience());
    }
    setNotice('Work experience deleted from this browser.');
  };

  return (
    <div className="grid gap-6 lg:grid-cols-[320px_minmax(0,1fr)]">
      <section className="h-fit rounded-2xl border border-white/10 bg-slate-900/50 p-4">
        <div className="mb-4 flex items-center justify-between gap-3">
          <div>
            <h2 className="font-bold text-white">Work experience</h2>
            <p className="mt-1 text-xs text-slate-500">{data.experiences.length} total</p>
          </div>
          <button
            type="button"
            onClick={startNewExperience}
            className="rounded-lg bg-cyan-400 px-3 py-2 text-xs font-black uppercase tracking-wide text-slate-950 transition-colors hover:bg-cyan-300"
          >
            Add
          </button>
        </div>
        <div className="space-y-2">
          {data.experiences.map((experience, index) => (
            <button
              type="button"
              key={`${experience.role}-${experience.company}-${index}`}
              onClick={() => selectExperience(index)}
              className={`w-full rounded-xl border p-3 text-left transition-colors ${
                selectedIndex === index
                  ? 'border-cyan-400/40 bg-cyan-400/10'
                  : 'border-white/5 bg-slate-950/40 hover:border-white/15'
              }`}
            >
              <span className="block truncate text-sm font-bold text-slate-100">
                {experience.role || 'Untitled role'}
              </span>
              <span className="mt-1 block truncate text-xs text-slate-400">
                {experience.company}
              </span>
              <span className="mt-1 block text-xs text-slate-500">
                {experience.category} · {experience.date}
              </span>
            </button>
          ))}
          {data.experiences.length === 0 && (
            <p className="rounded-xl border border-dashed border-white/10 p-4 text-sm text-slate-500">
              No work experience yet. Add an entry to get started.
            </p>
          )}
        </div>
      </section>

      <form
        onSubmit={saveExperience}
        className="rounded-2xl border border-white/10 bg-slate-900/50 p-5 sm:p-7"
      >
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-5">
          <div>
            <p className="text-[10px] font-black uppercase tracking-[0.2em] text-cyan-400">
              {selectedIndex === null ? 'New entry' : 'Edit entry'}
            </p>
            <h2 className="mt-1 text-xl font-black uppercase tracking-tight">
              {draft.role || 'Work experience details'}
            </h2>
          </div>
          {selectedIndex !== null && (
            <button
              type="button"
              onClick={deleteExperience}
              className="inline-flex items-center gap-2 rounded-lg border border-rose-400/20 px-3 py-2 text-xs font-bold uppercase tracking-wide text-rose-300 transition-colors hover:bg-rose-400/10"
            >
              <Trash2 size={14} /> Delete
            </button>
          )}
        </div>

        <div className="grid gap-5 sm:grid-cols-2">
          <label>
            <span className="mb-2 block text-xs font-bold uppercase tracking-wider text-slate-400">
              Job title *
            </span>
            <input
              required
              value={draft.role}
              onChange={(event) => updateDraft('role', event.target.value)}
              className={inputClassName}
              placeholder="Senior Full Stack Web Developer"
            />
          </label>

          <label>
            <span className="mb-2 block text-xs font-bold uppercase tracking-wider text-slate-400">
              Company *
            </span>
            <input
              required
              value={draft.company}
              onChange={(event) => updateDraft('company', event.target.value)}
              className={inputClassName}
              placeholder="Company name"
            />
          </label>

          <label>
            <span className="mb-2 block text-xs font-bold uppercase tracking-wider text-slate-400">
              Location
            </span>
            <input
              value={draft.location ?? ''}
              onChange={(event) => updateDraft('location', event.target.value)}
              className={inputClassName}
              placeholder="City, Country"
            />
          </label>

          <label>
            <span className="mb-2 block text-xs font-bold uppercase tracking-wider text-slate-400">
              Dates
            </span>
            <input
              value={draft.date}
              onChange={(event) => updateDraft('date', event.target.value)}
              className={inputClassName}
              placeholder="January 2024 - Present"
            />
          </label>

          <label>
            <span className="mb-2 block text-xs font-bold uppercase tracking-wider text-slate-400">
              Category
            </span>
            <select
              value={draft.category}
              onChange={(event) => {
                if (event.target.value === 'IT' || event.target.value === 'VA') {
                  updateDraft('category', event.target.value);
                }
              }}
              className={inputClassName}
            >
              <option value="IT">IT & Development</option>
              <option value="VA">Virtual Assistant</option>
            </select>
          </label>

          <label className="sm:col-span-2">
            <span className="mb-2 block text-xs font-bold uppercase tracking-wider text-slate-400">
              Responsibilities and achievements (one per line)
            </span>
            <textarea
              rows={8}
              value={
                Array.isArray(draft.description)
                  ? draft.description.join('\n')
                  : draft.description
              }
              onChange={(event) => updateDraft('description', parseLines(event.target.value))}
              className={inputClassName}
              placeholder="Describe an accomplishment or responsibility"
            />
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
            <Save size={15} />
            {selectedIndex === null ? 'Add experience' : 'Save experience'}
          </button>
        </div>
      </form>
    </div>
  );
}
