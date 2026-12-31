
require("dotenv").config();

const dns = require("dns");
dns.setServers(["8.8.8.8", "8.8.4.4"]);

const mongoose = require("mongoose");
const User = require("./models/User");

async function checkUsers() {
  try {
    await mongoose.connect(process.env.MONGODB_URI);

    const users = await User.find()
      .select("name email role status clinicId")
      .lean();

    console.log("Existing Users:");

    console.table(users.map(user => ({
      name: user.name,
      email: user.email,
      role: user.role,
      status: user.status,
      clinicId: user.clinicId ?? "Not assigned"
    })));

  } catch (error) {
    console.error("Database Error:", error.message);
  } finally {
    await mongoose.disconnect();
  }
}

checkUsers();
