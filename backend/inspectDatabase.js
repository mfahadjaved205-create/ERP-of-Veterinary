require("dotenv").config();

const dns = require("dns");
dns.setServers(["8.8.8.8", "8.8.4.4"]);

const mongoose = require("mongoose");

async function inspectDatabase() {
  try {
    await mongoose.connect(process.env.MONGODB_URI);

    console.log("Database Name:", mongoose.connection.name);

    const collections = await mongoose.connection.db.listCollections().toArray();

    console.log("\nCollections:");

    for (const collection of collections) {
      const count = await mongoose.connection.db
        .collection(collection.name)
        .countDocuments();

      console.log(collection.name + ":", count, "documents");
    }

  } catch (error) {
    console.error("Database Error:", error.message);
  } finally {
    await mongoose.disconnect();
  }
}

inspectDatabase();
