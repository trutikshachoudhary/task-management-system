import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { AuthProvider, User } from './user.entity';

@Injectable()
export class UsersService {
  constructor(
    @InjectRepository(User) private readonly repo: Repository<User>,
  ) {}

  findAll() {
    return this.repo.find({ order: { createdAt: 'ASC' } });
  }

  findById(id: string) {
    return this.repo.findOne({ where: { id } });
  }

  findByEmail(email: string) {
    return this.repo.findOne({ where: { email } });
  }

  async updateProfile(
    id: string,
    data: { name?: string; title?: string; username?: string },
  ) {
    const user = await this.findById(id);
    if (!user) return null;
    Object.assign(user, data);
    return this.repo.save(user);
  }

  createGuest(name = 'Guest') {
    // Short, human-friendly identifier for the session avatar (e.g. "G-4821")
    const suffix = Math.floor(1000 + Math.random() * 9000);
    return this.repo.save(
      this.repo.create({
        name: `${name}-${suffix}`,
        provider: AuthProvider.GUEST,
      }),
    );
  }

  async findOrCreateGoogleUser(profile: {
    email: string;
    name: string;
    avatarUrl?: string;
  }) {
    let user = await this.findByEmail(profile.email);
    if (!user) {
      user = await this.repo.save(
        this.repo.create({
          email: profile.email,
          name: profile.name,
          avatarUrl: profile.avatarUrl,
          provider: AuthProvider.GOOGLE,
        }),
      );
    }
    return user;
  }
}
