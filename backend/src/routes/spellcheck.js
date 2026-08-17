import express from "express";
import * as spellcheckController from "../controllers/spellcheckController.js";

const router = express.Router();

router.post("/", spellcheckController.check);

export default router;
