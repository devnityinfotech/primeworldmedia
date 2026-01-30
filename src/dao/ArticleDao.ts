import { Status } from "../../lib/enums";
import { Article } from "../../lib/models/ArticleModel"; // Assuming IArticle interface exists
import { IArticle, TypesObjectId } from "../../lib/schemas";

class ArticleDao {
  async createArticle(data: Partial<IArticle>) {
    return Article.create(data);
  }

  async getArticle() {
    return Article.find({ status: { $ne: Status.ARCHIVED } })
      .sort({ createdAt: -1 })
      .select("-content") // Exclude heavy content for the list view
      .lean();
  }

  async getArticleById(id: TypesObjectId | string) {
    // findById is cleaner for ID-based lookups
    return Article.findOne({ _id: id, status: { $ne: Status.ARCHIVED } }).lean();
  }

  async getYourArticle(userId: TypesObjectId | string) {
    return Article.find({ uploadedBy: userId, status: { $ne: Status.ARCHIVED } })
      .sort({ createdAt: -1 })
      .lean();
  }

  async updateArticle(id: TypesObjectId | string, data: Partial<IArticle>) {
    const { _id, ...updateData } = data as any; 
    return Article.findOneAndUpdate(
      { _id: id },
      { $set: updateData },
      { new: true, runValidators: true } 
    ).lean();
  }
}

export default new ArticleDao();