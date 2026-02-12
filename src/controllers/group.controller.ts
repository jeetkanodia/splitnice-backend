import { Request, Response } from "express";
import {
  createGroupService,
  addMemberService,
  getUserGroupsService
} from "../services/group.service";

interface AuthRequest extends Request {
  user?: any;
}

export const createGroup = async (
  req: AuthRequest,
  res: Response
) => {
  try {
    const { name } = req.body;

    const group = await createGroupService(
      name,
      req.user.userId
    );

    res.status(201).json(group);
  } catch (error: any) {
    res.status(400).json({ message: error.message });
  }
};

export const addMember = async (
  req: AuthRequest,
  res: Response
) => {
  try {
    const { groupId } = req.params as { groupId: string };
    const { userId } = req.body;

    const group = await addMemberService(
      groupId,
      userId,
      req.user.userId
    );

    res.status(200).json(group);
  } catch (error: any) {
    res.status(400).json({ message: error.message });
  }
};

export const getMyGroups = async (
  req: AuthRequest,
  res: Response
) => {
  try {
    const groups = await getUserGroupsService(
      req.user.userId
    );

    res.status(200).json(groups);
  } catch (error: any) {
    res.status(400).json({ message: error.message });
  }
};
