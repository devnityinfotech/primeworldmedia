import { Status } from "../../lib/enums";
import { Stories } from "../../lib/models";
import { TypesObjectId } from "../../lib/schemas";
import type { PaginationParams } from "../utils/common";

class StoriesDao {
  private readonly activeStoriesFilter = { status: Status.ACTIVE };
  private readonly publicListProjection =
    "-content -uploadedBy -status -updatedAt -__v";

  async createStories(data: object) {
    return Stories.create(data);
  }

  async getStories() {
    return Stories.find(this.activeStoriesFilter).sort({ createdAt: -1 }).lean();
  }

  async getStoriesById(id: TypesObjectId | string) {
    return Stories.findOne({
      _id: id,
      ...this.activeStoriesFilter,
    }).lean();
  }

  async getYourStories(id: TypesObjectId | string, { skip, limit }: PaginationParams) {
    const [items, totalItems] = await Promise.all([
      Stories.find({ uploadedBy: id, ...this.activeStoriesFilter }).sort({ createdAt: -1 }).skip(skip).limit(limit).lean(),
      Stories.countDocuments({ uploadedBy: id, ...this.activeStoriesFilter })
    ]);
    return { items, totalItems };
  }

  async getPublicStoriesSummaries({ skip, limit }: PaginationParams) {
    const [items, totalItems] = await Promise.all([
      Stories.find(this.activeStoriesFilter)
        .select(this.publicListProjection)
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),
      Stories.countDocuments(this.activeStoriesFilter),
    ]);

    return { items, totalItems };
  }

  async getStoriesByIdAndIncrementViews(id: TypesObjectId | string) {
    return Stories.findOneAndUpdate(
      {
        _id: id,
        ...this.activeStoriesFilter,
      },
      { $inc: { views: 1 } },
      { new: true },
    ).lean();
  }

  async updateStories(id: TypesObjectId | string, data: object) {
    return Stories.findOneAndUpdate({ _id: id }, { $set: data }, { new: true });
  }
}

export default new StoriesDao();
