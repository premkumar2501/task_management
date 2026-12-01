import 'dotenv/config'
import bcrypt from 'bcrypt'
import { PrismaClient, type Prisma } from '../src/generated/prisma/client.js'
import { PrismaPg } from '@prisma/adapter-pg'
import { env } from '../src/config/env.js'

function getSeedPassword(): string {
  const seedPassword = process.env.SEED_PASSWORD
  if (!seedPassword || seedPassword.length < 12) {
    throw new Error('SEED_PASSWORD must be set to at least 12 characters before seeding.')
  }
  return seedPassword
}

const seedPassword = getSeedPassword()

const prisma = new PrismaClient({
  adapter: new PrismaPg({ connectionString: env.DATABASE_URL }),
})

function dateFromToday(offsetDays: number): Date {
  const date = new Date()
  date.setHours(0, 0, 0, 0)
  date.setDate(date.getDate() + offsetDays)
  return date
}

async function seed() {
  const passwordHash = await new Promise<string>((resolve, reject) => {
    bcrypt.hash(seedPassword, 12, (error, hashedPassword) => {
      if (error) {
        reject(error)
        return
      }

      resolve(hashedPassword)
    })
  })

  const owner = await prisma.user.upsert({
    where: { email: 'alex.morgan@example.test' },
    update: { name: 'Alex Morgan' },
    create: {
      id: '00000000-0000-4000-8000-000000000001',
      name: 'Alex Morgan',
      email: 'alex.morgan@example.test',
      passwordHash,
    },
  })

  const olivia = await prisma.user.upsert({
    where: { email: 'olivia.rhye@example.test' },
    update: { name: 'Olivia Rhye' },
    create: {
      id: '00000000-0000-4000-8000-000000000002',
      name: 'Olivia Rhye',
      email: 'olivia.rhye@example.test',
      passwordHash,
    },
  })

  const phoenix = await prisma.user.upsert({
    where: { email: 'phoenix.baker@example.test' },
    update: { name: 'Phoenix Baker' },
    create: {
      id: '00000000-0000-4000-8000-000000000003',
      name: 'Phoenix Baker',
      email: 'phoenix.baker@example.test',
      passwordHash,
    },
  })

  const websiteProject = await prisma.project.upsert({
    where: { id: '00000000-0000-4000-8000-000000000101' },
    update: { name: 'Website redesign', description: 'A fresh, accessible experience for our brand.', ownerId: owner.id },
    create: {
      id: '00000000-0000-4000-8000-000000000101',
      name: 'Website redesign',
      description: 'A fresh, accessible experience for our brand.',
      ownerId: owner.id,
    },
  })

  const launchProject = await prisma.project.upsert({
    where: { id: '00000000-0000-4000-8000-000000000102' },
    update: { name: 'Product launch', description: 'Bring the new product to market.', ownerId: owner.id },
    create: {
      id: '00000000-0000-4000-8000-000000000102',
      name: 'Product launch',
      description: 'Bring the new product to market.',
      ownerId: owner.id,
    },
  })

  const tasks = [
    {
      id: '00000000-0000-4000-8000-000000000201',
      projectId: websiteProject.id,
      title: 'Map the new sitemap',
      description: 'Align on page structure and key journeys.',
      status: 'DONE',
      priority: 'HIGH',
      dueDate: dateFromToday(-2),
      assignedToId: olivia.id,
    },
    {
      id: '00000000-0000-4000-8000-000000000202',
      projectId: websiteProject.id,
      title: 'Explore visual directions',
      description: 'Prepare two visual concepts for the home page.',
      status: 'IN_PROGRESS',
      priority: 'HIGH',
      dueDate: dateFromToday(3),
      assignedToId: phoenix.id,
    },
    {
      id: '00000000-0000-4000-8000-000000000203',
      projectId: websiteProject.id,
      title: 'Write homepage copy',
      description: 'Draft clear, friendly copy for the updated homepage.',
      status: 'TODO',
      priority: 'MEDIUM',
      dueDate: dateFromToday(7),
      assignedToId: olivia.id,
    },
    {
      id: '00000000-0000-4000-8000-000000000204',
      projectId: launchProject.id,
      title: 'Prepare launch checklist',
      description: 'Coordinate deliverables and owners across teams.',
      status: 'IN_PROGRESS',
      priority: 'MEDIUM',
      dueDate: dateFromToday(4),
      assignedToId: phoenix.id,
    },
    {
      id: '00000000-0000-4000-8000-000000000205',
      projectId: launchProject.id,
      title: 'Schedule launch email',
      description: 'Prepare the announcement and schedule the send.',
      status: 'TODO',
      priority: 'LOW',
      dueDate: dateFromToday(9),
      assignedToId: olivia.id,
    },
  ] satisfies Prisma.TaskUncheckedCreateInput[]

  for (const { id, ...task } of tasks) {
    await prisma.task.upsert({
      where: { id },
      update: task,
      create: { id, ...task },
    })
  }

  console.info(`Seeded ${3} users, ${2} projects, and ${tasks.length} tasks.`)
}

seed()
  .catch((error: unknown) => {
    const errorType = error instanceof Error ? error.name : 'Unknown error'
    console.error(`Database seed failed (${errorType}). Verify the database connection and seed configuration.`)
    process.exitCode = 1
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
