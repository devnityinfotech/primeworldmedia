import { Status } from "../../lib/enums";
import { Article } from "../../lib/models/ArticleModel";
import { TypesObjectId } from "../../lib/schemas";

class ArticleDao {
  private readonly activeArticlesFilter = { status: Status.ACTIVE };
  private readonly publicListProjection =
    "-content -uploadedBy -status -updatedAt -__v";

  async createArticle(data: object) {
    return Article.create(data);
  }

  async getArticle() {
    return Article.find(this.activeArticlesFilter)
      .sort({ createdAt: -1 })
      .select("title image category date slug metaTitle noIndex createdAt updatedAt")
      .lean();
  }

  async getArticleById(id: TypesObjectId | string) {
    const isId = /^[a-f\d]{24}$/i.test(String(id));
    const query: any = isId ? { _id: id } : { slug: String(id) };
    return Article.findOne({
      ...query,
      ...this.activeArticlesFilter,
    })
      .select(
        "uploadedBy title description content image category date author status views likes comments authorAvatar slug metaTitle metaDescription metaKeywords canonicalUrl noIndex createdAt updatedAt",
      )
      .lean();
  }

  async getYourArticle(id: TypesObjectId | string) {
    return Article.find({
      uploadedBy: id,
      ...this.activeArticlesFilter,
    })
      .sort({ createdAt: -1 })
      .select("title image category date slug metaTitle")
      .lean();
  }

  async getPublicArticleSummaries() {
    return Article.find(this.activeArticlesFilter)
      .select(this.publicListProjection)
      .select("title image category date slug metaTitle")
      .sort({ createdAt: -1 })
      .lean();
  }

  async getArticleByIdAndIncrementViews(id: TypesObjectId | string) {
    const isId = /^[a-f\d]{24}$/i.test(String(id));
    const query: any = isId ? { _id: id } : { slug: String(id) };
    return Article.findOneAndUpdate(
      {
        ...query,
        ...this.activeArticlesFilter,
      },
      { $inc: { views: 1 } },
      { returnDocument: 'after', timestamps: false },
    )
      .select(
        "uploadedBy title description content image category date author status views likes comments authorAvatar slug metaTitle metaDescription metaKeywords canonicalUrl noIndex createdAt updatedAt",
      )
      .lean();
  }

  async updateArticle(id: TypesObjectId | string, data: object) {
    const isId = /^[a-f\d]{24}$/i.test(String(id));
    const query: any = isId ? { _id: id } : { slug: String(id) };
    return Article.findOneAndUpdate(
      query,
      { $set: data },
      { returnDocument: 'after' },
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
    const count = await Article.countDocuments(query);
    if (count > 0) {
      generatedSlug = `${generatedSlug}-${Date.now().toString(36)}`;
    }
    return generatedSlug;
  }
}

export default new ArticleDao();
