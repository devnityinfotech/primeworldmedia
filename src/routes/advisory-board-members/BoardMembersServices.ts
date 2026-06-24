import { Request, Response } from "express";
import BoardMemberDao from "../../dao/BoardMembersDao";

class BoardMemberService {
  async createBoardMember(req: Request, res: Response) {
    try {
      const data = req.body.data ? JSON.parse(req.body.data) : req.body;
      const files = req.files as {
        image?: Express.Multer.File[];
      };
      const image = files?.image?.[0]?.path;

      if (!image) {
        return res.status(400).json({
          success: false,
          message: "image is required.",
        });
      }
      if (!data.name) {
        return res.status(400).json({
          success: false,
          message: "name is required.",
        });
      }

      const slug = await BoardMemberDao.generateUniqueSlug(data.name);
      
      const boardMember = await BoardMemberDao.createBoardMember({
        ...data,
        slug,
        image: image,
      });
      
      return res.status(201).json({
        success: true,
        message: "Board member created successfully.",
        data: boardMember,
      });
    } catch (error) {
      return res.status(500).json({
        success: false,
        message: "Internal Server Error",
        error
      });
    }
  }

  async getAllBoardMembers(req: Request, res: Response) {
    try {
      const data = await BoardMemberDao.getAllBoardMembers();
      if (!data)
        return res
          .status(404)
          .json({ success: false, message: "No Board Members Found" });

      return res.status(200).json({
        success: true,
        message: "Board members fetched successfully.",
        data: data,
      });
    } catch (error) {
      return res.status(500).json({
        success: false,
        message: "Internal Server Error",
      });
    }
  }

  async getBoardMemberById(req: Request, res: Response) {
    try {
      const boardMemberId = String(req.params.id);
      const boardMember = await BoardMemberDao.getBoardMemberById(boardMemberId);

      if (!boardMember) {
        return res.status(404).json({
          success: false,
          message: "Board Member Not Found",
        });
      }

      return res.status(200).json({
        success: true,
        message: "Board Member Found",
        data: boardMember,
      });
    } catch (error) {
      return res.status(500).json({
        success: false,
        message: "Internal Server Error",
        error,
      });
    }
  }

  async getBoardMemberBySlug(req: Request, res: Response) {
    try {
      const slug = String(req.params.slug);
      const boardMember = await BoardMemberDao.getBoardMemberBySlug(slug);

      if (!boardMember) {
        return res.status(404).json({
          success: false,
          message: "Board Member Not Found",
        });
      }

      return res.status(200).json({
        success: true,
        message: "Board Member Found",
        data: boardMember,
      });
    } catch (error) {
      return res.status(500).json({
        success: false,
        message: "Internal Server Error",
        error,
      });
    }
  }

  async updateBoardMember(req: Request, res: Response) {
    try {
      const boardMemberId = String(req.params.id);
      const data = req.body.data ? JSON.parse(req.body.data) : req.body;
      const files = req.files as {
        image?: Express.Multer.File[];
      };
      const image = files?.image?.[0]?.path;

      const boardMember = await BoardMemberDao.getBoardMemberById(boardMemberId);
      if (!boardMember)
        return res
          .status(404)
          .json({ success: false, message: "Board Member Not Found" });

      const updatePayload: any = {};
      if (image) updatePayload.image = image;
      if (data.name) updatePayload.name = data.name;
      if (data.name) {
        updatePayload.slug = await BoardMemberDao.generateUniqueSlug(
          data.name,
          boardMemberId,
        );
      }
      if (data.title) updatePayload.title = data.title;
      if (data.company) updatePayload.company = data.company;
      if (data.linkedin) updatePayload.linkedin = data.linkedin;
      if (data.country) updatePayload.country = data.country;
      if (data.education) updatePayload.education = data.education;
      if (data.occupation) updatePayload.occupation = data.occupation;
      if (data.organization) updatePayload.organization = data.organization;
      if (data.award) updatePayload.award = data.award;
      if (data.website) updatePayload.website = data.website;
      if (data.about) updatePayload.about = data.about;
      if (data.educationSection) updatePayload.educationSection = data.educationSection;
      if (data.career) updatePayload.career = data.career;
      if (data.personalLife) updatePayload.personalLife = data.personalLife;
      if (data.achievements) updatePayload.achievements = data.achievements;
      if (data.awardsAndHonors) updatePayload.awardsAndHonors = data.awardsAndHonors;

      const updatedBoardMember = await BoardMemberDao.updateBoardMember(
        boardMemberId,
        updatePayload,
      );

      if (!updatedBoardMember)
        return res.status(404).json({
          success: false,
          message: "Board member not found or update failed",
        });

      return res.status(200).json({
        success: true,
        message: "Board member updated successfully",
        data: updatedBoardMember,
      });
    } catch (error) {
      return res.status(500).json({
        success: false,
        message: "Internal Server Error",
      });
    }
  }

  async deleteBoardMember(req: Request, res: Response) {
    try {
      const boardMemberId = String(req.params.id);

      const boardMember = await BoardMemberDao.getBoardMemberById(boardMemberId);
      if (!boardMember)
        return res
          .status(404)
          .json({ success: false, message: "Board Member Not Found" });

      const deletedBoardMember = await BoardMemberDao.deleteBoardMember(boardMemberId);
      if (!deletedBoardMember)
        return res
          .status(400)
          .json({ success: false, message: "Unable to delete Board Member" });

      return res
        .status(200)
        .json({ success: true, message: "Board Member Deleted Successfully" });
    } catch (error) {
      return res.status(500).json({
        success: false,
        message: "Internal Server Error",
      });
    }
  }
}

export default new BoardMemberService();
