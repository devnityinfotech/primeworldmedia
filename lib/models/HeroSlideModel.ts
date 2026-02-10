import { model, Schema } from "mongoose";
import { IHeroSlidesDoc, IHeroSlidesModel } from "../schemas";
import { Status } from "../enums";

const heroSlideSchema = new Schema<IHeroSlidesDoc>(
  {
    image: {
      type: String,
    },
    title: {
      type: String,
      trim: true,
    },
    url: {
      type: String,
      required: true,
    },
    position: {
      type: Number,
      required: true,
    },
    destination: {
      type: String,
    },
    label: {
      type: String,
      required: true,
    },
    status: {
      type: String,
      enum: Object.values(Status),
      default: Status.ACTIVE,
      required: true,
    },
  },
  { timestamps: true, toJSON: { getters: true }, toObject: { getters: true } },
);

export const HeroSlide = model<IHeroSlidesDoc, IHeroSlidesModel>(
  "HeroSlides",
  heroSlideSchema,
  "heroslides",
);
