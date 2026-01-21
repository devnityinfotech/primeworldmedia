import { string } from "joi";
import { Status } from "../../lib/enums";
import { News } from "../../lib/models";
import { TypesObjectId } from "../../lib/schemas";

class newsDao {
  async createNews(data: object) {
    return News.create(data);
  }

  async getNews() {
    return News.find({ status: { $ne: Status.ARCHIVED } }).sort({
      createdAt: -1,
    });
  }

  async getNewsById(id: TypesObjectId | string) {
    return News.findOne({ _id: id, status: { $ne: Status.ARCHIVED } });
  }

  async getYourNews(id: TypesObjectId | string) {
    return News.find({ uploadedBy: id, status: { $ne: Status.ARCHIVED } }).sort(
      { createdAt: -1 },
    );
  }

  async updateNews(id: TypesObjectId | string, data: object) {
    // findOne ko findOneAndUpdate se replace karein
    return News.findOneAndUpdate({ _id: id }, { $set: data }, { new: true });
  }
}

export default new newsDao();
