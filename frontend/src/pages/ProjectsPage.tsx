import { useState } from 'react'
import * as DropdownMenu from '@radix-ui/react-dropdown-menu'
import { ArrowUpRight, Check, MoreHorizontal, Plus, Trash2 } from 'lucide-react'
import { Link } from 'react-router-dom'
import ProjectModal from '../components/ProjectModal'
import { useAppData } from '../context/useAppData'
import type { Project } from '../types'

const accents: Record<string, string> = {
  violet: 'from-violet-300 to-violet-500',
  blue: 'from-sky-200 to-sky-400',
  amber: 'from-amber-200 to-orange-300',
  green: 'from-emerald-200 to-emerald-400',
}

export default function ProjectsPage() {
  const { projects, tasks, saveProject, deleteProject } = useAppData()
  const [modalProject, setModalProject] = useState<Project | null | undefined>(undefined)

  function save(input: Pick<Project, 'name' | 'description'>) {
    saveProject(input, modalProject?.id)
    setModalProject(undefined)
  }

  return (
    <div className="mx-auto max-w-5xl">
      <div className="mb-8 flex flex-col justify-between gap-5 sm:mb-10 sm:flex-row sm:items-end">
        <div>
          <p className="text-[10px] font-bold tracking-[0.16em] text-brand-500">YOUR WORKSPACE</p>
          <h1 className="mt-2 text-3xl font-semibold tracking-tight text-ink sm:text-4xl">Projects</h1>
          <p className="mt-2 text-sm text-muted">A little structure goes a long way. Pick up where you left off.</p>
        </div>
        <button onClick={() => setModalProject(null)} className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-brand-500 px-4 text-xs font-semibold text-white shadow-lg shadow-brand-500/20 transition hover:-translate-y-0.5 hover:bg-brand-600">
          <Plus size={17} />Create project
        </button>
      </div>

      <div className="mb-4 flex items-center justify-between">
        <span className="text-[10px] font-bold tracking-[0.14em] text-slate-500">ALL PROJECTS <span className="ml-1 rounded-full bg-slate-200 px-2 py-1 text-[9px] tracking-normal text-slate-600">{projects.length}</span></span>
        <span className="inline-flex items-center gap-1.5 text-[10px] text-slate-400"><Check size={14} className="text-emerald-600" />Everything is up to date</span>
      </div>

      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {projects.map((project, index) => {
          const projectTasks = tasks.filter((task) => task.projectId === project.id)
          const completed = projectTasks.filter((task) => task.status === 'Done').length
          const progress = projectTasks.length ? Math.round((completed / projectTasks.length) * 100) : 0
          return (
            <article key={project.id} className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm shadow-slate-900/[0.03] transition hover:-translate-y-1 hover:shadow-lg hover:shadow-slate-900/[0.06]">
              <div className={`relative h-32 overflow-hidden bg-gradient-to-br ${accents[project.color] ?? accents.violet}`}>
                <span className="absolute -right-10 -top-20 size-56 rounded-full border border-white/40" />
                <span className="absolute -bottom-20 right-2 size-36 rounded-full border-[18px] border-white/20" />
                <span className="absolute bottom-4 left-5 text-xs font-bold tracking-widest text-white/90">{String(index + 1).padStart(2, '0')}</span>
                <DropdownMenu.Root>
                  <DropdownMenu.Trigger asChild>
                    <button className="absolute right-3 top-3 grid size-9 place-items-center rounded-lg bg-white/25 text-white transition hover:bg-white/45" aria-label={`Actions for ${project.name}`}><MoreHorizontal size={19} /></button>
                  </DropdownMenu.Trigger>
                  <DropdownMenu.Portal>
                    <DropdownMenu.Content align="end" sideOffset={6} className="z-50 min-w-36 rounded-xl border border-slate-200 bg-white p-1.5 shadow-xl shadow-slate-900/10">
                      <DropdownMenu.Item onSelect={() => setModalProject(project)} className="cursor-pointer rounded-lg px-3 py-2 text-xs text-slate-700 outline-none hover:bg-brand-50 hover:text-brand-700">Edit project</DropdownMenu.Item>
                      <DropdownMenu.Separator className="my-1 h-px bg-slate-100" />
                      <DropdownMenu.Item
                        onSelect={() => {
                          if (window.confirm(`Delete “${project.name}” and its tasks?`)) deleteProject(project.id)
                        }}
                        className="flex cursor-pointer items-center gap-2 rounded-lg px-3 py-2 text-xs text-rose-600 outline-none hover:bg-rose-50"
                      >
                        <Trash2 size={13} />Delete project
                      </DropdownMenu.Item>
                    </DropdownMenu.Content>
                  </DropdownMenu.Portal>
                </DropdownMenu.Root>
              </div>
              <div className="p-5">
                <h2 className="truncate text-base font-semibold tracking-tight text-ink">{project.name}</h2>
                <p className="mt-2 line-clamp-2 min-h-10 text-xs leading-5 text-slate-500">{project.description || 'No description yet.'}</p>
                <div className="mt-5 flex justify-between text-[10px] text-slate-500">
                  <span>{completed} of {projectTasks.length} tasks completed</span><strong className="font-semibold text-slate-600">{progress}%</strong>
                </div>
                <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-slate-100"><span className="block h-full rounded-full bg-brand-500 transition-all" style={{ width: `${progress}%` }} /></div>
                <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-4">
                  <span className="text-[10px] text-slate-400">{projectTasks.length} {projectTasks.length === 1 ? 'task' : 'tasks'}</span>
                  <Link to={`/projects/${project.id}/tasks`} className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-brand-600 hover:text-brand-700">View tasks <ArrowUpRight size={14} /></Link>
                </div>
              </div>
            </article>
          )
        })}
      </div>

      {projects.length === 0 && (
        <div className="flex flex-col items-center rounded-2xl border border-dashed border-slate-300 bg-white/70 px-5 py-16 text-center">
          <span className="mb-4 grid size-12 place-items-center rounded-2xl bg-brand-50 text-brand-600"><Plus size={22} /></span>
          <h2 className="text-lg font-semibold text-ink">A fresh start</h2>
          <p className="mt-2 text-xs text-slate-500">Create your first project and give your ideas a home.</p>
          <button onClick={() => setModalProject(null)} className="mt-5 inline-flex h-10 items-center gap-2 rounded-lg bg-brand-500 px-4 text-xs font-semibold text-white hover:bg-brand-600"><Plus size={16} />Create project</button>
        </div>
      )}
      {modalProject !== undefined && <ProjectModal project={modalProject ?? undefined} onClose={() => setModalProject(undefined)} onSave={save} />}
    </div>
  )
}
