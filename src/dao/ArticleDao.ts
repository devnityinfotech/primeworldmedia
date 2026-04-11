import { Status } from "../../lib/enums";
import { Article } from "../../lib/models/ArticleModel";
import { TypesObjectId } from "../../lib/schemas";
import type { PaginationParams } from "../utils/common";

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
      .lean();
  }

  async getArticleById(id: TypesObjectId | string) {
    return Article.findOne({
      _id: id,
      ...this.activeArticlesFilter,
    }).lean();
  }

  async getYourArticle(id: TypesObjectId | string, { skip, limit }: PaginationParams) {
    const [items, totalItems] = await Promise.all([
      Article.find({ uploadedBy: id, ...this.activeArticlesFilter }).sort({ createdAt: -1 }).skip(skip).limit(limit).lean(),
      Article.countDocuments({ uploadedBy: id, ...this.activeArticlesFilter })
    ]);
    return { items, totalItems };
  }

  async getPublicArticleSummaries({ skip, limit }: PaginationParams) {
    const [items, totalItems] = await Promise.all([
      Article.find(this.activeArticlesFilter)
        .select(this.publicListProjection)
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),
      Article.countDocuments(this.activeArticlesFilter),
    ]);

    return { items, totalItems };
  }

  async getArticleByIdAndIncrementViews(id: TypesObjectId | string) {
    return Article.findOneAndUpdate(
      {
        _id: id,
        ...this.activeArticlesFilter,
      },
      { $inc: { views: 1 } },
      { new: true },
    ).lean();
  }

  async updateArticle(id: TypesObjectId | string, data: object) {
    return Article.findOneAndUpdate({ _id: id }, { $set: data }, { new: true });
  }
}

export default new ArticleDao();
