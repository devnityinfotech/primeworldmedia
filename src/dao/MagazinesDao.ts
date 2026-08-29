import { Status } from "../../lib/enums";
import { Magazines } from "../../lib/models";
import { TypesObjectId } from "../../lib/schemas";

class MagazinesDao {
  private readonly activeMagazineFilter = { status: { $ne: Status.ARCHIVED } };
  private readonly publicListProjection =
    "-content -uploadedBy -status -updatedAt -__v";

  async createMagazine(data: Object) {
    return Magazines.create(data);
  }

  async getAllMagazine() {
    return Magazines.find(this.activeMagazineFilter)
      .sort({
        createdAt: -1,
      })
      .lean();
  }
  async getMagazineByUser(_id: TypesObjectId | string) {
    return Magazines.find({
      uploadedBy: _id,
      ...this.activeMagazineFilter,
    })
      .sort({ createdAt: -1 })
      .lean();
  }

  async getMagazineById(id: TypesObjectId | string) {
    const isId = /^[a-f\d]{24}$/i.test(String(id));
    const query: any = isId ? { _id: id } : { slug: String(id) };
    return Magazines.findOne({
      ...query,
      ...this.activeMagazineFilter,
    }).lean();
  }
  async updateMagazineById(id: TypesObjectId | string, data: Object) {
    const isId = /^[a-f\d]{24}$/i.test(String(id));
    const query: any = isId ? { _id: id } : { slug: String(id) };
    return Magazines.findOneAndUpdate(
      query,
      {
        $set: data,
      },
      { returnDocument: 'after' }
    );
  }

  async getMyMagazineById(id: TypesObjectId | string) {
    const isId = /^[a-f\d]{24}$/i.test(String(id));
    const query: any = isId ? { _id: id } : { slug: String(id) };
    return Magazines.findOne({
      ...query,
      ...this.activeMagazineFilter,
    }).lean();
  }

  async getPublicMagazineSummaries() {
    return Magazines.find(this.activeMagazineFilter)
      .select(this.publicListProjection)
      .sort({
        createdAt: -1,
      })
      .lean();
  }

  async getMagazineByIdAndIncrementViews(id: TypesObjectId | string) {
    const isId = /^[a-f\d]{24}$/i.test(String(id));
    const query: any = isId ? { _id: id } : { slug: String(id) };
    return Magazines.findOneAndUpdate(
      {
        ...query,
        ...this.activeMagazineFilter,
      },
      { $inc: { views: 1 } },
      { returnDocument: 'after', timestamps: false },
    ).lean();
  }
}
export default new MagazinesDao();
