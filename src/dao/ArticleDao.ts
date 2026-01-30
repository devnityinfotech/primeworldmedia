import { Status } from "../../lib/enums";
import { Article } from "../../lib/models/ArticleModel";
import { TypesObjectId } from "../../lib/schemas";

class ArticleDao {
  async createArticle(data: object) {
    return Article.create(data);
  }

  async getArticle() {
    return Article.find({ status: { $ne: Status.ARCHIVED } }).sort({
      createdAt: -1,
    });
  }

  async getArticleById(id: TypesObjectId | string) {
    return Article.findOne({ _id: id, status: { $ne: Status.ARCHIVED } });
  }

  async getYourArticle(id: TypesObjectId | string) {
    return Article.find({ uploadedBy: id, status: { $ne: Status.ARCHIVED } }).sort(
      { createdAt: -1 },
    );
  }

  async updateArticle(id: TypesObjectId | string, data: object) {
    return Article.findOneAndUpdate({ _id: id }, { $set: data }, { new: true });
  }
}

export default new ArticleDao();
