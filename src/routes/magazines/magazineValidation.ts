import Joi from "joi";

const uploadMagazine = Joi.object({
  title: Joi.string().trim().min(3).max(200),
  description: Joi.string().trim().min(10).max(2000),
  content: Joi.string().trim().min(10),
  category: Joi.string().trim().min(2).max(100),
  date: Joi.string().isoDate(),
  author: Joi.string().trim().min(2).max(100),
  authorAvatar: Joi.string().uri(),
  image: Joi.string(),
  pdf: Joi.string().allow(""),
  pdfUrl: Joi.string(),
  linkedArticles: Joi.array().items(Joi.string()),
}).min(1);

export { uploadMagazine };
