from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, EmailStr
import sqlite3

app = FastAPI()
app.add_middleware(CORSMiddleware, allow_origins=["*"], allow_methods=["*"], allow_headers=["*"])

RESUME_SECTIONS = {
    "Data Science": ["python", "machine learning", "pandas", "data visualization"],
    "Web Designing": ["html", "css", "react", "javascript", "figma"],
    "Java Developer": ["java", "spring boot", "hibernate", "maven"],
    "Health and Fitness": ["nutrition", "gym", "trainer", "yoga"],
    "HR": ["recruitment", "payroll", "onboarding", "management"]
}

def classify_resume(text: str):
    text = text.lower()
    for section, keywords in RESUME_SECTIONS.items():
        if any(kw in text for kw in keywords):
            return section
    return "General"

def init_db():
    conn = sqlite3.connect('skillbridge.db')
    cursor = conn.cursor()
    cursor.execute('''CREATE TABLE IF NOT EXISTS users 
                     (username TEXT PRIMARY KEY, password TEXT, role TEXT, 
                      score INTEGER DEFAULT 0, category TEXT DEFAULT 'General')''')
    conn.commit()
    conn.close()

init_db()

class AuthData(BaseModel):
    username: EmailStr
    password: str
    role: str

class SkillUpdate(BaseModel):
    username: str
    resume_text: str

@app.post("/api/register")
def register(data: AuthData):
    conn = sqlite3.connect('skillbridge.db')
    cursor = conn.cursor()
    try:
        cursor.execute("INSERT INTO users (username, password, role, category) VALUES (?, ?, ?, ?)", 
                       (data.username, data.password, data.role, "General"))
        conn.commit()
        return {"status": "success"}
    except sqlite3.IntegrityError:
        raise HTTPException(status_code=400, detail="User already exists. Please Sign In.")
    finally: conn.close()

@app.post("/api/login")
def login(data: AuthData):
    conn = sqlite3.connect('skillbridge.db')
    cursor = conn.cursor()
    cursor.execute("SELECT role, category FROM users WHERE username=? AND password=?", (data.username, data.password))
    user = cursor.fetchone()
    conn.close()
    if user:
        return {"status": "success", "role": user[0], "category": user[1]}
    raise HTTPException(status_code=401, detail="Invalid credentials")

@app.post("/api/update-skills")
def update_skills(data: SkillUpdate):
    category = classify_resume(data.resume_text)
    conn = sqlite3.connect('skillbridge.db')
    cursor = conn.cursor()
    cursor.execute("UPDATE users SET category=? WHERE username=?", (category, data.username))
    conn.commit()
    conn.close()
    return {"status": "success", "category": category}

@app.get("/api/admin/users")
def get_admin_data():
    conn = sqlite3.connect('skillbridge.db')
    cursor = conn.cursor()
    cursor.execute("SELECT username, score, category FROM users WHERE role='user'")
    rows = cursor.fetchall()
    conn.close()
    
    sections = {}
    for r in rows:
        cat = r[2]
        if cat not in sections: sections[cat] = []
        sections[cat].append({
            "username": r[0], 
            "score": r[1],
            "status": "Advanced" if r[1] > 75 else "Intermediate" if r[1] > 30 else "Beginner"
        })
    return sections