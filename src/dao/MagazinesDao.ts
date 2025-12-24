import { Magazines } from "../../lib/models";
import { TypesObjectId } from "../../lib/schemas";

class MagazinesDao {
  async createMagazine(data: Object) {
    return Magazines.create(data);
  }

  async getAllMagazine() {
    return Magazines.find();
  }
  async getMagazineByUser(_id: TypesObjectId) {
    return Magazines.find({ uploadedBy: _id });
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
    return Magazines.findOne({ _id: id, status: { $ne: "archived" } });
  }

  
}
export default new MagazinesDao();
