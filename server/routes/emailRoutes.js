const express = require("express");
const { generateEmailController } = require("../controllers/emailController");

const router = express.Router();

router.post("/generate-email", generateEmailController);

module.exports = router;
