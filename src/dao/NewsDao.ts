import { Status } from "../../lib/enums";
import { News } from "../../lib/models";

class newsDao {
  async createNews(data: object) {
    return News.create(data);
  }

  async getNews() {
    return News.find({ status: { $ne: Status.ARCHIVED } });
  }
}

export default new newsDao();
