import { Status } from "../../lib/enums";
import { Magazines } from "../../lib/models";
import { TypesObjectId } from "../../lib/schemas";

class MagazinesDao {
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
}
export default new MagazinesDao();
