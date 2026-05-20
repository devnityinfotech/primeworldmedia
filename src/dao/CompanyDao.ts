import { Status } from "../../lib/enums";
import { Company } from "../../lib/models";
import { TypesObjectId } from "../../lib/schemas";
import { isValidObjectId } from "mongoose";

class CompanyDao {
  private readonly activeCompanyFilter = { status: Status.ACTIVE };
  private readonly publicListProjection = "-uploadedBy -status -updatedAt -__v";

  async createCompany(data: object) {
    return Company.create(data);
  }

  async getCompanies() {
    return Company.find(this.activeCompanyFilter)
      .select(this.publicListProjection)
      .sort({ featured: -1, createdAt: -1 })
      .lean();
  }

  async getCompanyById(id: TypesObjectId | string) {
    if (!isValidObjectId(id)) {
      return null;
    }

    return Company.findOne({
      _id: id,
      ...this.activeCompanyFilter,
    }).lean();
  }

  async getCompanyBySlug(id: string) {
    return Company.findOne({
      id,
      ...this.activeCompanyFilter,
    }).lean();
  }

  async getYourCompanies(id: TypesObjectId | string) {
    return Company.find({
      uploadedBy: id,
      ...this.activeCompanyFilter,
    })
      .select(this.publicListProjection)
      .sort({ createdAt: -1 })
      .lean();
  }

  async updateCompany(id: TypesObjectId | string, data: object) {
    return Company.findOneAndUpdate({ _id: id }, { $set: data }, { returnDocument: 'after' });
  }
}

export default new CompanyDao();
