import express from "express";
import { parsePDF } from "../services/pdfService.js";
import { extractData, filterSkills } from "../services/llmservices.js";

import fs from "fs";

console.log("📂 Loading skill data files...");
let skillsData, rolesData;
 
try {
  skillsData = JSON.parse(
    fs.readFileSync(new URL("../data/skills.json", import.meta.url))
  );
  console.log("✓ Loaded skills.json:", skillsData.skills?.length || 0, "skills");
} catch (err) {
  console.error("❌ Failed to load skills.json:", err.message);
  skillsData = { skills: [] };
}

try {
  rolesData = JSON.parse(
    fs.readFileSync(new URL("../data/roles.json", import.meta.url))
  );
  console.log("✓ Loaded roles.json:", Object.keys(rolesData).length, "roles");
} catch (err) {
  console.error("❌ Failed to load roles.json:", err.message);
  rolesData = {};
}

const router = express.Router();

router.post("/", async (req, res) => {
  try {
    console.log("\n📨 Received analyze request");
    console.log("   Body keys:", Object.keys(req.body));
    
    const { resumePath, resumeText: directResumeText, jdText } = req.body;
    console.log("   resumePath:", !!resumePath, "resumeText:", !!directResumeText, "jdText:", !!jdText);
    
    // Log the actual content for debugging
    if (directResumeText) {
      console.log("   📄 Resume preview (first 150 chars):", directResumeText.substring(0, 150));
    }
    if (jdText) {
      console.log("   📋 JD preview (first 150 chars):", jdText.substring(0, 150));
    }

    // Handle both file path and direct text input
    let resumeText = directResumeText;
    if (!resumeText && resumePath) {
      console.log("   Parsing PDF from:", resumePath);
      resumeText = await parsePDF(resumePath);
    }

    if (!resumeText || !jdText) {
      console.warn("   ⚠️  Missing data - resumeText:", !!resumeText, "jdText:", !!jdText);
      return res.status(400).json({ error: "resumeText and jdText are required" });
    }

    console.log("🔄 Calling extractData...");
    let result = await extractData(
      resumeText,
      jdText,
      skillsData.skills || [],
      rolesData
    );
    
    console.log("✅ extractData returned:", {
      resume_skills_count: result?.skills_resume?.length || 0,
      jd_skills_count: result?.skills_jd?.length || 0,
      role: result?.target_role
    });

    // enforce dataset - filter skills against allowed skills
    result.skills_resume = filterSkills(
      result.skills_resume,
      skillsData.skills || []
    );
    result.skills_jd = filterSkills(
      result.skills_jd,
      skillsData.skills || []
    );

    console.log("📤 Sending response with", result.skills_resume.length, "resume skills and", result.skills_jd.length, "jd skills");
    res.json({
      skills_resume: result.skills_resume,
      skills_jd: result.skills_jd,
      raw_resume: resumeText,
      raw_jd: jdText,
      target_role: result.target_role
    });

  } catch (err) {
    console.error("\n❌ ERROR in /analyze:", err.message);
    console.error("   Stack:", err.stack);
    res.status(500).json({ error: err.message });
  }
});

export default router;