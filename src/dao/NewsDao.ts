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
}

export default new newsDao();
