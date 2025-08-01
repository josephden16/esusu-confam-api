import e from 'express';
import { z } from 'zod';

export const CreateGroupSchema = z.object({
  name: z.string().min(3),
  description: z.string().min(10),
  maxCapacity: z.number().int().min(1).max(1000),
  isPublic: z.boolean(),
});

export const JoinGroupSchema = z.object({
  groupId: z.string().cuid(),
});

export const InviteGroupSchema = z.object({
  groupId: z.string().cuid(),
  userId: z.string().cuid(),
});

export const ApproveRejectRequestSchema = z.object({
  requestId: z.string().cuid(),
  status: z.enum(['APPROVED', 'REJECTED']),
});

export const SearchGroupsSchema = z.object({
  name: z.string().optional(),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(10),
});

export const GetGroupMembersSchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(10),
});

export const JoinGroupByInviteCodeSchema = z.object({
  inviteCode: z.string().min(2),
});

export type CreateGroupDto = z.infer<typeof CreateGroupSchema>;
export type JoinGroupDto = z.infer<typeof JoinGroupSchema>;
export type InviteGroupDto = z.infer<typeof InviteGroupSchema>;
export type ApproveRejectRequestDto = z.infer<
  typeof ApproveRejectRequestSchema
>;
export type SearchGroupsDto = z.infer<typeof SearchGroupsSchema>;
export type GetGroupMembersDto = z.infer<typeof GetGroupMembersSchema>;
export type JoinGroupByInviteCodeDto = z.infer<
  typeof JoinGroupByInviteCodeSchema
>;
