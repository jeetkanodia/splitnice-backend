import Group from "../models/Group";
import { Types } from "mongoose";

export const createGroupService = async (
  name: string,
  userId: string
) => {
  const group = await Group.create({
    name,
    createdBy: userId,
    members: [userId] // creator auto-added
  });

  return group;
};

export const addMemberService = async (
  groupId: string,
  userIdToAdd: string,
  requesterId: string
) => {
  const group = await Group.findById(groupId);

  if (!group) throw new Error("Group not found");

  // Only creator can add members
  if (group.createdBy.toString() !== requesterId) {
    throw new Error("Only group creator can add members");
  }

  if (group.members.includes(new Types.ObjectId(userIdToAdd))) {
    throw new Error("User already in group");
  }

  group.members.push(new Types.ObjectId(userIdToAdd));
  await group.save();

  return group;
};

export const getUserGroupsService = async (userId: string) => {
  const groups = await Group.find({
    members: userId
  }).populate("members", "name email");

  return groups;
};
