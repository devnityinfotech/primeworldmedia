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
      .select('title image category date')
      .lean();
  }

  async getArticleById(id: TypesObjectId | string) {
    return Article.findOne({
      _id: id,
      ...this.activeArticlesFilter,
    }).lean();
  }

  async getYourArticle(id: TypesObjectId | string) {
    return Article.find({
      uploadedBy: id,
      ...this.activeArticlesFilter,
    })
      .sort({ createdAt: -1 })
      .select('title image category date')
      .lean();
  }

  async getPublicArticleSummaries() {
    return Article.find(this.activeArticlesFilter)
      .select(this.publicListProjection)
      .sort({ createdAt: -1 })
      .lean();
  }

  async getArticleByIdAndIncrementViews(id: TypesObjectId | string) {
    return Article.findOneAndUpdate(
      {
        _id: id,
        ...this.activeArticlesFilter,
      },
      { $inc: { views: 1 } },
      { new: true, timestamps: false },
    ).lean();
  }

  async updateArticle(id: TypesObjectId | string, data: object) {
    return Article.findOneAndUpdate({ _id: id }, { $set: data }, { new: true });
  }
}

export default new ArticleDao();
