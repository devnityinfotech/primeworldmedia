import { RequestHandler, Router } from "express";
import { verifyToken } from "../../utils/auth";
import { uploadNewsImage } from "../../middlewares/uploadMiddleware";
import BoardMemberService from "./BoardMembersServices";

const BoardMemberRoutes = Router();

BoardMemberRoutes.post(
  "/create-board-member",
  verifyToken(),
  uploadNewsImage,
  BoardMemberService.createBoardMember as RequestHandler
);

BoardMemberRoutes.get(
  "/get-board-members",
  BoardMemberService.getAllBoardMembers as RequestHandler
);

BoardMemberRoutes.get(
  "/get-board-member/:id",
  BoardMemberService.getBoardMemberById as RequestHandler
);

BoardMemberRoutes.get(
  "/get-board-member/slug/:slug",
  BoardMemberService.getBoardMemberBySlug as RequestHandler
);

BoardMemberRoutes.put(
  "/update-board-member/:id",
  verifyToken(),
  uploadNewsImage,
  BoardMemberService.updateBoardMember as RequestHandler
);

BoardMemberRoutes.delete(
  "/delete-board-member/:id",
  verifyToken(),
  BoardMemberService.deleteBoardMember as RequestHandler
);

export { BoardMemberRoutes };