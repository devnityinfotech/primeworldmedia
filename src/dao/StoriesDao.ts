import { string } from "joi";
import { Status } from "../../lib/enums";
import { Stories } from "../../lib/models";
import { TypesObjectId } from "../../lib/schemas";

class StoriesDao {
  async createStories(data: object) {
    return Stories.create(data);
  }

  async getStories() {
    return Stories.find({ status: { $ne: Status.ARCHIVED } }).sort({
      createdAt: -1,
    });
  }

  async getStoriesById(id: TypesObjectId | string) {
    return Stories.findOne({ _id: id, status: { $ne: Status.ARCHIVED } });
  }

  async getYourStories(id: TypesObjectId | string) {
    return Stories.find({ uploadedBy: id, status: { $ne: Status.ARCHIVED } }).sort(
      { createdAt: -1 },
    );
  }

  async updateStories(id: TypesObjectId | string, data: object) {
    return Stories.findOneAndUpdate({ _id: id }, { $set: data }, { new: true });
  }
}

export default new StoriesDao();
