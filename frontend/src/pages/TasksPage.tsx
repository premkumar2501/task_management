import { useMemo, useState } from 'react'
import { ArrowLeft, CalendarDays, LayoutGrid, List, Plus, Search, SlidersHorizontal } from 'lucide-react'
import { Link, useParams } from 'react-router-dom'
import KanbanBoard from '../components/KanbanBoard'
import TaskModal from '../components/TaskModal'
import TaskTable from '../components/TaskTable'
import SelectField from '../components/ui/SelectField'
import { useAppData } from '../context/useAppData'
import type { Task, TaskInput } from '../types'

const pageSize = 6
const filterSelectClass = 'inline-flex h-10 w-full items-center justify-between gap-2 rounded-lg border border-slate-200 bg-white px-3 text-[11px] text-slate-600 outline-none transition focus:border-brand-400 focus:ring-4 focus:ring-brand-100 sm:w-auto'

export default function TasksPage() {
  const { projectId = '' } = useParams()
  const { projects, tasks, saveTask } = useAppData()
  const project = projects.find((item) => item.id === projectId)
  const projectTasks = tasks.filter((task) => task.projectId === projectId)
  const [view, setView] = useState<'board' | 'list'>('board')
  const [search, setSearch] = useState('')
  const [status, setStatus] = useState('')
  const [priority, setPriority] = useState('')
  const [dueBefore, setDueBefore] = useState('')
  const [page, setPage] = useState(1)
  const [modalTask, setModalTask] = useState<Task | null | undefined>(undefined)

  const filteredTasks = useMemo(() => projectTasks.filter((task) => {
    const matchesSearch = task.title.toLowerCase().includes(search.trim().toLowerCase())
    return matchesSearch
      && (!status || task.status === status)
      && (!priority || task.priority === priority)
      && (!dueBefore || (task.dueDate && task.dueDate <= dueBefore))
  }), [projectTasks, search, status, priority, dueBefore])

  const pageCount = Math.max(1, Math.ceil(filteredTasks.length / pageSize))
  const visibleTasks = filteredTasks.slice((page - 1) * pageSize, page * pageSize)

  function updateFilter(update: () => void) {
    update()
    setPage(1)
  }

  function save(input: TaskInput) {
    saveTask(input, projectId, modalTask?.id)
    setModalTask(undefined)
  }

  if (!project) {
    return (
      <div className="mx-auto flex max-w-5xl flex-col items-center py-20 text-center">
        <h1 className="text-2xl font-semibold text-ink">Project not found</h1>
        <p className="mt-2 text-sm text-muted">It may have been deleted, or the link is out of date.</p>
        <Link className="mt-5 inline-flex h-10 items-center rounded-lg bg-brand-500 px-4 text-xs font-semibold text-white hover:bg-brand-600" to="/projects">Back to projects</Link>
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-5xl">
      <Link to="/projects" className="mb-5 inline-flex items-center gap-2 text-xs font-medium text-slate-500 transition hover:text-brand-600"><ArrowLeft size={15} />All projects</Link>
      <div className="mb-7 flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
        <div>
          <p className="text-[10px] font-bold tracking-[0.16em] text-brand-500">PROJECT WORKSPACE</p>
          <h1 className="mt-2 text-3xl font-semibold tracking-tight text-ink sm:text-4xl">{project.name}</h1>
          <p className="mt-2 text-sm text-muted">{project.description || 'A shared space to keep your work moving.'}</p>
        </div>
        <button onClick={() => setModalTask(null)} className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-brand-500 px-4 text-xs font-semibold text-white shadow-lg shadow-brand-500/20 transition hover:-translate-y-0.5 hover:bg-brand-600"><Plus size={17} />Add task</button>
      </div>

      <div className="flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-3 shadow-sm shadow-slate-900/[0.03]">
        <div className="grid gap-2 sm:grid-cols-2 lg:flex lg:items-center">
          <label className="flex h-10 items-center gap-2 rounded-lg border border-slate-200 px-3 text-slate-400 focus-within:border-brand-400 focus-within:ring-4 focus-within:ring-brand-100 lg:w-52">
            <Search size={15} />
            <input value={search} onChange={(event) => updateFilter(() => setSearch(event.target.value))} placeholder="Search tasks…" aria-label="Search tasks by title" className="min-w-0 flex-1 bg-transparent text-xs text-slate-700 outline-none placeholder:text-slate-400" />
          </label>
          <div className="relative">
            <SlidersHorizontal size={13} className="pointer-events-none absolute left-3 top-1/2 z-10 -translate-y-1/2 text-slate-400" />
            <SelectField value={status} onChange={(value) => updateFilter(() => setStatus(value))} options={[{ value: 'To Do', label: 'To Do' }, { value: 'In Progress', label: 'In Progress' }, { value: 'Done', label: 'Done' }]} placeholder="All statuses" label="Filter by status" className={`${filterSelectClass} pl-8`} />
          </div>
          <SelectField value={priority} onChange={(value) => updateFilter(() => setPriority(value))} options={[{ value: 'High', label: 'High priority' }, { value: 'Medium', label: 'Medium priority' }, { value: 'Low', label: 'Low priority' }]} placeholder="All priorities" label="Filter by priority" className={filterSelectClass} />
          <label className="flex h-10 items-center gap-2 rounded-lg border border-slate-200 px-3 text-slate-400 focus-within:border-brand-400 focus-within:ring-4 focus-within:ring-brand-100">
            <CalendarDays size={14} />
            <input type="date" value={dueBefore} onChange={(event) => updateFilter(() => setDueBefore(event.target.value))} aria-label="Show tasks due on or before" className="min-w-0 bg-transparent text-[10px] text-slate-600 outline-none" />
          </label>
          <div className="flex rounded-lg bg-slate-100 p-1 sm:col-span-2 lg:ml-auto">
            <button onClick={() => setView('board')} aria-label="Kanban board view" className={`inline-flex h-8 flex-1 items-center justify-center gap-1.5 rounded-md px-3 text-[10px] transition lg:flex-none ${view === 'board' ? 'bg-white text-brand-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}><LayoutGrid size={14} />Board</button>
            <button onClick={() => setView('list')} aria-label="List view" className={`inline-flex h-8 flex-1 items-center justify-center gap-1.5 rounded-md px-3 text-[10px] transition lg:flex-none ${view === 'list' ? 'bg-white text-brand-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}><List size={14} />List</button>
          </div>
        </div>
      </div>
      <p className="my-4 text-[11px] text-slate-400">{filteredTasks.length} {filteredTasks.length === 1 ? 'task' : 'tasks'} {search || status || priority || dueBefore ? 'found' : 'in this project'}</p>

      {view === 'board'
        ? <KanbanBoard tasks={visibleTasks} onEdit={setModalTask} onAdd={() => setModalTask(null)} />
        : <TaskTable tasks={visibleTasks} onEdit={setModalTask} />}

      <div className="mt-4 flex items-center justify-between text-[11px] text-slate-500">
        <button className="inline-flex h-9 items-center rounded-lg border border-slate-200 bg-white px-3 font-medium transition hover:border-brand-200 hover:text-brand-600 disabled:opacity-40" disabled={page <= 1} onClick={() => setPage((current) => Math.max(1, current - 1))}>Previous</button>
        <span>Page <strong className="text-slate-700">{page}</strong> of <strong className="text-slate-700">{pageCount}</strong></span>
        <button className="inline-flex h-9 items-center rounded-lg border border-slate-200 bg-white px-3 font-medium transition hover:border-brand-200 hover:text-brand-600 disabled:opacity-40" disabled={page >= pageCount} onClick={() => setPage((current) => Math.min(pageCount, current + 1))}>Next</button>
      </div>
      {modalTask !== undefined && <TaskModal task={modalTask ?? undefined} onClose={() => setModalTask(undefined)} onSave={save} />}
    </div>
  )
}
