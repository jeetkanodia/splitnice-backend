import express from "express";
import {
  createGroup,
  addMember,
  getMyGroups
} from "../controllers/group.controller";
import { protect } from "../middleware/auth.middleware";

const router = express.Router();

router.post("/", protect, createGroup);
router.get("/", protect, getMyGroups);
router.post("/:groupId/add-member", protect, addMember);

export default router;
