import {
  Injectable,
  ForbiddenException,
  NotFoundException,
  BadRequestException,
  InternalServerErrorException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import {
  CreateGroupDto,
  JoinGroupDto,
  InviteGroupDto,
  ApproveRejectRequestDto,
  SearchGroupsDto,
  GetGroupMembersDto,
  JoinGroupByInviteCodeDto,
} from './dtos/group.dto';
import { v4 as uuidv4 } from 'uuid';

@Injectable()
export class GroupsService {
  constructor(private prisma: PrismaService) {}

  async createGroup(userId: string, dto: CreateGroupDto) {
    try {
      const inviteCode = dto.isPublic ? null : uuidv4();
      const group = await this.prisma.group.create({
        data: {
          name: dto.name,
          description: dto.description,
          maxCapacity: dto.maxCapacity,
          isPublic: dto.isPublic,
          adminId: userId,
          inviteCode,
        },
      });

      await this.prisma.groupMember.create({
        data: {
          userId,
          groupId: group.id,
        },
      });

      return { ...group, inviteCode };
    } catch (err) {
      console.error(err);
      throw new InternalServerErrorException('Failed to create group');
    }
  }

  async joinPrivateGroupByInviteCode(
    userId: string,
    dto: JoinGroupByInviteCodeDto,
  ) {
    try {
      const group = await this.prisma.group.findUnique({
        where: { inviteCode: dto.inviteCode },
        include: { members: true },
      });
      if (!group || group.isPublic) {
        throw new NotFoundException('Group not found or is not private');
      }

      const existingMember = await this.prisma.groupMember.findFirst({
        where: { userId },
      });
      if (existingMember) {
        throw new BadRequestException('User already belongs to a group');
      }

      if (group.members.length >= group.maxCapacity) {
        throw new BadRequestException('Group has reached maximum capacity');
      }

      return this.prisma.groupMember.create({
        data: {
          userId,
          groupId: group.id,
        },
      });
    } catch (error) {
      if (
        error instanceof NotFoundException ||
        error instanceof BadRequestException
      ) {
        throw error;
      }
      throw new InternalServerErrorException('Failed to create group');
    }
  }

  async searchPublicGroups(dto: SearchGroupsDto) {
    try {
      const { name = '', page = 1, limit = 10 } = dto;
      const skip = (page - 1) * limit;

      const [groups, total] = await Promise.all([
        this.prisma.group.findMany({
          where: {
            isPublic: true,
            name: { contains: name, mode: 'insensitive' },
          },
          skip,
          take: parseInt(limit.toString(), 10),
        }),
        this.prisma.group.count({
          where: {
            isPublic: true,
            name: { contains: name, mode: 'insensitive' },
          },
        }),
      ]);

      return {
        data: groups,
        meta: {
          total,
          page,
          limit,
          totalPages: Math.ceil(total / limit),
        },
      };
    } catch (err) {
      console.error(err);
      throw new InternalServerErrorException('Failed to search public groups');
    }
  }

  async requestToJoin(userId: string, dto: JoinGroupDto) {
    try {
      const group = await this.prisma.group.findUnique({
        where: { id: dto.groupId },
      });
      if (!group || !group.isPublic) {
        throw new NotFoundException('Group not found or is private');
      }

      const existingMember = await this.prisma.groupMember.findFirst({
        where: { userId },
      });
      if (existingMember) {
        throw new BadRequestException('User already belongs to a group');
      }

      const existingRequest = await this.prisma.joinRequest.findFirst({
        where: { userId, groupId: dto.groupId },
      });
      if (existingRequest) {
        throw new BadRequestException('Join request already exists');
      }

      const memberCount = await this.prisma.groupMember.count({
        where: { groupId: dto.groupId },
      });
      if (memberCount >= group.maxCapacity) {
        throw new BadRequestException('Group has reached maximum capacity');
      }

      return await this.prisma.joinRequest.create({
        data: {
          userId,
          groupId: dto.groupId,
        },
      });
    } catch (err) {
      if (
        err instanceof BadRequestException ||
        err instanceof NotFoundException
      )
        throw err;
      throw new InternalServerErrorException('Failed to process join request');
    }
  }

  async inviteToGroup(userId: string, dto: InviteGroupDto) {
    try {
      const group = await this.prisma.group.findUnique({
        where: { id: dto.groupId },
        include: { members: true },
      });
      if (!group || group.adminId !== userId) {
        throw new ForbiddenException('Not authorized to invite to this group');
      }

      const targetUser = await this.prisma.user.findUnique({
        where: { id: dto.userId },
      });
      if (!targetUser) {
        throw new NotFoundException('User not found');
      }

      const existingMember = await this.prisma.groupMember.findFirst({
        where: { userId: dto.userId },
      });
      if (existingMember) {
        throw new BadRequestException('User already belongs to a group');
      }

      if (group.members.length >= group.maxCapacity) {
        throw new BadRequestException('Group has reached maximum capacity');
      }

      return await this.prisma.groupMember.create({
        data: {
          userId: dto.userId,
          groupId: dto.groupId,
        },
      });
    } catch (err) {
      if (
        err instanceof ForbiddenException ||
        err instanceof NotFoundException ||
        err instanceof BadRequestException
      ) {
        throw err;
      }
      throw new InternalServerErrorException('Failed to invite user to group');
    }
  }

  async getGroupMembers(
    userId: string,
    groupId: string,
    dto: GetGroupMembersDto,
  ) {
    try {
      const group = await this.prisma.group.findUnique({
        where: { id: groupId },
      });
      if (!group || group.adminId !== userId) {
        throw new ForbiddenException('Not authorized to view group members');
      }

      const { page = 1, limit = 10 } = dto;
      const skip = (page - 1) * limit;

      const [groups, total] = await Promise.all([
        this.prisma.groupMember.findMany({
          where: {
            groupId,
          },
          skip,
          take: parseInt(limit.toString(), 10),
        }),
        this.prisma.groupMember.count({
          where: {
            groupId,
          },
        }),
      ]);

      return {
        data: groups,
        meta: {
          total,
          page,
          limit,
          totalPages: Math.ceil(total / limit),
        },
      };
    } catch (err) {
      if (err instanceof ForbiddenException) throw err;
      throw new InternalServerErrorException('Failed to fetch group members');
    }
  }

  async approveOrRejectRequest(userId: string, dto: ApproveRejectRequestDto) {
    try {
      const request = await this.prisma.joinRequest.findUnique({
        where: { id: dto.requestId },
        include: { group: true },
      });
      if (!request || request.group.adminId !== userId) {
        throw new ForbiddenException('Not authorized to manage this request');
      }

      if (dto.status === 'APPROVED') {
        const memberCount = await this.prisma.groupMember.count({
          where: { groupId: request.groupId },
        });
        if (memberCount >= request.group.maxCapacity) {
          throw new BadRequestException('Group has reached maximum capacity');
        }

        const existingMember = await this.prisma.groupMember.findFirst({
          where: { userId: request.userId },
        });
        if (existingMember) {
          throw new BadRequestException('User already belongs to a group');
        }

        await this.prisma.groupMember.create({
          data: {
            userId: request.userId,
            groupId: request.groupId,
          },
        });
      }

      return await this.prisma.joinRequest.update({
        where: { id: dto.requestId },
        data: { status: dto.status },
      });
    } catch (err) {
      if (
        err instanceof ForbiddenException ||
        err instanceof BadRequestException
      ) {
        throw err;
      }
      throw new InternalServerErrorException('Failed to update request status');
    }
  }

  async removeMember(userId: string, groupId: string, memberId: string) {
    try {
      const group = await this.prisma.group.findUnique({
        where: { id: groupId },
      });
      if (!group || group.adminId !== userId) {
        throw new ForbiddenException('Not authorized to remove members');
      }

      if (memberId === userId) {
        throw new BadRequestException('Cannot remove yourself');
      }

      return await this.prisma.groupMember.delete({
        where: { userId: memberId, groupId },
      });
    } catch (err) {
      if (
        err instanceof ForbiddenException ||
        err instanceof BadRequestException
      ) {
        throw err;
      }
      throw new InternalServerErrorException('Failed to remove member');
    }
  }
}
