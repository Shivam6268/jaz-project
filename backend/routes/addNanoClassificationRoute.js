import express from "express";
import upload from "../middleware/upload.js";
import nanoClassifier from "../controller/addNanoClassification.js";

const router = express.Router();

router.post("/nano-classifiers", upload.single("sheet"), nanoClassifier.createNanoClassifier);


export default router;