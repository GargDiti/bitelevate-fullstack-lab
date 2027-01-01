'use client';

import { useState, type FormEvent } from 'react';

export type ProjectSummary = {
  id: string;
  name: string;
  client_name: string | null;
};

type CreateProjectModalProps = {
  isOpen: boolean;
  onClose: () => void;
  onProjectCreated: (project: ProjectSummary) => void;
};

const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:8000/api/v1';
const PROJECTS_API_URL = `${API_BASE_URL.replace(/\/$/, '')}/projects`;

export default function CreateProjectModal({
  isOpen,
  onClose,
  onProjectCreated,
}: CreateProjectModalProps) {
  const [projectName, setProjectName] = useState('');
  const [clientName, setClientName] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  function closeModal() {
    setProjectName('');
    setClientName('');
    setErrorMessage('');
    onClose();
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const trimmedProjectName = projectName.trim();
    const trimmedClientName = clientName.trim();

    if (!trimmedProjectName || !trimmedClientName) {
      setErrorMessage('Enter both a project name and a client name.');
      return;
    }

    setIsSaving(true);
    setErrorMessage('');

    try {
      const response = await fetch(PROJECTS_API_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          project_name: trimmedProjectName,
          client_name: trimmedClientName,
        }),
      });

      if (!response.ok) {
        const error: { detail?: string } = await response.json();
        throw new Error(error.detail || 'Project creation failed.');
      }

      const createdProject: ProjectSummary = await response.json();
      onProjectCreated(createdProject);
      setProjectName('');
      setClientName('');
      onClose();
    } catch (error) {
      setErrorMessage(
        error instanceof Error ? error.message : 'Unable to create the project.',
      );
    } finally {
      setIsSaving(false);
    }
  }

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 p-4">
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="create-project-title"
        className="w-full max-w-lg rounded-2xl border border-slate-700 bg-slate-900 p-6 shadow-2xl sm:p-8"
      >
        <h2 id="create-project-title" className="text-xl font-bold text-slate-100">
          Create project
        </h2>
        <p className="mt-1 text-sm text-slate-400">
          Add a project and the client it belongs to.
        </p>

        <form onSubmit={handleSubmit} className="mt-6 space-y-5">
          <div>
            <label htmlFor="project-name" className="mb-1.5 block text-sm font-medium text-slate-300">
              Project Name
            </label>
            <input
              id="project-name"
              type="text"
              value={projectName}
              onChange={(event) => setProjectName(event.target.value)}
              placeholder="Website Redesign"
              required
              disabled={isSaving}
              className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2.5 text-sm text-slate-100 placeholder:text-slate-500 focus:border-purple-500 focus:outline-none disabled:opacity-60"
            />
          </div>

          <div>
            <label htmlFor="client-name" className="mb-1.5 block text-sm font-medium text-slate-300">
              Client Name
            </label>
            <input
              id="client-name"
              type="text"
              value={clientName}
              onChange={(event) => setClientName(event.target.value)}
              placeholder="ABC Technologies"
              required
              disabled={isSaving}
              className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2.5 text-sm text-slate-100 placeholder:text-slate-500 focus:border-purple-500 focus:outline-none disabled:opacity-60"
            />
          </div>

          {errorMessage && (
            <p role="alert" className="text-sm text-red-400">
              {errorMessage}
            </p>
          )}

          <div className="flex flex-col-reverse gap-3 pt-1 sm:flex-row sm:justify-end">
            <button
              type="button"
              onClick={closeModal}
              disabled={isSaving}
              className="rounded-lg border border-slate-700 px-4 py-2.5 text-sm font-semibold text-slate-300 transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-60"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSaving || !projectName.trim() || !clientName.trim()}
              className="rounded-lg bg-purple-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-purple-500 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isSaving ? 'Saving…' : 'Save Project'}
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}
