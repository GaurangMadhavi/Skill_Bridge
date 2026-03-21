import express from "express";
import cors from "cors";
import bodyParser from "body-parser";
import fetch from "node-fetch";

const app = express();
app.use(cors());
app.use(bodyParser.json());

// SKILL GAP FUNCTION
function getMissingSkills(user, role) {
  return role.filter(skill => !user.includes(skill));
}

app.post("/generate-roadmap", async (req, res) => {
  const { user_skills, role_skills } = req.body;

  const missing_skills = getMissingSkills(user_skills, role_skills);

  const prompt = `
You are an AI career roadmap generator.

Given:
User Skills: ${user_skills}
Target Role Skills: ${role_skills}
Missing Skills: ${missing_skills}

Generate EXACTLY this JSON format (no extra text):

{
  "roadmaps": {
    "8_weeks": [
      {"week": 1, "topic": "...", "description": "..."}
    ],
    "6_weeks": [
      {"week": 1, "topic": "...", "description": "..."}
    ],
    "4_weeks": [
      {"week": 1, "topic": "...", "description": "..."}
    ]
  }
}

Rules:
- Only JSON output
- No explanation
- No markdown
- No text outside JSON
`;

  try {
    const response = await fetch("http://localhost:11434/api/generate", {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        model: "llama3",
        prompt: prompt,
        stream: false
      })
    });

    const data = await response.json();

    // 🔥 CLEAN LLM OUTPUT
    const raw = data.response;

    // Remove markdown blocks like ```json ```
    let cleaned = raw.replace(/```json|```/g, "");

    // Extract only JSON part
    const jsonStart = cleaned.indexOf("{");
    const jsonEnd = cleaned.lastIndexOf("}") + 1;

    let jsonString = cleaned.slice(jsonStart, jsonEnd);

    let roadmapData;

    try {
      roadmapData = JSON.parse(jsonString);
    } catch (err) {
      console.error("JSON Parse Error:", err);
      roadmapData = { error: "Invalid JSON from LLM", raw };
    }

    res.json({
      missing_skills,
      ...roadmapData
    });

  } catch (err) {
    console.error(err);
    res.status(500).send("Error");
  }
});

app.listen(5000, () => console.log("Server running on port 5000"));