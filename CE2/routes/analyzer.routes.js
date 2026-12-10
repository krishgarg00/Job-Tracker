const express = require("express");
const multer = require("multer");
const protect = require("../middleware/auth.middleware");
const {
  getStatus,
  analyzeUploadedResume,
  analyzeSavedResume,
  getAnalysisHistory,
  deleteAnalysisHistory,
} = require("../controllers/analyzer.controller");

const router = express.Router();

const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 4 * 1024 * 1024,
  },
});

const handleUpload = (req, res, next) => {
  upload.single("resume")(req, res, (err) => {
    if (err) {
      const message =
        err.code === "LIMIT_FILE_SIZE"
          ? "PDF must be smaller than 4 MB."
          : err.message || "File upload error.";
      return res.status(400).json({ success: false, message });
    }
    return next();
  });
};

router.use(protect);

router.get("/status", getStatus);
router.post("/analyze-upload", handleUpload, analyzeUploadedResume);
router.post("/analyze-saved", analyzeSavedResume);
router.get("/history", getAnalysisHistory);
router.delete("/history/:id", deleteAnalysisHistory);

module.exports = router;
