import { Request, Response } from "express";
import { Status } from "../../../lib/enums";
import CompanyDao from "../../dao/CompanyDao";

const parseBodyData = (req: Request) => {
  if (req.body.data) {
    return JSON.parse(req.body.data);
  }

  return req.body || {};
};

const getCompanyLogo = (req: Request) => {
  const files = req.files as {
    logo?: Express.Multer.File[];
  };

  return files?.logo?.[0]?.path;
};

const COMPANY_UPDATE_FIELDS = [
  "id",
  "name",
  "location",
  "country",
  "tagline",
  "description",
  "longDescription",
  "logoText",
  "logoColor",
  "logoUrl",
  "website",
  "batch",
  "batchYear",
  "founded",
  "teamSize",
  "category",
  "tags",
  "size",
  "featured",
  "founders",
  "linkedin",
  "twitter",
  "crunchbase",
] as const;

class CompanyService {
  async createCompany(req: Request, res: Response) {
    try {
      const data = parseBodyData(req);
      const logo = getCompanyLogo(req);
      const user = req.user;

      const company = await CompanyDao.createCompany({
        ...data,
        ...(user ? { uploadedBy: user } : {}),
        logoUrl: logo || data.logoUrl,
      });

      return res.status(201).json({
        success: true,
        message: "Company created successfully.",
        data: company,
      });
    } catch (error: any) {
      if (error?.code === 11000) {
        return res.status(409).json({
          success: false,
          message: "Company id already exists.",
        });
      }

      return res.status(500).json({
        success: false,
        message: "Internal Server Error",
      });
    }
  }

  async getAllCompanies(req: Request, res: Response) {
    try {
      const companies = await CompanyDao.getCompanies();

      return res.status(200).json({
        success: true,
        message: "Companies fetched successfully.",
        data: companies || [],
      });
    } catch (error) {
      return res.status(500).json({
        success: false,
        message: "Internal Server Error",
      });
    }
  }

  async getCompanyById(req: Request, res: Response) {
    try {
      const companyId = String(req.params.id);
      const company =
        (await CompanyDao.getCompanyById(companyId)) ||
        (await CompanyDao.getCompanyBySlug(companyId));

      if (!company) {
        return res.status(404).json({
          success: false,
          message: "No Company Found",
        });
      }

      return res.status(200).json({
        success: true,
        message: "Company Found",
        data: company,
      });
    } catch (error) {
      return res.status(500).json({
        success: false,
        message: "Internal Server Error",
      });
    }
  }

  async getYourCompanies(req: Request, res: Response) {
    try {
      const user = req.user;

      if (!user) {
        const companies = await CompanyDao.getCompanies();

        return res.status(200).json({
          success: true,
          message: "Companies fetched successfully.",
          data: companies || [],
        });
      }

      const companies = await CompanyDao.getYourCompanies(user);

      return res.status(200).json({
        success: true,
        message: "Companies fetched successfully.",
        data: companies || [],
      });
    } catch (error) {
      return res.status(500).json({
        success: false,
        message: "Internal Server Error",
      });
    }
  }

  async updateCompany(req: Request, res: Response) {
    try {
      const companyId = String(req.params.id);
      const data = parseBodyData(req);
      const logo = getCompanyLogo(req);
      const company = await CompanyDao.getCompanyById(companyId);

      if (!company) {
        return res.status(404).json({
          success: false,
          message: "No Company Found",
        });
      }

      const updatePayload: Record<string, unknown> = {};

      if (logo) updatePayload.logoUrl = logo;
      COMPANY_UPDATE_FIELDS.forEach((field) => {
        if (data[field] !== undefined) {
          updatePayload[field] = data[field];
        }
      });

      const updatedCompany = await CompanyDao.updateCompany(
        companyId,
        updatePayload,
      );

      if (!updatedCompany) {
        return res.status(404).json({
          success: false,
          message: "Company not found or update failed",
        });
      }

      return res.status(200).json({
        success: true,
        message: "Company updated successfully.",
        data: updatedCompany,
      });
    } catch (error: any) {
      if (error?.code === 11000) {
        return res.status(409).json({
          success: false,
          message: "Company id already exists.",
        });
      }

      return res.status(500).json({
        success: false,
        message: "Internal Server Error",
      });
    }
  }

  async deleteCompany(req: Request, res: Response) {
    try {
      const companyId = String(req.params.id);
      const company = await CompanyDao.getCompanyById(companyId);

      if (!company) {
        return res.status(404).json({
          success: false,
          message: "No Company Found",
        });
      }

      const deletedCompany = await CompanyDao.updateCompany(companyId, {
        status: Status.ARCHIVED,
      });

      if (!deletedCompany) {
        return res.status(400).json({
          success: false,
          message: "Unable to delete Company",
        });
      }

      return res.status(200).json({
        success: true,
        message: "Company deleted successfully.",
      });
    } catch (error) {
      return res.status(500).json({
        success: false,
        message: "Internal Server Error",
      });
    }
  }
}

export default new CompanyService();
