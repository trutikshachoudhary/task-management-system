import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { In, IsNull, Repository } from 'typeorm';
import { Task, TaskStatus } from './task.entity';
import { TaskActivity, ActivityType } from './task-activity.entity';
import { CreateTaskDto } from './dto/create-task.dto';
import { UpdateTaskDto } from './dto/update-task.dto';
import { ReorderTaskDto } from './dto/reorder-task.dto';
import { User } from '../users/user.entity';

@Injectable()
export class TasksService {
  constructor(
    @InjectRepository(Task) private readonly tasksRepo: Repository<Task>,
    @InjectRepository(User) private readonly usersRepo: Repository<User>,
    @InjectRepository(TaskActivity)
    private readonly activityRepo: Repository<TaskActivity>,
  ) {}

  private serialize(task: Task) {
    return {
      ...task,
      resources: task.resources ? JSON.parse(task.resources) : [],
    };
  }

  async findAll(filters: { projectId?: string; status?: TaskStatus }) {
    const where: any = { parentId: IsNull() };
    if (filters.projectId) where.projectId = filters.projectId;
    if (filters.status) where.status = filters.status;
    const tasks = await this.tasksRepo.find({
      where,
      order: { status: 'ASC', position: 'ASC', createdAt: 'ASC' },
    });
    return tasks.map((t) => this.serialize(t));
  }

  async findOne(id: string) {
    const task = await this.tasksRepo.findOne({
      where: { id },
      relations: ['subtasks', 'subtasks.assignee'],
    });
    if (!task) throw new NotFoundException('Task not found');
    return this.serialize(task);
  }

  async create(dto: CreateTaskDto, actorId?: string) {
    const task = this.tasksRepo.create({
      title: dto.title,
      description: dto.description,
      status: dto.status ?? TaskStatus.TODO,
      priority: dto.priority,
      labels: dto.labels ?? [],
      resources: dto.resources ? JSON.stringify(dto.resources) : undefined,
      startDate: dto.startDate,
      dueDate: dto.dueDate,
      projectId: dto.projectId,
      parentId: dto.parentId,
      assigneeId: dto.assigneeId,
      reporterId: dto.reporterId,
    });

    if (dto.memberIds?.length) {
      task.members = await this.usersRepo.find({
        where: { id: In(dto.memberIds) },
      });
    }

    // put new tasks at the end of their column (subtasks don't need positioning)
    if (!dto.parentId) {
      const countInStatus = await this.tasksRepo.count({
        where: { status: task.status, parentId: IsNull() },
      });
      task.position = countInStatus;
    }

    const saved = await this.tasksRepo.save<Task>(task);
    return this.serialize(saved);
  }

  async update(id: string, dto: UpdateTaskDto, actorId?: string) {
    const task = await this.tasksRepo.findOne({ where: { id } });
    if (!task) throw new NotFoundException('Task not found');

    const previousStatus = task.status;
    const previousPriority = task.priority;

    Object.assign(task, {
      ...dto,
      resources:
        dto.resources !== undefined
          ? JSON.stringify(dto.resources)
          : task.resources,
      members: undefined, // handled separately below
    });

    if (dto.memberIds) {
      task.members = await this.usersRepo.find({
        where: { id: In(dto.memberIds) },
      });
    }

    const saved = await this.tasksRepo.save(task);

    if (dto.status && dto.status !== previousStatus) {
      await this.logUpdate(
        id,
        actorId,
        `changed status from ${previousStatus} to ${dto.status}`,
      );
    }
    if (dto.priority && dto.priority !== previousPriority) {
      await this.logUpdate(
        id,
        actorId,
        `changed priority from ${previousPriority} to ${dto.priority}`,
      );
    }

    return this.serialize(saved);
  }

  async reorder(id: string, dto: ReorderTaskDto) {
    const task = await this.tasksRepo.findOne({ where: { id } });
    if (!task) throw new NotFoundException('Task not found');
    task.status = dto.status;
    task.position = dto.position;
    const saved = await this.tasksRepo.save(task);
    return this.serialize(saved);
  }

  async remove(id: string) {
    const task = await this.tasksRepo.findOne({ where: { id } });
    if (!task) throw new NotFoundException('Task not found');
    await this.tasksRepo.remove(task);
    return { success: true };
  }

  async groupedByStatus(projectId?: string) {
    const tasks = await this.findAll({ projectId });
    const grouped: Record<string, ReturnType<typeof this.serialize>[]> = {
      [TaskStatus.TODO]: [],
      [TaskStatus.DOING]: [],
      [TaskStatus.COMPLETED]: [],
      [TaskStatus.ON_HOLD]: [],
    };
    for (const t of tasks) {
      grouped[t.status] = grouped[t.status] || [];
      grouped[t.status].push(t);
    }
    return grouped;
  }

  // ---- Subtasks ----

  async createSubtask(parentId: string, dto: CreateTaskDto) {
    const parent = await this.tasksRepo.findOne({ where: { id: parentId } });
    if (!parent) throw new NotFoundException('Parent task not found');
    return this.create({ ...dto, parentId, projectId: parent.projectId });
  }

  // ---- Activity / comments ----

  async listActivity(taskId: string) {
    return this.activityRepo.find({
      where: { taskId },
      order: { createdAt: 'ASC' },
    });
  }

  async addComment(taskId: string, userId: string, content: string) {
    const activity = this.activityRepo.create({
      taskId,
      userId,
      type: ActivityType.COMMENT,
      content,
    });
    return this.activityRepo.save(activity);
  }

  private async logUpdate(
    taskId: string,
    userId: string | undefined,
    message: string,
  ) {
    const activity = this.activityRepo.create({
      taskId,
      userId,
      type: ActivityType.UPDATE,
      content: message,
    });
    return this.activityRepo.save(activity);
  }
}
