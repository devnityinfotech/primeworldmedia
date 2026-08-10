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
      .select("title image category date slug metaTitle noIndex createdAt updatedAt")
      .lean();
  }

  async getStoriesById(id: TypesObjectId | string) {
    const isId = /^[a-f\d]{24}$/i.test(String(id));
    const query: any = isId ? { _id: id } : { slug: String(id) };
    return Stories.findOne({
      ...query,
      ...this.activeStoriesFilter,
    })
      .select('uploadedBy title description content image category date author status views likes comments authorAvatar slug metaTitle metaDescription metaKeywords canonicalUrl noIndex createdAt updatedAt')
      .lean();
  }

  async getYourStories(id: TypesObjectId | string) {
    return Stories.find({
      uploadedBy: id,
      ...this.activeStoriesFilter,
    })
      .select("title image category date slug metaTitle")
      .sort({ createdAt: -1 })
      .lean();
  }

  async getPublicStoriesSummaries() {
    return Stories.find(this.activeStoriesFilter)
      .select(this.publicListProjection)
      .select('title image category date slug metaTitle')
      .sort({ createdAt: -1 })
      .lean();
  }

  async getStoriesByIdAndIncrementViews(id: TypesObjectId | string) {
    const isId = /^[a-f\d]{24}$/i.test(String(id));
    const query: any = isId ? { _id: id } : { slug: String(id) };
    return Stories.findOneAndUpdate(
      {
        ...query,
        ...this.activeStoriesFilter,
      },
      { $inc: { views: 1 } },
      { returnDocument: 'after', timestamps: false },
    )
      .select('uploadedBy title description content image category date author status views likes comments authorAvatar slug metaTitle metaDescription metaKeywords canonicalUrl noIndex createdAt updatedAt')
      .lean();
  }

  async updateStories(id: TypesObjectId | string, data: object) {
    const isId = /^[a-f\d]{24}$/i.test(String(id));
    const query: any = isId ? { _id: id } : { slug: String(id) };
    return Stories.findOneAndUpdate(query, { $set: data }, { returnDocument: 'after' }).lean();
  }

  async generateUniqueSlug(title: string, excludeId?: TypesObjectId | string) {
    let generatedSlug = title
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9\s-]/g, "")
      .replace(/\s+/g, "-")
      .replace(/-+/g, "-");

    const query: any = { slug: generatedSlug };
    if (excludeId) {
      query._id = { $ne: excludeId };
    }
    const count = await Stories.countDocuments(query);
    if (count > 0) {
      generatedSlug = `${generatedSlug}-${Date.now().toString(36)}`;
    }
    return generatedSlug;
  }
}

export default new StoriesDao();
