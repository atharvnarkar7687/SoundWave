import mongoose from "mongoose";

export async function connectDB() {
  if (!process.env.MONGO_URI) {
    console.warn("MONGO_URI is not set. API will use bundled demo data.");
    return false;
  }

  try {
    await mongoose.connect(process.env.MONGO_URI, { family: 4 });
    console.log("MongoDB connected");
    return true;
  } catch (error) {
    console.warn(`MongoDB connection failed: ${error.message}`);
    console.warn("Continuing with bundled demo data.");
    return false;
  }
}
