import { RequestHandler, Router } from "express";
import { uploadCompanyLogo } from "../../middlewares/uploadMiddleware";
import CompanyService from "./companyService";

const CompanyRoutes = Router();

CompanyRoutes.post(
  "/create-company",
  uploadCompanyLogo,
  CompanyService.createCompany as RequestHandler,
);

CompanyRoutes.get(
  "/get-companies",
  CompanyService.getAllCompanies as RequestHandler,
);

CompanyRoutes.get(
  "/get-company/:id",
  CompanyService.getCompanyById as RequestHandler,
);

CompanyRoutes.get(
  "/get-your-companies",
  CompanyService.getYourCompanies as RequestHandler,
);

CompanyRoutes.put(
  "/update-company/:id",
  uploadCompanyLogo,
  CompanyService.updateCompany as RequestHandler,
);

CompanyRoutes.put(
  "/delete-company/:id",
  CompanyService.deleteCompany as RequestHandler,
);

export { CompanyRoutes };
