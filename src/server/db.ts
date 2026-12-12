import mongoose from "mongoose";

declare global {
  var mongooseCache: { conn: typeof mongoose | null; promise: Promise<typeof mongoose> | null } | undefined;
}

const cached = global.mongooseCache ?? { conn: null, promise: null };
global.mongooseCache = cached;

export async function connectDatabase() {
  const uri = process.env.MONGODB_URI?.trim();
  if (!uri) throw new Error("Database is not configured");
  if (cached.conn) return cached.conn;
  if (!cached.promise) {
    try { new URL(uri); } catch { throw new Error("Database configuration is invalid"); }
    cached.promise = mongoose.connect(uri, { bufferCommands: false, serverSelectionTimeoutMS: 5000 }).catch((error) => { cached.promise = null; throw error; });
  }
  try { cached.conn = await cached.promise; } catch (error) { cached.promise = null; throw error; }
  return cached.conn;
}
