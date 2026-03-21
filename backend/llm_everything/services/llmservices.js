import OpenAI from "openai";
import dotenv from "dotenv";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({
  path: path.resolve(__dirname, "../../../.env")
});
 
// Mock data for testing without API calls
const MOCK_EXTRACTION = {
  "skills_resume": [
    { "name": "Python", "level": "Intermediate" },
    { "name": "SQL", "level": "Advanced" },
    { "name": "React", "level": "Beginner" },
    { "name": "Docker", "level": "Beginner" },
    { "name": "Git", "level": "Intermediate" },
    { "name": "JavaScript", "level": "Intermediate" },
    { "name": "AWS", "level": "Beginner" }
  ],
  "skills_jd": [
    { "name": "Python", "level": "Advanced" },
    { "name": "SQL", "level": "Advanced" },
    { "name": "Docker", "level": "Intermediate" },
    { "name": "Kubernetes", "level": "Intermediate" },
    { "name": "AWS", "level": "Intermediate" },
    { "name": "Data Engineering", "level": "Advanced" }
  ],
  "target_role": "Senior Data Engineer"
};

// Set to true to use mock data instead of OpenAI API
const USE_MOCK = process.env.MOCK_LLM === "true";

console.log("🔧 LLM Service Configuration:");
console.log("   MOCK_LLM env var:", process.env.MOCK_LLM);
console.log("   USE_MOCK (parsed):", USE_MOCK);

// Only initialize OpenAI client if NOT in mock mode
let client = null;
if (!USE_MOCK && process.env.OPENAI_API_KEY) {
  console.log("   Initializing OpenAI client...");
  client = new OpenAI({
    apiKey: process.env.OPENAI_API_KEY,
  });
} else if (USE_MOCK) {
  console.log("   Mock mode ENABLED - OpenAI client will NOT be initialized");
} else {
  console.log("   No OpenAI key provided");
}

export async function extractData(resumeText, jdText, skills, roles) {
  console.log("\n🎯 [extractData] Processing resume and JD...");
  console.log("   Available skills to match:", skills.length);
  console.log("   USE_MOCK:", USE_MOCK);
  
  // Smart mock mode: analyze the actual resume/JD instead of returning hardcoded data
  if (USE_MOCK) {
    console.log("🎭 [LLM] SMART MOCK MODE - analyzing resume text");
    
    // Helper to extract skills from text
    function extractSkillsFromText(text, availableSkills) {
      const textLower = text.toLowerCase();
      const found = [];
      
      availableSkills.forEach(skill => {
        const skillLower = skill.toLowerCase();
        if (textLower.includes(skillLower)) {
          // Estimate level based on context
          const skillPattern = new RegExp(`(${skillLower}|${skillLower}[\\.]?\\s+([e]xperience|[p]roficiency|[s]kills|[e]xpertise))`, 'gi');
          const matches = text.match(skillPattern) || [];
          
          let level = "Beginner";
          // Simple heuristic: more mentions or nearby keywords suggest higher level
          if (textLower.includes(`senior ${skillLower}`) || 
              textLower.includes(`expert ${skillLower}`) ||
              textLower.includes(`advanced ${skillLower}`) ||
              matches.length > 2) {
            level = "Advanced";
          } else if (textLower.includes(`experienced ${skillLower}`) ||
                     textLower.includes(`intermediate ${skillLower}`) ||
                     textLower.includes(`proficient ${skillLower}`) ||
                     matches.length > 1) {
            level = "Intermediate";
          }
          
          found.push({ name: skill, level });
        }
      });
      
      return found;
    }
    
    // Extract skills from resume and JD
    const resumeSkills = extractSkillsFromText(resumeText, skills);
    const jdSkills = extractSkillsFromText(jdText, skills);
    
    console.log(`   📄 Found ${resumeSkills.length} resume skills`);
    console.log(`   📋 Found ${jdSkills.length} JD skills`);
    
    // Fallback to mock data if nothing found
    if (resumeSkills.length === 0 && jdSkills.length === 0) {
      console.log("   ⚠️  No skills matched - using fallback mock data");
      return { ...MOCK_EXTRACTION };
    }
    
    return {
      skills_resume: resumeSkills.length > 0 ? resumeSkills : MOCK_EXTRACTION.skills_resume,
      skills_jd: jdSkills.length > 0 ? jdSkills : MOCK_EXTRACTION.skills_jd,
      target_role: "Target Role"
    };
  }

  if (!client) {
    console.log("⚠️  No OpenAI client available, falling back to smart mock analysis");
    
    // Even without OpenAI, try to extract from text
    function extractSkillsFromText(text, availableSkills) {
      const textLower = text.toLowerCase();
      const found = [];
      
      availableSkills.forEach(skill => {
        const skillLower = skill.toLowerCase();
        if (textLower.includes(skillLower)) {
          let level = "Beginner";
          if (textLower.includes(`senior ${skillLower}`) || 
              textLower.includes(`expert ${skillLower}`) ||
              textLower.includes(`advanced ${skillLower}`)) {
            level = "Advanced";
          } else if (textLower.includes(`experienced ${skillLower}`) ||
                     textLower.includes(`intermediate ${skillLower}`) ||
                     textLower.includes(`proficient ${skillLower}`)) {
            level = "Intermediate";
          }
          
          found.push({ name: skill, level });
        }
      });
      
      return found;
    }
    
    const resumeSkills = extractSkillsFromText(resumeText, skills);
    const jdSkills = extractSkillsFromText(jdText, skills);
    
    return {
      skills_resume: resumeSkills.length > 0 ? resumeSkills : MOCK_EXTRACTION.skills_resume,
      skills_jd: jdSkills.length > 0 ? jdSkills : MOCK_EXTRACTION.skills_jd,
      target_role: "Target Role"
    };
  }

  const prompt = `
You are an AI system that extracts structured JSON.

Allowed Skills:
${skills.join(", ")}

Allowed Roles:
${Object.keys(roles).join(", ")}

Resume:
${resumeText}

Job Description:
${jdText}

Rules:
- Only use allowed skills
- Only use allowed roles
- Output STRICT JSON
- No explanation
- For skills, determine level from resume content: 'Beginner', 'Intermediate', or 'Advanced'

Output:
{
  "skills_resume": [{"name": "Skill Name", "level": "Beginner|Intermediate|Advanced"}],
  "skills_jd": [{"name": "Skill Name", "level": "Beginner|Intermediate|Advanced"}],
  "target_role": ""
}
`;

  try {
    console.log("📤 [LLM] Calling OpenAI API...");
    const response = await client.chat.completions.create({
      model: "gpt-4.1",
      messages: [{ role: "user", content: prompt }],
      temperature: 0
    });

    const result = JSON.parse(response.choices[0].message.content);
    console.log("✅ [LLM] OpenAI API Response received");
    return result;
  } catch (error) {
    console.error("\n❌ [LLM] API CALL FAILED:");
    console.error("   Error Type:", error.constructor.name);
    console.error("   Message:", error.message);
    
    // Fallback to smart extraction even if OpenAI fails
    console.log("⚠️  [LLM] Falling back to text analysis");
    
    function extractSkillsFromText(text, availableSkills) {
      const textLower = text.toLowerCase();
      const found = [];
      
      availableSkills.forEach(skill => {
        const skillLower = skill.toLowerCase();
        if (textLower.includes(skillLower)) {
          let level = "Beginner";
          if (textLower.includes(`senior ${skillLower}`) || 
              textLower.includes(`expert ${skillLower}`) ||
              textLower.includes(`advanced ${skillLower}`)) {
            level = "Advanced";
          } else if (textLower.includes(`experienced ${skillLower}`) ||
                     textLower.includes(`intermediate ${skillLower}`) ||
                     textLower.includes(`proficient ${skillLower}`)) {
            level = "Intermediate";
          }
          
          found.push({ name: skill, level });
        }
      });
      
      return found;
    }
    
    const resumeSkills = extractSkillsFromText(resumeText, skills);
    const jdSkills = extractSkillsFromText(jdText, skills);
    
    return {
      skills_resume: resumeSkills.length > 0 ? resumeSkills : MOCK_EXTRACTION.skills_resume,
      skills_jd: jdSkills.length > 0 ? jdSkills : MOCK_EXTRACTION.skills_jd,
      target_role: "Target Role"
    };
  }
}

export function filterSkills(skillsWithLevels, allowedSkills) {
  if (!Array.isArray(skillsWithLevels)) return [];

  return skillsWithLevels.filter(skillObj =>
    skillObj && skillObj.name && allowedSkills.includes(skillObj.name)
  );
}