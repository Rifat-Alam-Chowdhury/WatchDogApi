const express = require("express");

const authRoutes = require("./routes/authRoutes");
const errorMiddleware = require("./middlewares/errorMiddleware");
const endpointRoutes = require("./routes/endpointRoutes");
const app = express();

app.use(express.json());

app.use("/api/auth", authRoutes);

app.use(errorMiddleware);
app.use("/api/endpoints", endpointRoutes);
module.exports = app;
