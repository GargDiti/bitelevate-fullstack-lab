'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { Kanban, FolderKanban, CheckCircle2, Clock, Plus, LayoutGrid } from 'lucide-react';
import CreateProjectModal, { type ProjectSummary } from '@/components/CreateProjectModal';

type ApiStatus = 'checking' | 'connected' | 'disconnected';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:8000/api/v1';
const API_HEALTH_URL = new URL(
  '/health',
  API_BASE_URL,
).toString();
const PROJECTS_API_URL = `${API_BASE_URL.replace(/\/$/, '')}/projects`;

const API_STATUS_STYLES: Record<ApiStatus, { backgroundColor: string; borderColor: string; color: string }> = {
  checking: { backgroundColor: '#0f172a', borderColor: '#334155', color: '#94a3b8' },
  connected: { backgroundColor: '#022c22', borderColor: '#065f46', color: '#34d399' },
  disconnected: { backgroundColor: '#450a0a', borderColor: '#991b1b', color: '#f87171' },
};

const API_STATUS_DOT_COLORS: Record<ApiStatus, string> = {
  checking: '#94a3b8',
  connected: '#34d399',
  disconnected: '#f87171',
};

export default function FullstackDashboard() {
  const [projects, setProjects] = useState<ProjectSummary[]>([]);
  const [isLoadingProjects, setIsLoadingProjects] = useState(true);
  const [projectsError, setProjectsError] = useState('');
  const [isCreateProjectModalOpen, setIsCreateProjectModalOpen] = useState(false);
  const [tasks, setTasks] = useState([
    { id: '1', title: 'Implement JWT Auth Endpoint', status: 'DONE', project: 'Backend API' },
    { id: '2', title: 'Design Kanban Task Board UI', status: 'IN_PROGRESS', project: 'Frontend App' },
    { id: '3', title: 'Docker Compose Postgres Setup', status: 'TODO', project: 'DevOps & Infra' },
  ]);

  const [newTaskTitle, setNewTaskTitle] = useState('');
  const [apiStatus, setApiStatus] = useState<ApiStatus>('checking');

  useEffect(() => {
    let isActive = true;

    async function loadProjects() {
      try {
        const response = await fetch(PROJECTS_API_URL);
        if (!response.ok) {
          throw new Error(`Unable to load projects (${response.status}).`);
        }

        const projectList: ProjectSummary[] = await response.json();
        if (isActive) setProjects(projectList);
      } catch (error) {
        console.error('Error loading projects:', error);
        if (isActive) {
          setProjectsError(error instanceof Error ? error.message : 'Unable to load projects.');
        }
      } finally {
        if (isActive) setIsLoadingProjects(false);
      }
    }

    loadProjects();
    return () => {
      isActive = false;
    };
  }, []);

  function addTask(e: React.FormEvent) {
    e.preventDefault();
    if (!newTaskTitle.trim()) return;
    setTasks([...tasks, { id: String(Date.now()), title: newTaskTitle, status: 'TODO', project: 'Frontend App' }]);
    setNewTaskTitle('');
  }

  useEffect(() => {
    let isActive = true;

    async function checkBackendStatus() {
      try {
        const response = await fetch(API_HEALTH_URL);
        if (!response.ok) {
          if (isActive) setApiStatus('disconnected');
          return;
        }

        const data: { status?: string } = await response.json();
        if (isActive) {
          setApiStatus(data.status === 'ok' ? 'connected' : 'disconnected');
        }
      } catch (error) {
        console.error('Error checking backend status:', error);
        if (isActive) setApiStatus('disconnected');
      }
    }

    checkBackendStatus();
    const intervalId = window.setInterval(checkBackendStatus, 5000);

    return () => {
      isActive = false;
      window.clearInterval(intervalId);
    };
  }, []);

  return (
    <div className="min-h-screen bg-slate-950 flex flex-col">
      <header className="h-16 border-b border-slate-800 bg-slate-900 px-6 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-purple-600 flex items-center justify-center font-bold text-white">
            <Kanban className="w-5 h-5" />
          </div>
          <h1 className="font-bold text-slate-100 text-lg">SprintPulse SaaS</h1>
        </div>
        <div className="flex items-center gap-3">
          <span className="text-xs bg-purple-950 text-purple-400 border border-purple-800 px-3 py-1 rounded-full font-medium">
            Acme Global Workspace
          </span>
        </div>
      </header>

      <main className="flex-1 p-6 max-w-7xl w-full mx-auto space-y-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-2xl font-bold text-slate-100">Projects & Kanban Board</h2>
            <p className="text-sm text-slate-400">Fullstack integration connecting Next.js frontend to FastAPI backend.</p>
          </div>
          <button
            type="button"
            onClick={() => setIsCreateProjectModalOpen(true)}
            className="inline-flex items-center justify-center gap-2 rounded-lg bg-purple-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-purple-500"
          >
            <Plus className="h-4 w-4" />
            Add Project
          </button>
        </div>

        <section className="rounded-xl border border-slate-800 bg-slate-900 p-4 sm:p-5" aria-labelledby="projects-heading">
          <div className="mb-4 flex items-center gap-2 border-b border-slate-800 pb-3">
            <FolderKanban className="h-5 w-5 text-purple-400" />
            <h3 id="projects-heading" className="font-semibold text-slate-200">Projects</h3>
            <span className="text-xs text-slate-500">({projects.length})</span>
          </div>

          {isLoadingProjects ? (
            <p className="text-sm text-slate-400" role="status">Loading projects…</p>
          ) : projectsError ? (
            <p className="text-sm text-red-400" role="alert">{projectsError}</p>
          ) : projects.length === 0 ? (
            <p className="text-sm text-slate-400">No projects yet. Add a project to get started.</p>
          ) : (
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {projects.map((project) => (
                <article key={project.id} className="rounded-lg border border-slate-800 bg-slate-950 p-4">
                  <h4 className="font-medium text-slate-100">{project.name}</h4>
                  <p className="mt-1 text-sm text-slate-400">{project.client_name ?? 'No client specified'}</p>
                </article>
              ))}
            </div>
          )}
        </section>

        <form onSubmit={addTask} className="flex gap-3 bg-slate-900 border border-slate-800 p-4 rounded-xl">
          <input
            type="text"
            placeholder="Add new task title..."
            value={newTaskTitle}
            onChange={(e) => setNewTaskTitle(e.target.value)}
            className="flex-1 bg-slate-950 border border-slate-800 rounded-lg px-4 py-2 text-sm text-slate-100 focus:outline-none focus:border-purple-500"
          />
          <button type="submit" className="bg-purple-600 hover:bg-purple-500 text-white font-semibold px-4 py-2 rounded-lg text-sm flex items-center gap-2 transition">
            <Plus className="w-4 h-4" />
            Add Task
          </button>
        </form>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-slate-900/80 border border-slate-800 rounded-xl p-4">
            <div className="flex items-center justify-between mb-4 border-b border-slate-800 pb-2">
              <h3 className="font-semibold text-slate-300 text-sm flex items-center gap-2">
                <Clock className="w-4 h-4 text-amber-400" />
                To Do ({tasks.filter(t => t.status === 'TODO').length})
              </h3>
            </div>
            <div className="space-y-3">
              {tasks.filter(t => t.status === 'TODO').map(task => (
                <div key={task.id} className="bg-slate-950 border border-slate-800 p-3 rounded-lg text-sm text-slate-200">
                  <p className="font-medium">{task.title}</p>
                  <span className="text-xs text-slate-500 mt-1 block">{task.project}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-slate-900/80 border border-slate-800 rounded-xl p-4">
            <div className="flex items-center justify-between mb-4 border-b border-slate-800 pb-2">
              <h3 className="font-semibold text-slate-300 text-sm flex items-center gap-2">
                <FolderKanban className="w-4 h-4 text-blue-400" />
                In Progress ({tasks.filter(t => t.status === 'IN_PROGRESS').length})
              </h3>
            </div>
            <div className="space-y-3">
              {tasks.filter(t => t.status === 'IN_PROGRESS').map(task => (
                <div key={task.id} className="bg-slate-950 border border-slate-800 p-3 rounded-lg text-sm text-slate-200 border-l-4 border-l-blue-500">
                  <p className="font-medium">{task.title}</p>
                  <span className="text-xs text-slate-500 mt-1 block">{task.project}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-slate-900/80 border border-slate-800 rounded-xl p-4">
            <div className="flex items-center justify-between mb-4 border-b border-slate-800 pb-2">
              <h3 className="font-semibold text-slate-300 text-sm flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                Completed ({tasks.filter(t => t.status === 'DONE').length})
              </h3>
            </div>
            <div className="space-y-3">
              {tasks.filter(t => t.status === 'DONE').map(task => (
                <div key={task.id} className="bg-slate-950 border border-slate-800 p-3 rounded-lg text-sm text-slate-200 opacity-80">
                  <p className="font-medium line-through text-slate-400">{task.title}</p>
                  <span className="text-xs text-slate-500 mt-1 block">{task.project}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </main>

      <footer
        style={{
          display: 'flex',
          justifyContent: 'center',
          padding: '16px 24px',
          borderTop: '1px solid #1e293b',
        }}
      >
        <div
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '8px',
            border: `1px solid ${API_STATUS_STYLES[apiStatus].borderColor}`,
            borderRadius: '9999px',
            padding: '4px 12px',
            fontSize: '14px',
            fontWeight: 500,
            backgroundColor: API_STATUS_STYLES[apiStatus].backgroundColor,
            color: API_STATUS_STYLES[apiStatus].color,
          }}
          role="status"
          aria-live="polite"
        >
          <span
            style={{
              width: '8px',
              height: '8px',
              borderRadius: '50%',
              backgroundColor: API_STATUS_DOT_COLORS[apiStatus],
            }}
          />
          {apiStatus === 'connected'
            ? 'API Connected'
            : apiStatus === 'disconnected'
              ? 'API Disconnected'
              : 'Checking API...'}
        </div>
      </footer>

      <CreateProjectModal
        isOpen={isCreateProjectModalOpen}
        onClose={() => setIsCreateProjectModalOpen(false)}
        onProjectCreated={(project) => {
          setProjectsError('');
          setProjects((currentProjects) => [project, ...currentProjects]);
        }}
      />
    </div>
  );
}
