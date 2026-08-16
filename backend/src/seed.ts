import 'reflect-metadata';
import { DataSource } from 'typeorm';
import * as dotenv from 'dotenv';
import { User, AuthProvider } from './users/user.entity';
import { Project } from './projects/project.entity';
import { Task, TaskPriority, TaskStatus } from './tasks/task.entity';
import { TaskActivity, ActivityType } from './tasks/task-activity.entity';

dotenv.config();

async function seed() {
  const entities = [User, Project, Task, TaskActivity];
  const databaseUrl = process.env.DATABASE_URL;

  const dataSource = new DataSource(
    databaseUrl
      ? {
          type: 'postgres',
          url: databaseUrl,
          entities,
          synchronize: true,
          ssl: { rejectUnauthorized: false },
        }
      : {
          type: 'sqlite',
          database: process.env.DB_PATH ?? './data/db.sqlite',
          entities,
          synchronize: true,
        },
  );
  await dataSource.initialize();

  const userRepo = dataSource.getRepository(User);
  const projectRepo = dataSource.getRepository(Project);
  const taskRepo = dataSource.getRepository(Task);
  const activityRepo = dataSource.getRepository(TaskActivity);

 // Reset
  // Plain DELETE (not TRUNCATE via repo.clear()) — Postgres refuses to
  // TRUNCATE a table that another table has a foreign key pointing to
  // (task_activities -> tasks) unless it's explicitly cascaded. DELETE
  // doesn't have that restriction, as long as child rows go first.
  await dataSource.query('DELETE FROM task_activities');
  await dataSource.query('DELETE FROM task_members');
  await dataSource.query('DELETE FROM tasks');
  await dataSource.query('DELETE FROM projects');
  await dataSource.query('DELETE FROM users');

  const admin = await userRepo.save(
    userRepo.create({
      name: 'Admin',
      provider: AuthProvider.GUEST,
      title: 'Product Manager',
      username: 'admin',
    }),
  );
  const qa = await userRepo.save(
    userRepo.create({ name: 'QA Team', provider: AuthProvider.GUEST }),
  );
  const designer = await userRepo.save(
    userRepo.create({ name: 'Designer', provider: AuthProvider.GUEST }),
  );
  const security = await userRepo.save(
    userRepo.create({ name: 'Security', provider: AuthProvider.GUEST }),
  );
  const ankit = await userRepo.save(
    userRepo.create({ name: 'Ankit Dutta', provider: AuthProvider.GUEST }),
  );

  const project = await projectRepo.save(
    projectRepo.create({
      name: 'Design Homepage',
      description: 'Revamp of the marketing homepage',
      color: '#7C5CFC',
      priority: TaskPriority.HIGH,
      leadId: designer.id,
      dueDate: '2026-09-12',
    }),
  );
  const project2 = await projectRepo.save(
    projectRepo.create({
      name: 'Develop Login Feature',
      description: 'Guest + Google authentication flow',
      color: '#0BA5EC',
      priority: TaskPriority.LOW,
      leadId: admin.id,
      dueDate: '2026-09-15',
    }),
  );
  const project3 = await projectRepo.save(
    projectRepo.create({
      name: 'Test Payment Gateway',
      description: 'Integration testing for checkout',
      color: '#12B76A',
      priority: TaskPriority.MEDIUM,
      dueDate: '2026-09-18',
    }),
  );

  const rows: Array<Partial<Task>> = [
    {
      title: 'Write API Documentation',
      description:
        'Create clear and detailed API documentation to guide developers in using the inventory and sales metrics features effectively.',
      status: TaskStatus.BACKLOG,
      priority: TaskPriority.HIGH,
      dueDate: '2026-07-31',
      labels: ['Research', 'Design', 'Development', 'Testing', 'Deployment'],
      assigneeId: designer.id,
      reporterId: admin.id,
      position: 0,
      projectId: project.id,
    },
    {
      title: 'Implement Search Function',
      status: TaskStatus.TODO,
      priority: TaskPriority.MEDIUM,
      dueDate: '2026-07-29',
      labels: ['Deployment'],
      assigneeId: admin.id,
      position: 1,
      projectId: project.id,
    },
    {
      title: 'Deploy to Production',
      status: TaskStatus.TODO,
      priority: TaskPriority.HIGH,
      dueDate: '2026-07-29',
      labels: ['Deployment'],
      assigneeId: admin.id,
      position: 2,
      projectId: project.id,
    },
    {
      title: 'Design Homepage',
      status: TaskStatus.TODO,
      priority: TaskPriority.HIGH,
      dueDate: '2026-09-12',
      labels: [],
      assigneeId: designer.id,
      position: 3,
      projectId: project.id,
    },
    {
      title: 'Develop Login Feature',
      status: TaskStatus.TODO,
      priority: TaskPriority.LOW,
      dueDate: '2026-09-15',
      labels: [],
      assigneeId: admin.id,
      position: 4,
      projectId: project2.id,
    },
    {
      title: 'Test Payment Gateway',
      status: TaskStatus.TODO,
      priority: TaskPriority.MEDIUM,
      dueDate: '2026-09-18',
      labels: [],
      position: 5,
      projectId: project3.id,
    },
    {
      title: 'Code Review Completed',
      status: TaskStatus.DOING,
      priority: TaskPriority.MEDIUM,
      dueDate: '2026-07-29',
      labels: ['Deployment'],
      assigneeId: admin.id,
      position: 0,
      projectId: project.id,
    },
    {
      title: 'Feature Testing Passed',
      status: TaskStatus.COMPLETED,
      priority: TaskPriority.MEDIUM,
      dueDate: '2026-07-30',
      labels: ['Testing', 'Passed'],
      assigneeId: qa.id,
      position: 0,
      projectId: project.id,
    },
    {
      title: 'UI Review',
      status: TaskStatus.ON_HOLD,
      priority: TaskPriority.LOW,
      labels: ['Design', 'Review'],
      assigneeId: designer.id,
      position: 0,
      projectId: project.id,
    },
  ];

  const saved: Task[] = [];
  for (const row of rows) {
    saved.push(await taskRepo.save(taskRepo.create(row)));
  }

  const apiDocsTask = saved[0];

  // Subtasks for "Write API Documentation"
  await taskRepo.save([
    taskRepo.create({
      title: 'Subtask 1',
      parentId: apiDocsTask.id,
      projectId: project.id,
      status: TaskStatus.TODO,
      priority: TaskPriority.HIGH,
      dueDate: '2026-09-12',
      assigneeId: designer.id,
    }),
    taskRepo.create({
      title: 'Subtask 2',
      parentId: apiDocsTask.id,
      projectId: project.id,
      status: TaskStatus.TODO,
      priority: TaskPriority.LOW,
      dueDate: '2026-09-15',
      assigneeId: admin.id,
    }),
    taskRepo.create({
      title: 'Subtask 3',
      parentId: apiDocsTask.id,
      projectId: project.id,
      status: TaskStatus.TODO,
      priority: TaskPriority.MEDIUM,
      dueDate: '2026-09-18',
    }),
  ]);

  // Activity feed for "Write API Documentation"
  await activityRepo.save([
    activityRepo.create({
      taskId: apiDocsTask.id,
      userId: admin.id,
      type: ActivityType.UPDATE,
      content: 'changed priority from No Priority to Urgent',
    }),
    activityRepo.create({
      taskId: apiDocsTask.id,
      userId: admin.id,
      type: ActivityType.UPDATE,
      content: 'posted an update',
    }),
    activityRepo.create({
      taskId: apiDocsTask.id,
      userId: ankit.id,
      type: ActivityType.COMMENT,
      content: 'dsds',
    }),
  ]);

  // eslint-disable-next-line no-console
  console.log('Seed complete.');
  await dataSource.destroy();
}

seed().catch((err) => {
  // eslint-disable-next-line no-console
  console.error(err);
  process.exit(1);
});
