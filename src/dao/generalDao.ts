import { Account } from "../../lib/models";

class generalDao {
  async subscribe(email: string) {
    return Account.create({email});
  }
  async findExisting(email: string) {
    return Account.findOne({ email: email });
  }
}
export default new generalDao();
