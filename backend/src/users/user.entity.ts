import {
  Column,
  CreateDateColumn,
  Entity,
  OneToMany,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { Task } from '../tasks/task.entity';

export enum AuthProvider {
  GUEST = 'guest',
  GOOGLE = 'google',
}

@Entity('users')
export class User {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ nullable: true })
  name: string;

  @Column({ nullable: true, unique: false })
  email: string;

  @Column({ nullable: true })
  avatarUrl: string;

  @Column({ nullable: true })
  title: string;

  @Column({ nullable: true })
  username: string;

  @Column({ type: 'varchar', default: AuthProvider.GUEST })
  provider: AuthProvider;

  @CreateDateColumn()
  createdAt: Date;

  @OneToMany(() => Task, (task) => task.assignee)
  tasks: Task[];
}
