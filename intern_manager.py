# intern_manager.py
"""
Intern Management System - Core Logic
This file implements the required Python data structures and operations:
- List: Store multiple students
- Tuple: Fixed Student ID (e.g., (student_id,))
- Set: Unique Skills per student & overall
- Dictionary: Student Profile
- Nested Dictionary: Student Database (Mapping Tuple ID -> Profile Dict)
"""

import sys

# Nested Dictionary to store all student profiles.
# Format: { (student_id: int): student_profile: dict }
# Key is a Tuple (Fixed Student ID) as required.
student_db = {}

# Current ID counter
_id_counter = 1000


def add_student(name: str, cgpa: float, role: str, projects: list, skills_list: list) -> tuple:
    """
    Creates a student profile and adds it to the database.
    Demonstrates:
    - Tuple: Used as the fixed Student ID key.
    - Set: Removes duplicate skills automatically and stores them as a set.
    - Dictionary: Represents the student profile.
    - Nested Dictionary: Store profile inside student_db.
    """
    global _id_counter
    _id_counter += 1
    
    # 1. Tuple for Fixed Student ID
    student_id = (_id_counter,)
    
    # 2. Set for Unique Skills (removes duplicates)
    # We clean the input list: strip whitespace and ignore empty elements
    cleaned_skills = {s.strip() for s in skills_list if s.strip()}
    
    # Ensure projects is a clean list of strings
    cleaned_projects = [p.strip() for p in projects if p.strip()]
    
    # 3. Dictionary for Student Profile
    profile = {
        "id": student_id,          # Tuple
        "name": name.strip(),
        "cgpa": float(cgpa),
        "role": role.strip(),
        "projects": cleaned_projects, # List
        "skills": cleaned_skills      # Set (Unique Skills)
    }
    
    # 4. Nested Dictionary insertion
    student_db[student_id] = profile
    
    return student_id


def delete_student(student_id_val: int) -> bool:
    """
    Removes a student from the database.
    """
    target_key = (student_id_val,)
    if target_key in student_db:
        del student_db[target_key]
        return True
    return False


def get_all_students() -> list:
    """
    Returns a List of all student profiles.
    Demonstrates: List to store and return multiple students.
    """
    return list(student_db.values())


def check_eligibility(profile: dict) -> bool:
    """
    Conditions for eligibility check:
    - CGPA >= 7.0
    - Must know Python (case-insensitive search in skills set)
    """
    cgpa_ok = profile.get("cgpa", 0.0) >= 7.0
    
    # Case-insensitive check on skills set
    has_python = False
    skills_set = profile.get("skills", set())
    for skill in skills_set:
        if skill.lower() == "python":
            has_python = True
            break
            
    return cgpa_ok and has_python


def count_total_students() -> int:
    """
    Challenge 1: Count total students.
    """
    return len(student_db)


def find_topper() -> dict:
    """
    Challenge 2: Find the topper (student with highest CGPA).
    Uses a loop to find the topper profile.
    """
    if not student_db:
        return {}
    
    topper = None
    max_cgpa = -1.0
    
    # Loop over database values to find topper
    for profile in student_db.values():
        if profile["cgpa"] > max_cgpa:
            max_cgpa = profile["cgpa"]
            topper = profile
            
    return topper


def get_all_unique_skills() -> set:
    """
    Challenge 3: Display all unique skills across all students.
    Uses Set union operations.
    """
    all_skills = set()
    for profile in student_db.values():
        # Set union to merge student skills
        all_skills.update(profile.get("skills", set()))
    return all_skills


def search_student_by_name(name_query: str) -> list:
    """
    Challenge 4: Search student by name.
    Uses a loop to filter students matching the name query (case-insensitive).
    """
    results = []
    query_lower = name_query.lower().strip()
    
    # Loop through nested dictionary values to search
    for profile in student_db.values():
        if query_lower in profile["name"].lower():
            results.append(profile)
            
    return results


def to_json_compatible(data) -> dict:
    """
    Challenge 5: Convert data into JSON-like structure.
    FastAPI will automatically serialize native lists, dicts, strings, and numbers.
    However, our database uses:
    - Tuples (for IDs)
    - Sets (for unique skills)
    These need to be converted to JSON-serializable types (Tuple -> List/Int/String, Set -> List).
    """
    if isinstance(data, dict):
        # If it's the student database, or a profile dict
        new_dict = {}
        for key, value in data.items():
            # Convert Tuple keys to strings, or if it's an ID, just output list/str
            new_key = str(key[0]) if isinstance(key, tuple) and len(key) == 1 else str(key)
            new_dict[new_key] = to_json_compatible(value)
        return new_dict
    elif isinstance(data, set):
        # Convert Set to List
        return sorted(list(data))
    elif isinstance(data, tuple):
        # Convert Tuple to List
        return list(data)
    elif isinstance(data, list):
        return [to_json_compatible(item) for item in data]
    else:
        return data


def get_student_report_card(profile: dict) -> dict:
    """
    Prepares a formatted report for a student profile, evaluating eligibility
    and serializing structures.
    """
    # Create a copy so we don't mutate original DB set/tuples
    report = {
        "id": profile["id"][0], # Convert tuple (1001,) to integer 1001 for JSON
        "name": profile["name"],
        "cgpa": profile["cgpa"],
        "role": profile["role"],
        "projects": profile["projects"],
        "skills": sorted(list(profile["skills"])), # Set converted to List
        "eligible": check_eligibility(profile)
    }
    return report


# Add some initial seed data for demonstration
add_student(
    name="Arjun Sharma",
    cgpa=8.4,
    role="Backend Dev Intern",
    projects=["E-commerce API", "Task Scheduler"],
    skills_list=["Python", "FastAPI", "PostgreSQL", "Python"] # Duplicate "Python" will be removed
)
add_student(
    name="Priya Patel",
    cgpa=6.8,
    role="Data Science Intern",
    projects=["Churn Analysis", "Image Classifier"],
    skills_list=["Python", "Pandas", "Scikit-Learn", "SQL"]
)
add_student(
    name="Rohan Mehta",
    cgpa=7.5,
    role="Frontend Dev Intern",
    projects=["Portfolio Website", "Dashboard UI"],
    skills_list=["HTML", "CSS", "JavaScript", "React", "HTML"] # Duplicate HTML will be removed
)
add_student(
    name="Sneha Rao",
    cgpa=9.2,
    role="Full Stack Intern",
    projects=["Algonex Portal", "Chat Application"],
    skills_list=["Python", "React", "NodeJS", "MongoDB", "Python"]
)
