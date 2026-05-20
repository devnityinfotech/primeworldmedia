import { User } from "../../lib/models";
import { TypesObjectId } from "../../lib/schemas";

class AuthDao {
  async createuser(data: object) {
    return User.create(data);
  }

  async findUserBy(email: string) {
    return User.findOne({ emailId: email });
  }

  async lockUser(userId: TypesObjectId, lockDurationInMinutes: number = 5) {
    const lockUntil = new Date(Date.now() + lockDurationInMinutes * 60 * 1000);

    return User.findByIdAndUpdate(
      userId,
      {
        $set: {
          attempt: 0,
          isLocked: true,
          lockUntil,
        },
      },
      { returnDocument: 'after' }
    );
  }
  async updateAttempt(userId: TypesObjectId, updateAttempt: number) {
    return User.findByIdAndUpdate(userId, {
      $set: {
        attempt: updateAttempt,
      },
    });
  }

  async updateUser(userId: TypesObjectId, data: Object) {
    return User.findByIdAndUpdate(
      userId,
      {
        $set: data,
      },
      { returnDocument: 'after' }
    );
  }
  async updateUserByemail(email: string, data: Object) {
    return User.findOneAndUpdate(
      { emailId: email },
      {
        $set: data,
      },
      { returnDocument: 'after' }
    );
  }

  async findUserById(id: TypesObjectId | string) {
    return User.findOne({ _id: id, status: { $ne: "Archived" } });
  }
}

export default new AuthDao();
