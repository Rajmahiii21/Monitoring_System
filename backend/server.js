const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const reportRoute = require("./routes/report");
require("dotenv").config();

console.log("ENV:", process.env.MONGO_URL);
const app = express();

app.use(cors());
app.use(express.json());

// ROUTES
app.use("/api/ip", require("./routes/ipRoutes"));

app.use("/api/report", reportRoute);

mongoose.connect(process.env.MONGO_URL)
.then(() => console.log("MongoDB Connected"))
.catch(err => console.log(err));

app.listen(5000, () => console.log("Server running on port 5000"));