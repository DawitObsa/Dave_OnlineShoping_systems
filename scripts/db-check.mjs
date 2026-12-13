import mongoose from "mongoose";

const uri = process.env.MONGODB_URI;
if (!uri) { console.error("DB-02: MONGODB_URI is not configured"); process.exitCode = 2; process.exit(); }
if (!uri.startsWith("mongodb://") && !uri.startsWith("mongodb+srv://")) { console.error("DB-02: MONGODB_URI has an invalid MongoDB scheme"); process.exitCode = 2; process.exit(); }
try {
  await mongoose.connect(uri, { serverSelectionTimeoutMS: 5000 });
  const collections = await mongoose.connection.db.listCollections().toArray();
  console.log(`DB-01: connected; ${collections.length} collections available`);
  await mongoose.disconnect();
} catch (error) {
  console.error("DB-01: connection failed safely", error instanceof Error ? error.message : "unknown error");
  process.exitCode = 1;
}
