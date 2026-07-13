import { Schema, model, models, type Model, type InferSchemaType } from "mongoose";

const ContactSchema = new Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 100 },
    email: { type: String, required: true, trim: true, lowercase: true, maxlength: 200, index: true },
    phone: { type: String, trim: true, maxlength: 40, default: "" },
    subject: { type: String, trim: true, maxlength: 150, default: "" },
    message: { type: String, required: true, trim: true, maxlength: 5000 },
    meta: {
      ip: { type: String, default: "", maxlength: 45 },
      userAgent: { type: String, default: "", maxlength: 500 },
    },
  },
  { timestamps: true } // adds createdAt / updatedAt
);

export type ContactDoc = InferSchemaType<typeof ContactSchema>;

// `models.Contact ||` prevents "OverwriteModelError" during Next.js hot reload.
const Contact: Model<ContactDoc> =
  (models.Contact as Model<ContactDoc>) || model<ContactDoc>("Contact", ContactSchema);

export default Contact;
