from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, EmailStr
import sqlite3

app = FastAPI()
app.add_middleware(CORSMiddleware, allow_origins=["*"], allow_methods=["*"], allow_headers=["*"])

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
        raise HTTPException(status_code=400, detail="User already exists.")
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

@app.post("/api/save-user-role")
async def save_user_role(data: dict):
    conn = sqlite3.connect('skillbridge.db')
    cursor = conn.cursor()
    # This updates the category which the admin panel uses for grouping
    cursor.execute("UPDATE users SET category = ? WHERE username = ?", (data['role'], data['email']))
    conn.commit()
    conn.close()
    return {"status": "success"}

@app.get("/api/admin/users")
def get_admin_data():
    conn = sqlite3.connect('skillbridge.db')
    cursor = conn.cursor()
    cursor.execute("SELECT username, score, category FROM users WHERE role='user'")
    rows = cursor.fetchall()
    conn.close()
    
    sections = {}
    for r in rows:
        cat = r[2] # This is the detected role (category)
        if cat not in sections: sections[cat] = []
        sections[cat].append({
            "username": r[0], 
            "score": r[1],
            "status": "Advanced" if r[1] > 75 else "Intermediate" if r[1] > 30 else "Beginner"
        })
    return sections