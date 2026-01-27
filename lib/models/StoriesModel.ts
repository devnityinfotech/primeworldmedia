import { model, Schema } from "mongoose";
import { IStoriesDoc, IStoriesModel } from "../schemas";
import { Status } from "../enums";

const StoriesSchema = new Schema<IStoriesDoc>({
     uploadedBy: {
          type: "ObjectId",
          required: true,
          ref: "User",
        },
        title: {
          type: String,
          trim: true,
          required: true,
        },
    
        description: {
          type: String,
          trim: true,
          required: true,
        },
    
        content: {
          type: String,
          trim: true,
        },
    
        image: {
          type: String,
        },
    
        category: {
          type: String,
          required: true,
          index: true,
        },
    
        date: {
          type: String,
          required: true,
        },
    
        author: {
          type: String,
          required: true,
        },
        status: {
          type: String,
          enum: Object.values(Status),
          default: Status.ACTIVE,
          required: true,
        },
        views: {
          type: Number,
          default: 0,
        },
    
        likes: {
          type: Number,
          default: 0,
        },
    
        comments: {
          type: Number,
          trim: true,
          default: 0,
        },
    
        authorAvatar: {
          type: String,
        },
      },
      {
        timestamps: true,
        toJSON: { getters: true },
        toObject: { getters: true },
      }
)

export const Stories = model<IStoriesDoc,IStoriesModel>("Stories",StoriesSchema, "stories")