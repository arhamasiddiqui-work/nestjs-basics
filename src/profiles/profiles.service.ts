import { Injectable, NotFoundException } from '@nestjs/common';
import type { CreateProfileDto } from './dto/create-profile-dto';
import type { UpdateProfileData } from './dto/update-profile-dto';

@Injectable()
export class ProfilesService {
  private profiles = [
    {
      id: '1',
      name: 'Brianna Watts',
      description:
        'A passionate full-stack developer who enjoys solving complex problems, collaborating with teams, and continuously learning new technologies.',
    },
    {
      id: '2',
      name: 'Jasper Quinn',
      description:
        'A backend engineer who loves building scalable APIs, automating workflows, and exploring modern software architecture.',
    },
    {
      id: '3',
      name: 'Leo Park',
      description:
        'A frontend enthusiast focused on creating clean user interfaces, improving user experience, and staying up to date with web development trends.',
    },
  ];

  findAll() {
    return this.profiles;
  }

  findOne(id: string) {
    const matchingProfile = this.profiles.find((profile) => profile.id === id);
    if (!matchingProfile) {
      throw new Error(`Profile with ID ${id} not found.`);
    }
    return matchingProfile;
  }

  create(createProfileDto: CreateProfileDto) {
    const createdProfile = {
      id: '1',
      ...createProfileDto,
    };
    this.profiles.push(createdProfile);
    return createdProfile;
  }
  
  update(id: string, updatedProfileDto: UpdateProfileData) {
    const matchingProfile = this.profiles.find(
      (exisitingProfile) => exisitingProfile.id === id,
    );
    if (!matchingProfile) {
      throw new NotFoundException(`Profile with ID ${id} not found`);
    }
    matchingProfile.name = updatedProfileDto.name;
    matchingProfile.description = updatedProfileDto.description;
    return matchingProfile;
  }

  remove(id: string): void {
    const deleteProfile = this.profiles.findIndex(
      (profile) => profile.id === id,
    );
    if (deleteProfile === -1) {
      throw new NotFoundException(`Profile with ID ${id} not found`);
    }
    this.profiles.splice(deleteProfile, 1);
  }
}
