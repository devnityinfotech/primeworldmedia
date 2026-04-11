import { Status } from "../../lib/enums";
import { News } from "../../lib/models";
import { TypesObjectId } from "../../lib/schemas";
import type { PaginationParams } from "../utils/common";

class newsDao {
  private readonly activeNewsFilter = { status: Status.ACTIVE };
  private readonly publicListProjection =
    "-content -uploadedBy -status -updatedAt -__v";

  async createNews(data: object) {
    return News.create(data);
  }

  async getNews() {
    return News.find(this.activeNewsFilter).sort({ createdAt: -1 }).lean();
  }

  async getNewsById(id: TypesObjectId | string) {
    return News.findOne({
      _id: id,
      ...this.activeNewsFilter,
    }).lean();
  }

  async getYourNews(id: TypesObjectId | string, { skip, limit }: PaginationParams) {
    const [items, totalItems] = await Promise.all([
      News.find({ uploadedBy: id, ...this.activeNewsFilter }).sort({ createdAt: -1 }).skip(skip).limit(limit).lean(),
      News.countDocuments({ uploadedBy: id, ...this.activeNewsFilter })
    ]);
    return { items, totalItems };
  }

  async getPublicNewsSummaries({ skip, limit }: PaginationParams) {
    const [items, totalItems] = await Promise.all([
      News.find(this.activeNewsFilter)
        .select(this.publicListProjection)
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),
      News.countDocuments(this.activeNewsFilter),
    ]);

    return { items, totalItems };
  }

  async getNewsByIdAndIncrementViews(id: TypesObjectId | string) {
    return News.findOneAndUpdate(
      {
        _id: id,
        ...this.activeNewsFilter,
      },
      { $inc: { views: 1 } },
      { new: true },
    ).lean();
  }

  async updateNews(id: TypesObjectId | string, data: object) {
    return News.findOneAndUpdate({ _id: id }, { $set: data }, { new: true });
  }
}

export default new newsDao();
