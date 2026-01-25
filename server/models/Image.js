const mongoose =require ("mongoose");

const imageSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    originalUrl: { type: String, required: true },
    generatedUrl: { type: String },
    prompt: { type: String },
  },
  { timestamps: true }
);

const Image = mongoose.model("Image", imageSchema);
module.exports= Image;
