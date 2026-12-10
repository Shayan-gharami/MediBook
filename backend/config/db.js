const mongoose = require("mongoose");
const dns = require("node:dns");

// Use Google DNS servers
dns.setServers(["8.8.8.8", "8.8.4.4"]);

const connectDB = async () => {
  try {
    const conn = await mongoose.connect(
      process.env.MONGO_URI,
      {
        dbName: "medibook",
        serverSelectionTimeoutMS: 30000
      }
    );

    console.log("MongoDB Connected Successfully");
    console.log(`Database: ${conn.connection.name}`);

  } catch (error) {
    console.error("MongoDB Connection Failed:");
    console.error(error.message);
    process.exit(1);
  }
};

module.exports = connectDB;