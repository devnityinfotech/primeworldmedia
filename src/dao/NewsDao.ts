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
    return News.find(this.activeNewsFilter)
      .sort({ createdAt: -1 })
      .select('title image category date updatedAt slug metaTitle')
      .lean();
  }

  async getNewsById(id: TypesObjectId | string) {
    const isId = /^[a-f\d]{24}$/i.test(String(id));
    const query: any = isId ? { _id: id } : { slug: String(id) };
    return News.findOne({
      ...query,
      ...this.activeNewsFilter,
    })
      .select('uploadedBy title description content image category date author status views likes comments authorAvatar slug metaTitle metaDescription metaKeywords canonicalUrl noIndex')
      .lean();
  }

  async getYourNews(id: TypesObjectId | string) {
    return News.find({
      uploadedBy: id,
      ...this.activeNewsFilter,
    })
      .select("title image category date updatedAt slug metaTitle")
      .sort({ createdAt: -1 })
      .lean();
  }

  async getPublicNewsSummaries() {
    return News.find(this.activeNewsFilter)
      .select(this.publicListProjection)
      .select('title image category date slug metaTitle')
      .sort({ createdAt: -1 })
      .lean();
  }

  async getNewsByIdAndIncrementViews(id: TypesObjectId | string) {
    const isId = /^[a-f\d]{24}$/i.test(String(id));
    const query: any = isId ? { _id: id } : { slug: String(id) };
    return News.findOne(
      {
        ...query,
        ...this.activeNewsFilter,
      },
    
      { new: true, timestamps: false },
    )
      .select('uploadedBy title description content image category date author status views likes comments authorAvatar slug metaTitle metaDescription metaKeywords canonicalUrl noIndex')
      .lean();
  }

  async updateNews(id: TypesObjectId | string, data: object) {
    const isId = /^[a-f\d]{24}$/i.test(String(id));
    const query: any = isId ? { _id: id } : { slug: String(id) };
    return News.findOneAndUpdate(query, { $set: data }, { new: true }).lean();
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
    const count = await News.countDocuments(query);
    if (count > 0) {
      generatedSlug = `${generatedSlug}-${Date.now().toString(36)}`;
    }
    return generatedSlug;
  }
}

export default new newsDao();
