import { Status } from "../../lib/enums";
import { Magazines } from "../../lib/models";
import { TypesObjectId } from "../../lib/schemas";

class MagazinesDao {
  private readonly publicListProjection =
    "-content -uploadedBy -status -updatedAt -__v";

  async createMagazine(data: Object) {
    return Magazines.create(data);
  }

  async getAllMagazine() {
    return Magazines.find({ status: { $ne: Status.ARCHIVED } }).sort({
      createdAt: -1,
    });
  }
  async getMagazineByUser(_id: TypesObjectId) {
    return Magazines.find({
      uploadedBy: _id,
      status: { $ne: Status.ARCHIVED },
    }).sort({ createdAt: -1, });
  }

  async getMagazineById(id: TypesObjectId | string) {
    return Magazines.findOne({ _id: id, status: { $ne: "archived" } });
  }
  async updateMagazineById(id: TypesObjectId | string, data: Object) {
    return Magazines.findOneAndUpdate(
      { _id: id },
      {
        $set: data,
      },
      { new: true }
    );
  }

  async getMyMagazineById(id: TypesObjectId | string) {
    return Magazines.findOne({ _id: id, status: { $ne: Status.ARCHIVED } });
  }

  async getPublicMagazineSummaries() {
    return Magazines.find({ status: { $ne: Status.ARCHIVED } })
      .select(this.publicListProjection)
      .sort({
        createdAt: -1,
      })
      .lean();
  }
}
export default new MagazinesDao();
