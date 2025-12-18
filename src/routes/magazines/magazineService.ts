import { Request, Response } from "express";
import MagazinesDao from "../../dao/MagazinesDao";
import AuthDao from "../../dao/AuthDao";
import { Status } from "../../../lib/enums";

class MagazineService {
  async createMagazine(req: Request, res: Response) {
    try {
      const data = JSON.parse(req.body.data);

      const files = req.files as {
        image?: Express.Multer.File[];
        pdf?: Express.Multer.File[];
      };

      const image = files?.image?.[0]?.filename;
      const pdf = files?.pdf?.[0]?.filename;
      console.log("2");
      console.log(image);
      console.log(pdf);

      if (!image || !pdf) {
        return res.status(400).json({
          success: false,
          message: "Both image and PDF file are required.",
        });
      }

      const _id = req.user;
      const user = await AuthDao.findUserById(_id);
      const uploadMagazine = await MagazinesDao.createMagazine({
        ...data,
        author: user?.name,
        uploadedBy: _id,
        image,
        pdf,
      });

      if (!uploadMagazine) {
        return res.status(500).json({
          success: false,
          message: "Failed to upload magazine. Please try again.",
        });
      }

      return res.status(201).json({
        success: true,
        message: "Magazine uploaded successfully.",
        data: uploadMagazine,
      });
    } catch (err) {
      console.log(err);

      return res.status(500).json({
        success: false,
        message: "Internal Server Error",
        err,
      });
    }
  }

  async getMagazine(req: Request, res: Response) {
    try {
      const magazine = await MagazinesDao.getAllMagazine();

      if (!magazine || magazine.length === 0)
        return res.status(404).json({
          success: false,
          message: "No magazines found.",
        });

      return res.status(200).json({
        success: true,
        message: "Magazines fetched successfully.",
        data: magazine,
      });
    } catch (error) {
      return res.status(500).json({
        success: false,
        message: "Internal Server Error",
      });
    }
  }
  async getYourMagazine(req: Request, res: Response) {
    try {
      const id = req.user;
      if (!id)
        return res.status(401).json({
          success: false,
          message: "Unauthorized access. Please login again.",
        });

      const magazine = await MagazinesDao.getMagazineByUser(id);

      if (!magazine)
        return res.status(404).json({
          success: false,
          message: "No magazines found.",
        });

      return res.status(200).json({
        success: true,
        message: "Magazines fetched successfully.",
        data: magazine,
      });
    } catch (error) {
      return res.status(500).json({
        success: false,
        message: "Internal Server Error",
      });
    }
  }

  async getMagazineById(req: Request, res: Response) {
    try {
      const magazineid = req.params.id;
      const id = req.user;

      const user = await AuthDao.findUserById(id);

      if (!user)
        return res.status(404).json({
          success: false,
          message: "User not found.",
        });

      if (!magazineid)
        return res.status(401).json({
          success: false,
          message: "Please Provide Valid Id.",
        });

      const magazine = await MagazinesDao.getMagazineById(magazineid);
      return res.status(200).json({
        success: true,
        message: "Magazines fetched successfully.",
        data: magazine,
      });
    } catch (error) {
      return res.status(500).json({
        success: false,
        message: "Internal Server Error",
      });
    }
  }

  async deleteMagazine(req: Request, res: Response) {
    try {
      const magazineid = req.params.id;
      const id = req.user;

      const user = await AuthDao.findUserById(id);

      if (!user)
        return res.status(404).json({
          success: false,
          message: "User not found.",
        });

      if (!magazineid)
        return res.status(401).json({
          success: false,
          message: "Please Provide Valid Id.",
        });

      const magazine = await MagazinesDao.getMagazineById(magazineid);

      if (id !== magazine?.uploadedBy)
        return res.status(403).json({
          success: false,
          message: "You are not authorized to perform this action.",
        });

      const deletedMagazine = await MagazinesDao.updateMagazineById(
        magazineid,
        { status: Status.ARCHIVED }
      );

      if (!deletedMagazine)
        return res.status(404).json({
          success: false,
          message: "Magazine not found or already deleted.",
        });
      return res.status(200).json({
        success: true,
        message: "Magazine Deleted successfully.",
        data: deletedMagazine,
      });
    } catch (error) {
      return res.status(500).json({
        success: false,
        message: "Internal Server Error",
      });
    }
  }

  async updateMagazine(req: Request, res: Response) {
    try {
      const data = JSON.parse(req.body.data);
      const magazineId = req.params.id;
      const id = req.user;
      const files = req.files as {
        image?: Express.Multer.File[];
        pdfUrl?: Express.Multer.File[];
      };

      const magazine = await MagazinesDao.getMagazineById(magazineId);
      if (id !== magazine?.uploadedBy)
        return res
          .status(401)
          .json({ success: false, message: "Uathorized Access" });

      const updateMagazine = await MagazinesDao.updateMagazineById(id, {
        data,
      });

      if (!updateMagazine)
        return res.status(404).json({
          success: false,
          message: "Unable to Update Magazine.",
        });

      return res.status(200).json({
        success: true,
        message: "Magazine Updated successfully.",
        data: updateMagazine,
      });
    } catch (error) {
      return res.status(500).json({
        success: false,
        message: "Internal Server Error",
      });
    }
  }
}

export default new MagazineService();
