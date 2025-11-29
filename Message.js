const mongoose = require("mongoose");

const MessageSchema = new mongoose.Schema({
  username: String,
  message: String,
  date: { type: Date, default: Date.now },
});

module.exports = mongoose.model("Message", MessageSchema);
