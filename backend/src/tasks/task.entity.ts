import {
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  JoinTable,
  ManyToMany,
  ManyToOne,
  OneToMany,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';
import { User } from '../users/user.entity';
import { Project } from '../projects/project.entity';
import { TaskStatus, TaskPriority } from './task-enums';

export { TaskStatus, TaskPriority };

@Entity('tasks')
export class Task {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  title: string;

  @Column({ type: 'text', nullable: true })
  description: string;

  @Column({ type: 'varchar', default: TaskStatus.TODO })
  status: TaskStatus;

  @Column({ type: 'varchar', default: TaskPriority.MEDIUM })
  priority: TaskPriority;

  @Column({ type: 'simple-array', nullable: true })
  labels: string[];

  // { label, url }[] serialized as JSON text — links/documents attached to the task
  @Column({ type: 'text', nullable: true })
  resources: string;

  @Column({ type: 'date', nullable: true })
  startDate: string;

  @Column({ type: 'date', nullable: true })
  dueDate: string;

  // Position within a status column, used for ordering / drag-drop
  @Column({ type: 'int', default: 0 })
  position: number;

  @ManyToOne(() => Project, (project) => project.tasks, {
    nullable: true,
    onDelete: 'SET NULL',
  })
  @JoinColumn({ name: 'projectId' })
  project: Project;

  @Column({ nullable: true })
  projectId: string;

  // Parent task, for subtasks
  @ManyToOne(() => Task, (task) => task.subtasks, {
    nullable: true,
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'parentId' })
  parent: Task;

  @Column({ nullable: true })
  parentId: string;

  @OneToMany(() => Task, (task) => task.parent)
  subtasks: Task[];

  // Primary assignee (shown as the main avatar on the card)
  @ManyToOne(() => User, (user) => user.tasks, { nullable: true, eager: true })
  @JoinColumn({ name: 'assigneeId' })
  assignee: User;

  @Column({ nullable: true })
  assigneeId: string;

  // Reporter (list view "Reporter" field)
  @ManyToOne(() => User, { nullable: true, eager: true })
  @JoinColumn({ name: 'reporterId' })
  reporter: User;

  @Column({ nullable: true })
  reporterId: string;

  // Additional members beyond the primary assignee
  @ManyToMany(() => User, { eager: true })
  @JoinTable({
    name: 'task_members',
    joinColumn: { name: 'taskId', referencedColumnName: 'id' },
    inverseJoinColumn: { name: 'userId', referencedColumnName: 'id' },
  })
  members: User[];

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}

