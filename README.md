SkillBridge — Full-Stack AI Learning & Onboarding EngineSkillBridge is a professional-grade onboarding platform that uses AI logic to bridge the gap between a candidate's current skills and their target career path. It features a custom Resume Classifier, dynamic Learning Pathways, and an Admin Dashboard for real-time student progress monitoring.
# # #🚀 Key Features (v2.5)
AI Resume Classifier: Automatically maps uploaded resumes/skills to 5+ professional domains (Data Science, Web Dev, Java, etc.)
Dynamic Track Generation: Generates specific learning "Tracks" and "Pathways" based on identified skill gaps
Admin Control Center: A dedicated portal for instructors to view student progress bars, completion scores, and skill levels (Beginner/Intermediate/Advanced).
Persistence Layer: Full integration with SQLite3 and FastAPI for user authentication and progress saving.
Visual Progress Tracking: Real-time progress bars with status-based color coding (Green for Advanced, Orange for In-Progress).
# # #🛠️ Tech Stack
Frontend: React 18, Vite, TailwindCSS, Framer Motion, Axios.
Backend: FastAPI (Python), SQLite3
State Management: LocalStorage (Session Persistence) + Zustand.
🏗️ Getting Started
1. Backend SetupBash
cd backend
# Install dependencies
pip install fastapi uvicorn pydantic
# Run the server
uvicorn main:app --reload
The database (skillbridge.db) will be initialized automatically on the first run.
2. Frontend SetupBash# In the root directory
npm install
npm run dev
Open http://localhost:5173.
### 📡 API Architecture (Integrated)

| Endpoint | Method | Description |
| :--- | :--- | :--- |
| `/api/register` | POST | Secure user registration with role selection (user / admin). |
| `/api/login` | POST | Authenticates user and returns role-based permissions. |
| `/api/update-skills` | POST | Processes resume text and assigns a professional category. |
| `/api/admin/users` | GET | (Admin Only) Fetches all student progress, scores, and status tags. |
# # #📂 Project Structure (Updated)
├── backend/
│   ├── main.py            # FastAPI server, AI Classification Logic, & DB Queries
│   └── skillbridge.db     # SQLite Database (Auto-generated)
├── src/
│   ├── components/
│   │   ├── tracks/        # Track Selection Cards
│   │   ├── pathway/       # Step-by-step Roadmap Timeline
│   │   └── progress/      # Progress bars and score tracking
│   ├── pages/
│   │   ├── Admin.jsx      # Progress Report Center for Admins
│   │   ├── Dashboard.jsx  # Skill/Resume Analysis Input
│   │   ├── Tracks.jsx     # Career Path selection
│   │   └── Pathway.jsx    # The personalized learning journey
│   └── api/
│       └── skillbridge.js # Axios instance & base URL config
└── .env                   # API Base URL & Feature Flags
🔐 Admin AccessTo access the Progress Report center:Register a user with the role "admin".Navigate to the /admin route.View real-time distributions of students across Data Science, Web Design, and more.📝 Roadmap for v3[ ] Integration with LLaMA 3 via Groq for deeper "Gap Analysis" reasoning.[ ] PDF Export for individual Student Progress Reports.[ ] Real-time "Coach Chat" using the pathway_context for specific module help.