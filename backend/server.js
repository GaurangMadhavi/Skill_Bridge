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
User Skills: ${user_skills}
Required Skills: ${role_skills}
Missing Skills: ${missing_skills}

Generate:
1. 8-week roadmap
2. 6-week roadmap
3. 4-week roadmap

Each must include:
- Weekly breakdown
- Topics
- Realistic plan

Return JSON only.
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

    res.json({
      missing_skills,
      roadmap: data.response
    });

  } catch (err) {
    console.error(err);
    res.status(500).send("Error");
  }
});

app.listen(5000, () => console.log("Server running on port 5000"));