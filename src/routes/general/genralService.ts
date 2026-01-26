import { Request, Response } from "express";
import generalDao from "../../dao/generalDao";
class GeneralService {
  async subscribe(req: Request, res: Response) {
    try {
      const { email } = req.body;

      if (!email)
        return res.status(401).json({ success: false, message: "Empty" });
      console.log("2");

      const availiability = await generalDao.findExisting(email);

      if (availiability)
        return res
          .status(409)
          .json({ success: false, message: "Already Subscribe" });

      const subscribed = await generalDao.subscribe(email);

      if (subscribed)
        return res
          .status(200)
          .json({ success: true, message: "Subescribed Successfully" });
    } catch (error) {
      return res
        .status(500)
        .json({ success: false, message: "Internal Server Error" });
    }
  }
}

export default new GeneralService();
