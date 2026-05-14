import { Status } from "../../lib/enums";
import { News } from "../../lib/models";
import { TypesObjectId } from "../../lib/schemas";

class newsDao {
  private readonly activeNewsFilter = { status: Status.ACTIVE };
  private readonly publicListProjection =
    "-content -uploadedBy -status -updatedAt -__v";

  async createNews(data: object) {
    return News.create(data);
  }

  async getNews() {
    return News.find(this.activeNewsFilter).sort({ createdAt: -1 }).select('title image category date updatedAt').lean();
  }

  async getNewsById(id: TypesObjectId | string) {
    return News.findOne({
      _id: id,
      ...this.activeNewsFilter,
    }).lean();
  }

  async getYourNews(id: TypesObjectId | string) {
    return News.find({
      uploadedBy: id,
      ...this.activeNewsFilter,
    })
      .select("title image category date updatedAt")
      .sort({ createdAt: -1 })
      .lean();
  }

  async getPublicNewsSummaries() {
    return News.find(this.activeNewsFilter)
      .select(this.publicListProjection)
      .select('title image category date')
      .sort({ createdAt: -1 })
      .lean();
  }

  async getNewsByIdAndIncrementViews(id: TypesObjectId | string) {
    return News.findOneAndUpdate(
      {
        _id: id,
        ...this.activeNewsFilter,
      },
      { $inc: { views: 1 } },
      { new: true, timestamps: false },
    ).lean();
  }

  async updateNews(id: TypesObjectId | string, data: object) {
    return News.findOneAndUpdate({ _id: id }, { $set: data }, { new: true });
  }
}

export default new newsDao();
