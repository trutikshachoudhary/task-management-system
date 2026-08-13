import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AuthModule } from './auth/auth.module';
import { UsersModule } from './users/users.module';
import { ProjectsModule } from './projects/projects.module';
import { TasksModule } from './tasks/tasks.module';
import { User } from './users/user.entity';
import { Project } from './projects/project.entity';
import { Task } from './tasks/task.entity';
import { TaskActivity } from './tasks/task-activity.entity';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    TypeOrmModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (config: ConfigService) => {
        const entities = [User, Project, Task, TaskActivity];
        const databaseUrl = config.get<string>('DATABASE_URL');

        // Production (Render/Railway/Neon/etc.) — a real Postgres instance,
        // since free-tier hosts wipe local disk on every restart/redeploy,
        // which would silently reset a SQLite file.
        if (databaseUrl) {
          return {
            type: 'postgres' as const,
            url: databaseUrl,
            entities,
            synchronize: true, // fine for an assessment project; use migrations in prod
            ssl: { rejectUnauthorized: false }, // most managed Postgres hosts require this
          };
        }

        // Local development — zero-setup SQLite file.
        return {
          type: 'sqlite' as const,
          database: config.get<string>('DB_PATH') ?? './data/db.sqlite',
          entities,
          synchronize: true,
        };
      },
    }),
    AuthModule,
    UsersModule,
    ProjectsModule,
    TasksModule,
  ],
})
export class AppModule {}
