const dns = require("node:dns");
const mongoose = require("mongoose");

const connectDB = async () => {
  try {
    if (!process.env.MONGO_URL) {
      throw new Error("MONGO_URL is not defined in environment variables");
    }

    // Node's c-ares resolver on Windows can fall back to 127.0.0.1, causing querySrv ECONNREFUSED.
    if (dns.getServers().every((ip) => ip === "127.0.0.1" || ip === "::1")) {
      dns.setServers(["8.8.8.8", "1.1.1.1"]);
    }

    await mongoose.connect(process.env.MONGO_URL);
    console.log("DB connected successfully");
  } catch (error) {
    console.error("DB connection failed:", error.message);
    process.exit(1);
  }
};

module.exports = connectDB;
