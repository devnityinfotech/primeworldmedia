import { Status } from "../../lib/enums";
import { FundingNews } from "../../lib/models";
import { TypesObjectId } from "../../lib/schemas";

class FundingNewsDao {
  private readonly activeFilter = { status: Status.ACTIVE };
  private readonly publicListProjection =
    "-content -uploadedBy -status -updatedAt -__v";

  async createFundingNews(data: object) {
    return FundingNews.create(data);
  }

  async getFundingNews() {
    return FundingNews.find(this.activeFilter)
      .sort({ createdAt: -1 })
      .select("title description image category date author slug metaTitle noIndex createdAt updatedAt")
      .lean();
  }

  async getFundingNewsById(id: TypesObjectId | string) {
    const isId = /^[a-f\d]{24}$/i.test(String(id));
    const query: any = isId ? { _id: id } : { slug: String(id) };
    return FundingNews.findOne({
      ...query,
      ...this.activeFilter,
    })
      .select(
        "uploadedBy title description content image category date author status views likes comments authorAvatar slug metaTitle metaDescription metaKeywords canonicalUrl noIndex createdAt updatedAt",
      )
      .lean();
  }

  async getYourFundingNews(id: TypesObjectId | string) {
    return FundingNews.find({
      uploadedBy: id,
      ...this.activeFilter,
    })
      .select("title image category date updatedAt slug metaTitle")
      .sort({ createdAt: -1 })
      .lean();
  }

  async getPublicFundingNewsSummaries() {
    return FundingNews.find(this.activeFilter)
      .select(this.publicListProjection)
      .select("title image category date slug metaTitle")
      .sort({ createdAt: -1 })
      .lean();
  }

  async getFundingNewsByIdAndIncrementViews(id: TypesObjectId | string) {
    const isId = /^[a-f\d]{24}$/i.test(String(id));
    const query: any = isId ? { _id: id } : { slug: String(id) };
    return FundingNews.findOneAndUpdate(
      {
        ...query,
        ...this.activeFilter,
      },
      { $inc: { views: 1 } },
      { returnDocument: "after", timestamps: false },
    ).lean();
  }

  async updateFundingNews(id: TypesObjectId | string, data: object) {
    const isId = /^[a-f\d]{24}$/i.test(String(id));
    const query: any = isId ? { _id: id } : { slug: String(id) };
    return FundingNews.findOneAndUpdate(
      query,
      { $set: data },
      { returnDocument: "after" },
    ).lean();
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
    const count = await FundingNews.countDocuments(query);
    if (count > 0) {
      generatedSlug = `${generatedSlug}-${Date.now().toString(36)}`;
    }
    return generatedSlug;
  }
}

export default new FundingNewsDao();
