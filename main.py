# main.py
"""
Intern Management System - FastAPI Backend
This script sets up REST API endpoints and serves the static frontend assets.
"""

from fastapi import FastAPI, HTTPException, Query, status
from fastapi.staticfiles import StaticFiles
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field
from typing import List, Optional
import os

import intern_manager as im

app = FastAPI(
    title="Algonex Intern Management API",
    description="Backend API for managing intern profiles and readiness reports.",
    version="1.0.0"
)

# Enable CORS (Cross-Origin Resource Sharing)
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# Pydantic Schemas for validation
class StudentCreate(BaseModel):
    name: str = Field(..., min_length=1, description="Student name")
    cgpa: float = Field(..., ge=0.0, le=10.0, description="Cumulative Grade Point Average (0-10)")
    role: str = Field(..., min_length=1, description="Target job role")
    projects: List[str] = Field(default=[], description="List of projects")
    skills: List[str] = Field(..., min_length=1, description="List of student skills")


class StudentReport(BaseModel):
    id: int
    name: str
    cgpa: float
    role: str
    projects: List[str]
    skills: List[str]
    eligible: bool


class DashboardStats(BaseModel):
    total_students: int
    topper: Optional[StudentReport] = None
    unique_skills: List[str]
    eligible_count: int


# API Endpoints
@app.get("/api/students", response_model=List[StudentReport])
def read_students():
    """
    Get all student profiles formatted as reports.
    """
    students = im.get_all_students()
    reports = [im.get_student_report_card(s) for s in students]
    return reports


@app.post("/api/students", response_model=StudentReport, status_code=status.HTTP_201_CREATED)
def create_student(student: StudentCreate):
    """
    Add a new student profile.
    Automatically removes duplicate skills via Backend Set conversion.
    """
    try:
        new_id_tuple = im.add_student(
            name=student.name,
            cgpa=student.cgpa,
            role=student.role,
            projects=student.projects,
            skills_list=student.skills
        )
        # Fetch the newly created profile
        profile = im.student_db[new_id_tuple]
        return im.get_student_report_card(profile)
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Failed to create student profile: {str(e)}"
        )


@app.delete("/api/students/{student_id}", status_code=status.HTTP_200_OK)
def delete_student(student_id: int):
    """
    Delete a student profile by ID.
    """
    success = im.delete_student(student_id)
    if not success:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Student with ID {student_id} not found"
        )
    return {"message": f"Student with ID {student_id} successfully deleted"}


@app.get("/api/students/search", response_model=List[StudentReport])
def search_students(name: str = Query(..., min_length=1, description="Substring search of name")):
    """
    Search student profiles by name.
    """
    matched = im.search_student_by_name(name)
    reports = [im.get_student_report_card(s) for s in matched]
    return reports


@app.get("/api/stats", response_model=DashboardStats)
def get_stats():
    """
    Get summary statistics for the dashboard.
    """
    students = im.get_all_students()
    eligible_count = sum(1 for s in students if im.check_eligibility(s))
    
    topper_profile = im.find_topper()
    topper_report = im.get_student_report_card(topper_profile) if topper_profile else None
    
    unique_skills = sorted(list(im.get_all_unique_skills()))
    
    return {
        "total_students": im.count_total_students(),
        "topper": topper_report,
        "unique_skills": unique_skills,
        "eligible_count": eligible_count
    }


# Ensure static directory exists
os.makedirs("static", exist_ok=True)

# Mount the static directory to serve HTML/CSS/JS files.
# This should be at the very bottom so API routes take precedence.
app.mount("/", StaticFiles(directory="static", html=True), name="static")

if __name__ == "__main__":
    import uvicorn
    # Start the server on port 8000
    uvicorn.run("main:app", host="127.0.0.1", port=8000, reload=True)
