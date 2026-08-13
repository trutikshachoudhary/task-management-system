import { IsEnum, IsInt, Min } from 'class-validator';
import { TaskStatus } from '../task.entity';

export class ReorderTaskDto {
  @IsEnum(TaskStatus)
  status: TaskStatus;

  @IsInt()
  @Min(0)
  position: number;
}
