import { Account } from "../../lib/models";
import { HeroSlide } from "../../lib/models/HeroSlideModel";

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
}
export default new generalDao();
