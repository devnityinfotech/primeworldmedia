import { BoardMember } from "../../lib/models/BoardMembersModel";
import { TypesObjectId } from "../../lib/schemas";

class BoardMemberDao {
  private slugify(value: string) {
    return value
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "");
  }

  async generateUniqueSlug(name: string, excludeId?: TypesObjectId | string) {
    const baseSlug = this.slugify(name) || "board-member";
    let slug = baseSlug;
    let suffix = 1;

    while (
      await BoardMember.exists({
        slug,
        ...(excludeId ? { _id: { $ne: excludeId } } : {}),
      })
    ) {
      slug = `${baseSlug}-${suffix}`;
      suffix += 1;
    }

    return slug;
  }

  private isLegacyNullIdIndexError(error: any) {
    return (
      error?.code === 11000 &&
      error?.keyPattern?.id === 1 &&
      error?.keyValue?.id === null
    );
  }

  private async dropLegacyIdIndexIfPresent() {
    const indexes = await BoardMember.collection.indexes();
    const hasLegacyIdIndex = indexes.some((index) => index.name === "id_1");

    if (hasLegacyIdIndex) {
      await BoardMember.collection.dropIndex("id_1");
    }
  }

  async createBoardMember(data: object) {
    try {
      return await BoardMember.create(data);
    } catch (error) {
      if (this.isLegacyNullIdIndexError(error)) {
        await this.dropLegacyIdIndexIfPresent();
        return BoardMember.create(data);
      }

      throw error;
    }
  }

  async getAllBoardMembers() {
    return BoardMember.find().sort({ createdAt: -1 });
  }

  async getBoardMemberById(id: TypesObjectId | string) {
    return BoardMember.findOne({ _id: id });
  }

  async getBoardMemberBySlug(slug: string) {
    return BoardMember.findOne({ slug });
  }

  async updateBoardMember(id: TypesObjectId | string, data: object) {
    return BoardMember.findOneAndUpdate(
      { _id: id },
      { $set: data },
      { returnDocument: 'after' },
    );
  }

  async deleteBoardMember(id: TypesObjectId | string) {
    return BoardMember.findOneAndDelete({ _id: id });
  }
}

export default new BoardMemberDao();
