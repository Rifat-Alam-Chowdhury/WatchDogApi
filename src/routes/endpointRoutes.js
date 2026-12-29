const express = require("express");
const router = express.Router();

const authMiddleware = require("../middlewares/authMiddleware");
const endpointController = require("../controllers/endpointController");

router.use(authMiddleware);

router.post("/", endpointController.createEndpoint);
router.get("/", endpointController.getUserEndpoints);
module.exports = router;
