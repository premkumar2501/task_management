import type { Project, Task } from './types'

export const initialProjects: Project[] = [
  {
    id: 'website-redesign',
    name: 'Website redesign',
    description: 'A fresh, accessible experience for the next chapter of our brand.',
    color: 'violet',
  },
  {
    id: 'product-launch',
    name: 'Product launch',
    description: 'Bring the new product to market with a launch that makes a splash.',
    color: 'blue',
  },
  {
    id: 'mobile-app',
    name: 'Mobile app',
    description: 'A faster, friendlier mobile experience for our growing community.',
    color: 'amber',
  },
]

export const initialTasks: Task[] = [
  {
    id: 'task-1', projectId: 'website-redesign', title: 'Map the new sitemap',
    description: 'Align on the page structure and key journeys before design starts.',
    status: 'Done', priority: 'High', dueDate: '2026-11-25', assignee: 'Olivia Rhye',
  },
  {
    id: 'task-2', projectId: 'website-redesign', title: 'Explore visual directions',
    description: 'Put together two visual concepts for the home page.',
    status: 'In Progress', priority: 'High', dueDate: '2026-12-05', assignee: 'Phoenix Baker',
  },
  {
    id: 'task-3', projectId: 'website-redesign', title: 'Write homepage copy',
    description: 'Draft clear, friendly copy for the updated homepage.',
    status: 'To Do', priority: 'Medium', dueDate: '2026-12-10', assignee: 'Lana Steiner',
  },
  {
    id: 'task-4', projectId: 'website-redesign', title: 'Review accessibility',
    description: 'Check keyboard navigation, contrast, and screen reader labels.',
    status: 'To Do', priority: 'Low', dueDate: '2026-12-14', assignee: 'Demi Wilkinson',
  },
  {
    id: 'task-5', projectId: 'website-redesign', title: 'Build component library',
    description: 'Create a reusable set of UI components for the new site.',
    status: 'In Progress', priority: 'Medium', dueDate: '2026-11-30', assignee: 'Candice Wu',
  },
  {
    id: 'task-6', projectId: 'product-launch', title: 'Finalize launch messaging',
    description: 'Agree on the core story and supporting product messages.',
    status: 'Done', priority: 'High', dueDate: '2026-11-29', assignee: 'Olivia Rhye',
  },
  {
    id: 'task-7', projectId: 'product-launch', title: 'Prepare launch checklist',
    description: 'Coordinate the deliverables and owners across teams.',
    status: 'In Progress', priority: 'Medium', dueDate: '2026-12-03', assignee: 'Phoenix Baker',
  },
  {
    id: 'task-8', projectId: 'product-launch', title: 'Schedule launch email',
    description: 'Prepare the announcement email and schedule the send.',
    status: 'To Do', priority: 'Low', dueDate: '2026-12-12', assignee: 'Lana Steiner',
  },
  {
    id: 'task-9', projectId: 'mobile-app', title: 'Prototype onboarding',
    description: 'Test a shorter onboarding flow with a few new users.',
    status: 'In Progress', priority: 'High', dueDate: '2026-12-04', assignee: 'Demi Wilkinson',
  },
  {
    id: 'task-10', projectId: 'mobile-app', title: 'Document release notes',
    description: 'Summarize the improvements in the upcoming release.',
    status: 'To Do', priority: 'Medium', dueDate: '2026-12-11', assignee: 'Candice Wu',
  },
]
