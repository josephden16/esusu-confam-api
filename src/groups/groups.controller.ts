import {
  Controller,
  Post,
  Body,
  Get,
  Query,
  Param,
  Delete,
  UseGuards,
} from '@nestjs/common';
import { GroupsService } from './groups.service';
import {
  CreateGroupDto,
  JoinGroupDto,
  InviteGroupDto,
  ApproveRejectRequestDto,
  SearchGroupsDto,
  ApproveRejectRequestSchema,
  InviteGroupSchema,
  JoinGroupSchema,
  SearchGroupsSchema,
  CreateGroupSchema,
  GetGroupMembersDto,
  JoinGroupByInviteCodeSchema,
  JoinGroupByInviteCodeDto,
} from './dtos/group.dto';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { User } from '../auth/user.decorator';
import { ZodValidationPipe } from 'src/common/pipes/zod-validation.pipe';

@Controller('groups')
export class GroupsController {
  constructor(private groupsService: GroupsService) {}

  @UseGuards(JwtAuthGuard)
  @Post()
  createGroup(
    @User() user: any,
    @Body(new ZodValidationPipe(CreateGroupSchema)) dto: CreateGroupDto,
  ) {
    return this.groupsService.createGroup(user.userId, dto);
  }

  @UseGuards(JwtAuthGuard)
  @Post('join-by-invite')
  joinPrivateGroupByInviteCode(
    @User() user: any,
    @Body(new ZodValidationPipe(JoinGroupByInviteCodeSchema))
    dto: JoinGroupByInviteCodeDto,
  ) {
    return this.groupsService.joinPrivateGroupByInviteCode(user.userId, dto);
  }

  @Get('search')
  searchPublicGroups(
    @Query(new ZodValidationPipe(SearchGroupsSchema)) dto: SearchGroupsDto,
  ) {
    return this.groupsService.searchPublicGroups(dto);
  }

  @UseGuards(JwtAuthGuard)
  @Post('join')
  requestToJoin(
    @User() user: any,
    @Body(new ZodValidationPipe(JoinGroupSchema)) dto: JoinGroupDto,
  ) {
    return this.groupsService.requestToJoin(user.userId, dto);
  }

  @UseGuards(JwtAuthGuard)
  @Post('invite')
  inviteToGroup(
    @User() user: any,
    @Body(new ZodValidationPipe(InviteGroupSchema)) dto: InviteGroupDto,
  ) {
    return this.groupsService.inviteToGroup(user.userId, dto);
  }

  @UseGuards(JwtAuthGuard)
  @Get(':groupId/members')
  getGroupMembers(
    @User() user: any,
    @Param('groupId') groupId: string,
    @Query(new ZodValidationPipe(SearchGroupsSchema)) dto: GetGroupMembersDto,
  ) {
    return this.groupsService.getGroupMembers(user.userId, groupId, dto);
  }

  @UseGuards(JwtAuthGuard)
  @Post('requests')
  approveOrRejectRequest(
    @User() user: any,
    @Body(new ZodValidationPipe(ApproveRejectRequestSchema))
    dto: ApproveRejectRequestDto,
  ) {
    return this.groupsService.approveOrRejectRequest(user.userId, dto);
  }

  @UseGuards(JwtAuthGuard)
  @Delete(':groupId/members/:memberId')
  removeMember(
    @User() user: any,
    @Param('groupId') groupId: string,
    @Param('memberId') memberId: string,
  ) {
    return this.groupsService.removeMember(user.userId, groupId, memberId);
  }
}
