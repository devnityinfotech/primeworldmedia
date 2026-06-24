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
    return Magazines.findOne({
      _id: id,
      ...this.activeMagazineFilter,
    }).lean();
  }
  async updateMagazineById(id: TypesObjectId | string, data: Object) {
    return Magazines.findOneAndUpdate(
      { _id: id },
      {
        $set: data,
      },
      { returnDocument: 'after' }
    );
  }

  async getMyMagazineById(id: TypesObjectId | string) {
    return Magazines.findOne({
      _id: id,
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
    return Magazines.findOneAndUpdate(
      {
        _id: id,
        ...this.activeMagazineFilter,
      },
      { $inc: { views: 1 } },
      { returnDocument: 'after', timestamps: false },
    ).lean();
  }
}
export default new MagazinesDao();
