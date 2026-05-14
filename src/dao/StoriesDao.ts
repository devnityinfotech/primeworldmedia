import { Status } from "../../lib/enums";
import { Stories } from "../../lib/models";
import { TypesObjectId } from "../../lib/schemas";

class StoriesDao {
  private readonly activeStoriesFilter = { status: Status.ACTIVE };
  private readonly publicListProjection =
    "-content -uploadedBy -status -updatedAt -__v";

  async createStories(data: object) {
    return Stories.create(data);
  }

  async getStories() {
    return Stories.find(this.activeStoriesFilter)
      .sort({ createdAt: -1 })
      .select('title image category date')
      .lean();
  }

  async getStoriesById(id: TypesObjectId | string) {
    return Stories.findOne({
      _id: id,
      ...this.activeStoriesFilter,
    }).lean();
  }

  async getYourStories(id: TypesObjectId | string) {
    return Stories.find({
      uploadedBy: id,
      ...this.activeStoriesFilter,
    })
      .select("title image category date")
      .sort({ createdAt: -1 })
      .lean();
  }

  async getPublicStoriesSummaries() {
    return Stories.find(this.activeStoriesFilter)
      .select(this.publicListProjection)
      .select('title image category date')
      .sort({ createdAt: -1 })
      .lean();
  }

  async getStoriesByIdAndIncrementViews(id: TypesObjectId | string) {
    return Stories.findOneAndUpdate(
      {
        _id: id,
        ...this.activeStoriesFilter,
      },
      { $inc: { views: 1 } },
      { new: true, timestamps: false },
    ).lean();
  }

  async updateStories(id: TypesObjectId | string, data: object) {
    return Stories.findOneAndUpdate({ _id: id }, { $set: data }, { new: true });
  }
}

export default new StoriesDao();
