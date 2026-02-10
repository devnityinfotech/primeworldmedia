import { Status } from "../../lib/enums";
import { Account } from "../../lib/models";
import { HeroSlide } from "../../lib/models/HeroSlideModel";
import { TypesObjectId } from "../../lib/schemas";

class generalDao {
  async subscribe(email: string) {
    return Account.create({ email });
  }
  async findExisting(email: string) {
    return Account.findOne({ email: email });
  }
  async createHomePageBanner(data: object) {
    return HeroSlide.create(data);
  }
  async getHomePageBanner() {
    return HeroSlide.find({ status: { $ne: Status.ARCHIVED } }).sort({
      createdAt: -1,
    });
  }

  async getHomePageBannerById(id: TypesObjectId | string) {
    return HeroSlide.findOne({ _id: id });
  }

  async deleteHomepageBanner(id: TypesObjectId | string) {
    return HeroSlide.findOneAndDelete({ _id: id });
  }
}
export default new generalDao();
