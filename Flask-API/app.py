import os
import re
import io
import spacy
import PyPDF2
import pandas as pd
import requests
from flask import Flask, jsonify, request
from flask_sqlalchemy import SQLAlchemy
from sqlalchemy import create_engine, Column, Integer, String, Text, Boolean, DateTime, ForeignKey
from sqlalchemy.orm import relationship, sessionmaker
from sqlalchemy.ext.declarative import declarative_base
from sqlalchemy.sql import func
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.neighbors import NearestNeighbors
import nltk
from flask_cors import CORS
from nltk.corpus import stopwords
from ftfy import fix_text
from urllib.parse import urlparse
from spacy.matcher import Matcher
import csv
from sklearn.metrics.pairwise import cosine_similarity
from io import BytesIO
from dotenv import load_dotenv
from azure.storage.blob import BlobServiceClient
import tempfile
load_dotenv()  # Load .env file
# Initialize NLP and Matcher
nlp = spacy.load('en_core_web_sm')
matcher = Matcher(nlp.vocab)

# Initialize Flask app
app = Flask(__name__)
CORS(
    app,
    resources={
        r"/recommend-categories/*": {
            "origins": [
                "http://localhost:5173",
                "https://myjobportal-dybvhrb2dph0geby.eastus-01.azurewebsites.net"
                
            ]
        }
    },
    supports_credentials=True
)

# Configure database connection
DATABASE_URL = "mssql+pyodbc://sa:Huyenthoai3@localhost:1433/test03?driver=ODBC+Driver+17+for+SQL+Server"
# DATABASE_URL = "mssql+pyodbc://dbadmin%40jobportaldb1:Huyenthoai3%40@jobportaldb1.database.windows.net:1433/test03_SSMS?driver=ODBC+Driver+17+for+SQL+Server&encrypt=no&TrustServerCertificate=yes"

app.config['SQLALCHEMY_DATABASE_URI'] = DATABASE_URL
app.config['SQLALCHEMY_TRACK_MODIFICATIONS'] = False

# Initialize SQLAlchemy
db = SQLAlchemy(app)
Base = declarative_base()
  
# Database models
class User(db.Model):
    __tablename__ = 'User'
    id = db.Column(db.Integer, primary_key=True)
    username = db.Column(db.String(255), nullable=False)
    password = db.Column(db.String(255), nullable=False)
    refreshToken = db.Column(db.String(255))
    gmail = db.Column(db.String(255))
    contact = db.Column(db.String(255))
    profileImage = db.Column(db.String(255))
    activeResumeId = db.Column(db.Integer, db.ForeignKey('Resumes.id'))
    
    # Relationships
    appliedJobs = db.relationship('AppliedJob', back_populates='user')
    resumes = db.relationship('Resume', back_populates='user', foreign_keys='Resume.userId')
    roles = db.relationship('Role', back_populates='user', uselist=False)
    jobs = db.relationship('Job', back_populates='user')
    companies = db.relationship('Company', back_populates='user')
    saved_users = db.relationship('SavedUser', back_populates='user')
    followers = db.relationship('Follower', back_populates='user')

class Resume(db.Model):
    __tablename__ = 'Resumes'
    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(255), nullable=False)
    url = db.Column(db.String(255), nullable=False)
    userId = db.Column(db.Integer, db.ForeignKey('User.id'), nullable=False)
    createAt = db.Column(db.DateTime, default=func.now())
    updateAt = db.Column(db.DateTime, default=func.now(), onupdate=func.now())
    
    # Relationships
    user = db.relationship('User', back_populates='resumes', foreign_keys=[userId])
    active_user = db.relationship('User', foreign_keys=[User.activeResumeId])

class Role(db.Model):
    __tablename__ = 'Roles'
    id = db.Column(db.Integer, primary_key=True)
    User = db.Column(db.Integer)
    Editor = db.Column(db.Integer)
    Admin = db.Column(db.Integer)
    userId = db.Column(db.Integer, db.ForeignKey('User.id'), unique=True)
    
    # Relationship
    user = db.relationship('User', back_populates='roles')

class AppliedJob(db.Model):
    __tablename__ = 'AppliedJobs'
    id = db.Column(db.Integer, primary_key=True)
    jobId = db.Column(db.Integer, db.ForeignKey('Job.id'))
    userId = db.Column(db.Integer, db.ForeignKey('User.id'))
    appliedAt = db.Column(db.DateTime, default=func.now())
    
    # Relationships
    user = db.relationship('User', back_populates='appliedJobs')
    job = db.relationship('Job', back_populates='appliedJobs')

class SavedUser(db.Model):
    __tablename__ = 'savedUsers'
    id = db.Column(db.Integer, primary_key=True)
    userId = db.Column(db.Integer, db.ForeignKey('User.id'))
    jobId = db.Column(db.Integer, db.ForeignKey('Job.id'))
    
    # Relationships
    user = db.relationship('User', back_populates='saved_users')
    job = db.relationship('Job', back_populates='saved_users')

class Job(db.Model):
    __tablename__ = 'Job'
    id = db.Column(db.Integer, primary_key=True)
    userId = db.Column(db.Integer, db.ForeignKey('User.id'))
    title = db.Column(db.String(255), nullable=False)
    description = db.Column(db.Text)
    short_description = db.Column(db.String(255))
    imageUrl = db.Column(db.String(255))
    isPublished = db.Column(db.Boolean, default=False)
    shiftTiming = db.Column(db.String(255))
    hourlyRate = db.Column(db.String(255))
    yearsOfExperience = db.Column(db.String(255))
    workMode = db.Column(db.String(255))
    categoryId = db.Column(db.Integer, db.ForeignKey('Category.id'))
    companyId = db.Column(db.Integer, db.ForeignKey('Company.id'))
    createAt = db.Column(db.DateTime, default=func.now())
    updateAt = db.Column(db.DateTime, default=func.now(), onupdate=func.now())
    
    # Relationships
    tags = db.relationship('Tag', back_populates='job')
    saved_users = db.relationship('SavedUser', back_populates='job')
    appliedJobs = db.relationship('AppliedJob', back_populates='job')
    category = db.relationship('Category', back_populates='jobs')
    user = db.relationship('User', back_populates='jobs')
    company = db.relationship('Company', back_populates='jobs')
    attachments = db.relationship('Attachment', back_populates='job')

class Tag(db.Model):
    __tablename__ = 'Tag'
    id = db.Column(db.Integer, primary_key=True)
    value = db.Column(db.String(255))
    jobId = db.Column(db.Integer, db.ForeignKey('Job.id'))
    
    # Relationship
    job = db.relationship('Job', back_populates='tags')

class Attachment(db.Model):
    __tablename__ = 'Attachments'
    id = db.Column(db.Integer, primary_key=True)
    url = db.Column(db.String(255))
    name = db.Column(db.String(255))
    jobId = db.Column(db.Integer, db.ForeignKey('Job.id'))
    
    # Relationship
    job = db.relationship('Job', back_populates='attachments')

class Company(db.Model):
    __tablename__ = 'Company'
    id = db.Column(db.Integer, primary_key=True)
    userId = db.Column(db.Integer, db.ForeignKey('User.id'))
    name = db.Column(db.String(255))
    description = db.Column(db.Text)
    logo = db.Column(db.String(255))
    coverImage = db.Column(db.String(255))
    mail = db.Column(db.String(255))
    website = db.Column(db.String(255))
    linkedIn = db.Column(db.String(255))
    address_line_1 = db.Column(db.String(255))
    address_line_2 = db.Column(db.String(255))
    city = db.Column(db.String(255))
    state = db.Column(db.String(255))
    zipcode = db.Column(db.String(255))
    overview = db.Column(db.Text)
    whyJoinUs = db.Column(db.Text)
    createAt = db.Column(db.DateTime, default=func.now())
    updateAt = db.Column(db.DateTime, default=func.now(), onupdate=func.now())
    
    # Relationships
    user = db.relationship('User', back_populates='companies')
    jobs = db.relationship('Job', back_populates='company')
    followers = db.relationship('Follower', back_populates='company')

class Follower(db.Model):
    __tablename__ = 'Followers'
    id = db.Column(db.Integer, primary_key=True)
    userId = db.Column(db.Integer, db.ForeignKey('User.id'))
    companyId = db.Column(db.Integer, db.ForeignKey('Company.id'))
    
    # Relationships
    company = db.relationship('Company', back_populates='followers')
    user = db.relationship('User', back_populates='followers')

class Category(db.Model):
    __tablename__ = 'Category'
    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(255), unique=True)
    createAt = db.Column(db.DateTime, default=func.now())
    updateAt = db.Column(db.DateTime, default=func.now(), onupdate=func.now())
    
    # Relationship
    jobs = db.relationship('Job', back_populates='category')

# Routes for testing
# -------------------------------------------------------------------------------------------------------------
def get_active_resume(user_id):
    """
    Retrieve the active resume for a user if it exists
    
    Args:
        user_id (int): ID of the user
    
    Returns:
        Resume object if found, else None
    """
    try:
        # Get the user
        user = User.query.get(user_id)
        
        if not user:
            print(f"User with ID {user_id} not found")
            return None
        
        # Check if activeResumeId is set
        if user.activeResumeId is None:
            print(f"User {user_id} has no active resume set")
            return None
            
        # Retrieve the resume
        activeResume = Resume.query.get(user.activeResumeId)
        
        if not activeResume:
            print(f"Resume with ID {user.activeResumeId} not found")
            return None
            
        print(f"Found active resume for user {user_id}: {activeResume.name}")
        return activeResume
        
    except Exception as e:
        print(f"Error retrieving active resume: {str(e)}")
        return None
    
# Load skills from CSV
def load_skills(file_path):
    with open(file_path, 'r') as file:
        csv_reader = csv.reader(file)
        skills = next(csv_reader)  # Get first row
        return [skill.strip().lower() for skill in skills]

AZURE_STORAGE_CONNECTION_STRING = os.getenv("AZURE_STORAGE_CONNECTION_STRING")
AZURE_RESUME_CONTAINER = "resumes" 

# Add skills to matcher
BASE_DIR = os.path.dirname(os.path.abspath(__file__))

# For skills.csv
SKILLS_PATH = os.path.join(BASE_DIR, 'data', 'skills.csv')
skills = load_skills(SKILLS_PATH)
for skill in skills:
    matcher.add('Skills', [[{'LOWER': skill}]])

# Base directory where resumes are stored
BASE_RESUME_DIR = os.environ.get('RESUME_DIR', os.path.join(os.path.dirname(os.path.abspath(__file__)), 'resumes'))

def extract_skills_from_active_resume(user_id):
    """
    Extracts skills from a user's active resume
    
    Args:
        user_id (int): ID of the user
    
    Returns:
        list: Unique skills found in the resume
        None if no active resume or error occurs
    """
    try:
        print(f"[DEBUG] Starting skill extraction for user: {user_id}")
        resume = get_active_resume(user_id)
        if not resume:
            print(f"[ERROR] No active resume found for user {user_id}")
            return None
            
        print(f"[DEBUG] Found resume: {resume.name} (ID: {resume.id})")
        resume_url = resume.url
        print(f"[DEBUG] Resume URL: {resume_url}")
        
        # Handle both local paths and web URLs
        if resume_url.startswith(('http:', 'https:')):
            # Remote URL - download directly
            print("[DEBUG] Handling remote URL")
            response = requests.get(resume_url)
            if response.status_code != 200:
                print(f"[ERROR] Failed to download resume from {resume_url}. Status: {response.status_code}")
                return None
                
            # Extract text from downloaded bytes
            print("[DEBUG] Extracting text from downloaded bytes")
            with BytesIO(response.content) as pdf_data:
                text = extract_text_from_pdf_bytes(pdf_data)
        else:
            # Local file path - Handle both environments
            print("[DEBUG] Handling local file path")
            
            # Try multiple possible locations
            possible_paths = []
            
            # 1. Azure-style path (remove leading slash and join with BASE_DIR)
            if resume_url.startswith('/'):
                azure_path = os.path.join(BASE_DIR, resume_url[1:])
                possible_paths.append(azure_path)
            
            # 2. Relative to BASE_RESUME_DIR (Azure and local fallback)
            base_resume_path = os.path.join(BASE_RESUME_DIR, resume_url)
            possible_paths.append(base_resume_path)
            
            # 3. Local development specific path (your back-end-test/resumes)
            if "internproject" in BASE_DIR:  # Only for your specific local dev
                local_dev_path = os.path.join(BASE_DIR, "..", "back-end-test", "resumes", os.path.basename(resume_url))
                possible_paths.append(local_dev_path)
            
            # Check all possible paths
            full_path = None
            for path in possible_paths:
                normalized = os.path.normpath(path)
                if os.path.exists(normalized):
                    full_path = normalized
                    break
            
            if not full_path:
                print(f"[ERROR] File not found in any location! Tried paths: {possible_paths}")
                
                # Try to find the file in BASE_RESUME_DIR
                if os.path.exists(BASE_RESUME_DIR):
                    files = os.listdir(BASE_RESUME_DIR)
                    print(f"[DEBUG] BASE_RESUME_DIR exists. Files: {files}")
                    
                    # Check case-insensitive match
                    target_file = os.path.basename(resume_url)
                    found = any(f.lower() == target_file.lower() for f in files)
                    print(f"[DEBUG] Case-insensitive match: {'Found' if found else 'Not found'}")
                return None
                
            print(f"[DEBUG] Using file path: {full_path}")
            text = extract_text_from_pdf(full_path)
        
        # Check extracted text
        if not text.strip():
            print("[ERROR] No text extracted from PDF")
            return None
            
        print(f"[DEBUG] Extracted {len(text)} characters from PDF")
        
        # Extract skills
        skills = extract_skills_from_text(text)
        
        if skills:
            print(f"[DEBUG] Extracted {len(skills)} skills: {skills}")
            return skills
        else:
            print("[WARNING] No skills extracted from text")
            return None
        
    except Exception as e:
        print(f"[CRITICAL] Error extracting skills: {str(e)}")
        import traceback
        traceback.print_exc()
        return None
    
# Add this helper function for byte-based extraction
def extract_text_from_pdf_bytes(pdf_bytes):
    """Extract text from PDF bytes"""
    try:
        pdf_reader = PyPDF2.PdfReader(pdf_bytes)
        text = ''
        for page in pdf_reader.pages:
            text += page.extract_text() or ''
        return text
    except Exception as e:
        print(f"PDF extraction error: {str(e)}")
        return ''

    

def extract_text_from_pdf(file_path):
    """Extract text from PDF file with detailed logging"""
    try:
        print(f"[PDF Extraction] Reading PDF: {file_path}")
        with open(file_path, 'rb') as f:
            pdf_reader = PyPDF2.PdfReader(f)
            num_pages = len(pdf_reader.pages)
            print(f"[PDF Extraction] PDF has {num_pages} pages")
            
            text = ''
            for i, page in enumerate(pdf_reader.pages):
                page_text = page.extract_text() or ''
                text += page_text
                
                # Log first 50 chars of each page
                sample = page_text[:50].replace('\n', ' ') + '...' if len(page_text) > 50 else page_text
                print(f"[PDF Extraction] Page {i+1}: {sample}")
            
            print(f"[PDF Extraction] Total text length: {len(text)} characters")
            return text
            
    except Exception as e:
        print(f"[PDF Extraction Error] {str(e)}")
        return ''

def extract_skills_from_text(text):
    """Extract skills from text with detailed logging"""
    try:
        print("[Skill Extraction] Processing text with spaCy...")
        doc = nlp(text)
        print(f"[Skill Extraction] Processed {len(doc)} tokens")
        
        matches = matcher(doc)
        print(f"[Skill Extraction] Found {len(matches)} potential skill matches")
        
        skills = set()
        for match_id, start, end in matches:
            skill = doc[start:end].text
            skills.add(skill)
            print(f"[Skill Extraction] Match: {skill}")
        
        print(f"[Skill Extraction] Unique skills: {list(skills)}")
        return list(skills)
        
    except Exception as e:
        print(f"[Skill Extraction Error] {str(e)}")
        return []

def get_categories_with_tags():
    """
    Retrieve all categories with their unique associated tags and formatted string
    
    Returns:
        list: List of dictionaries containing:
            - category_id
            - category_name
            - tags: sorted list of unique tags
            - category_tags_string: formatted string of category name and tags
    """
    try:
        # Eager load relationships to avoid N+1 queries
        categories = Category.query.options(
            db.joinedload(Category.jobs).joinedload(Job.tags)
        ).all()
        
        category_data = []
        
        for category in categories:
            unique_tags = set()
            for job in category.jobs:
                for tag in job.tags:
                    unique_tags.add(tag.value)
            
            # Convert to sorted list
            sorted_tags = sorted(list(unique_tags))
            
            # Create formatted string
            tags_string = ", ".join(sorted_tags)
            category_tags_string = f"{category.name}: {tags_string}" if tags_string else category.name
            
            category_data.append({
                "category_id": category.id,
                "category_name": category.name,
                "tags": sorted_tags,
                "category_tags_string": category_tags_string
            })
        
        return category_data
        
    except Exception as e:
        print(f"Error fetching categories with tags: {str(e)}")
        import traceback
        traceback.print_exc()
        return None
    

def ngrams(string, n=3):
    string = fix_text(string) # fix text
    string = string.encode("ascii", errors="ignore").decode() #remove non ascii chars
    string = string.lower()
    chars_to_remove = [")","(",".","|","[","]","{","}","'"]
    rx = '[' + re.escape(''.join(chars_to_remove)) + ']'
    string = re.sub(rx, '', string)
    string = string.replace('&', 'and')
    string = string.replace(',', ' ')
    string = string.replace('-', ' ')
    string = string.title() # normalise case - capital at start of each word
    string = re.sub(' +',' ',string).strip() # get rid of multiple spaces and replace with a single
    string = ' '+ string +' ' # pad names for ngrams...
    string = re.sub(r'[,-./]|\sBD',r'', string)
    ngrams = zip(*[string[i:] for i in range(n)])
    return [''.join(ngram) for ngram in ngrams]


# -----------------------------------------------------------------------------------------------------------------
@app.route('/')
def home():
    return '<h1>Database Connection Test</h1>'


# In your Flask routes
@app.route('/user/<user_id>/active-resume')
def get_user_active_resume(user_id):
    resume = get_active_resume(user_id)
    
    if resume:
        return jsonify({
            "id": resume.id,
            "name": resume.name,
            "url": resume.url,
            "userId": resume.userId
        })
    else:
        return jsonify({"message": "No active resume found"}), 404
    
@app.route('/categories-with-tags', methods=['GET'])
def categories_with_tags_route():
    category_data = get_categories_with_tags()
    
    if category_data is not None:
        return jsonify(category_data), 200
    else:
        return jsonify({"error": "Failed to retrieve category data"}), 500


@app.route('/user/<user_id>/resume-skills')
def get_resume_skills(user_id):
    skills = extract_skills_from_active_resume(user_id)
    
    if skills:
        return jsonify({
            "user_id": user_id,
            "skills": skills,
            "count": len(skills)
        })
    else:
        return jsonify({
            "message": "No skills extracted from resume",
            "user_id": user_id
        }), 404
    
@app.route('/flask-api/test', methods=['GET'])
def test_connection():
    return jsonify({"message": "Database Connection Test"})

@app.route('/recommend-categories/<user_id>', methods=['GET'])
def recommend_categories(user_id):
    try:
        print(f"Starting category recommendation for user: {user_id}")
        
        # 1. Extract skills from user's resume
        print("Extracting skills from user's resume...")
        user_skills = extract_skills_from_active_resume(user_id)
        if not user_skills:
            print("No skills found in resume")
            return jsonify({"error": "No skills found in resume"}), 400
        
        print(f"Extracted {len(user_skills)} skills: {user_skills}")
        
        # Preprocess skills into a single string
        user_skills_list = [' '.join(user_skills)]  # Create list with single skills string
        print(f"\nUser Skills List:\n{user_skills_list}\n")
        
        # 2. Get categories with their tags strings
        print("Fetching categories with tags...")
        category_data = get_categories_with_tags()
        if not category_data:
            print("No categories found")
            return jsonify({"error": "No categories found"}), 404
        
        print(f"Found {len(category_data)} categories")
        
        # Prepare category strings for TF-IDF
        category_strings = []
        category_info = []
        
        for category in category_data:
            # Use the pre-formatted category tags string
            cat_str = category["category_tags_string"]
            category_strings.append(cat_str)
            category_info.append({
                "category_id": category["category_id"],
                "category_name": category["category_name"],
                "tags": category["tags"]
            })
        
        # Print category strings
        print("\nCategory Strings:")
        for i, cat_str in enumerate(category_strings):
            print(f"Category {i+1}: {cat_str}")
        
        # 3. TF-IDF Vectorization with ngrams
        print("\nStarting TF-IDF Vectorization...")
        vectorizer = TfidfVectorizer(min_df=1, analyzer=ngrams, lowercase=False)
        print("Transforming user skills string...")
        user_vector = vectorizer.fit_transform(user_skills_list)
        print("Fitting vectorizer to category strings...")
        tfidf_matrix = vectorizer.transform(category_strings)
        
        
        
        # Print vectorization details
        print("\nVectorization Details:")
        print(f"Number of categories: {tfidf_matrix.shape[0]}")
        print(f"Number of features (ngrams): {tfidf_matrix.shape[1]}")
        print(f"User vector shape: {user_vector.shape}")
        print(f"User vector shape: {tfidf_matrix.shape}")
        
        # Print feature names (first 20)
        feature_names = vectorizer.get_feature_names_out()
        print(f"\nFirst 20 feature names: {feature_names[:20]}")
        
        # Print TF-IDF matrix for first category (first 10 features)
        if tfidf_matrix.shape[0] > 0:
            first_cat_vector = tfidf_matrix[0].toarray()[0]
            print(f"\nTF-IDF values for first category (first 10 features):")
            for i in range(min(10, len(feature_names))):
                print(f"{feature_names[i]}: {first_cat_vector[i]:.4f}")
        
        # Print user vector (first 10 features)
        if user_vector.shape[0] > 0:
            user_vector_array = user_vector.toarray()[0]
            print(f"\nUser vector values (first 10 features):")
            for i in range(min(10, len(feature_names))):
                print(f"{feature_names[i]}: {user_vector_array[i]:.4f}")
        
        # 4. Calculate cosine similarities
        print("\nCalculating cosine similarities...")
        cosine_similarities = cosine_similarity(user_vector, tfidf_matrix).flatten()
        print(f"Cosine similarities: {cosine_similarities}")
        
        # 5. Get top category recommendations
        print("\nSorting categories by similarity...")
        recommended_indices = cosine_similarities.argsort()[::-1]  # Sort all categories by similarity
        recommendations = []
        
        for idx in recommended_indices:
            if cosine_similarities[idx] > 0:  # Only include matches with similarity > 0
                category = category_info[idx]
                category["similarity_score"] = float(cosine_similarities[idx])
                recommendations.append(category)
        
        print(f"\nGenerated {len(recommendations)} recommendations")
        return jsonify(recommendations), 200
        
    except Exception as e:
        print(f"\nError in recommendation: {str(e)}")
        import traceback
        traceback.print_exc()
        return jsonify({"error": str(e)}), 500
    


# @app.route('/recommend-categories-confidence/<user_id>', methods=['GET'])
# def recommend_categories_confidence(user_id):
#     try:
#         print(f"Starting confidence-based category recommendation for user: {user_id}")
        
#         # 1. Extract skills from user's resume (UNCHANGED)
#         print("Extracting skills from user's resume...")
#         user_skills = extract_skills_from_active_resume(user_id)
#         if not user_skills:
#             print("No skills found in resume")
#             return jsonify({"error": "No skills found in resume"}), 400
        
#         print(f"Extracted {len(user_skills)} skills: {user_skills}")
        
#         # Preprocess skills into a single string
#         user_skills_str = [' '.join(user_skills)] 
#         print(f"\nUser Skills String:\n{user_skills_str}\n")
        
#         # 2. Get categories with their tags strings (UNCHANGED)
#         print("Fetching categories with tags...")
#         category_data = get_categories_with_tags()
#         if not category_data:
#             print("No categories found")
#             return jsonify({"error": "No categories found"}), 404
        
#         print(f"Found {len(category_data)} categories")
        
#         # Prepare category strings for TF-IDF (UNCHANGED)
#         category_strings = []
#         category_info = []
        
#         for category in category_data:
#             cat_str = category["category_tags_string"]
#             category_strings.append(cat_str)
#             category_info.append({
#                 "category_id": category["category_id"],
#                 "category_name": category["category_name"],
#                 "tags": category["tags"]
#             })
        
#         # 3. TF-IDF Vectorization - KEY IMPROVEMENT
#         print("\nStarting TF-IDF Vectorization...")
#         vectorizer = TfidfVectorizer(analyzer=ngrams, min_df=1, lowercase=False)
        
#         # Fit on ALL categories first
#         tfidf_matrix = vectorizer.fit_transform(category_strings)
#         # Transform user skills using SAME vectorizer
#         user_vector = vectorizer.transform(user_skills_str)
        
#         # 4. NearestNeighbors - KEY IMPROVEMENTS
#         print("\nFitting NearestNeighbors model...")
#         n_neighbors = min(20, len(category_info))  # Limit to top matches
#         nbrs = NearestNeighbors(n_neighbors=n_neighbors, metric='cosine', n_jobs=-1)
#         nbrs.fit(tfidf_matrix)
        
#         # 5. Find nearest categories
#         print("\nFinding nearest categories...")
#         distances, indices = nbrs.kneighbors(user_vector)
        
#         # 6. Prepare recommendations with BETTER confidence scoring
#         print("\nPreparing recommendations...")
#         recommendations = []
        
#         # Normalize distances to [0,1] confidence range
#         max_distance = max(distances.flatten()) or 1  # Avoid division by zero
#         confidences = 1 - (distances.flatten() / max_distance)
        
#         for i, idx in enumerate(indices.flatten()):
#             category = category_info[idx]
#             confidence = confidences[i]
            
#             # Apply confidence threshold (tunable)
#             if confidence > 0.1:  # Only include meaningful matches
#                 category["confidence"] = round(float(confidence), 4)  # Rounded for readability
#                 recommendations.append(category)
        
#         # Sort by confidence (descending)
#         recommendations.sort(key=lambda x: x["confidence"], reverse=True)
        
#         print(f"\nGenerated {len(recommendations)} recommendations")
#         return jsonify(recommendations), 200
        
#     except Exception as e:
#         print(f"\nError in recommendation: {str(e)}")
#         import traceback
#         traceback.print_exc()
#         return jsonify({"error": str(e)}), 500

    
# @app.route('/recommend-categories-confidence-pp/<user_id>', methods=['GET'])
# def recommend_categories_confidence_pp(user_id):
#     try:
#         print(f"Starting confidence-based category recommendation for user: {user_id}")
        
#         # 1. Extract skills from user's resume (UNCHANGED)
#         print("Extracting skills from user's resume...")
#         user_skills = extract_skills_from_active_resume(user_id)
#         if not user_skills:
#             print("No skills found in resume")
#             return jsonify({"error": "No skills found in resume"}), 400
        
#         print(f"Extracted {len(user_skills)} skills: {user_skills}")
        
#         # Preprocess skills into a single string
#         user_skills_str = ' '.join(user_skills)
#         print(f"\nUser Skills String:\n{user_skills_str}\n")
        
#         # 2. Get categories with their tags strings (UNCHANGED)
#         print("Fetching categories with tags...")
#         category_data = get_categories_with_tags()
#         if not category_data:
#             print("No categories found")
#             return jsonify({"error": "No categories found"}), 404
        
#         print(f"Found {len(category_data)} categories")
        
#         # Prepare category strings for TF-IDF
#         category_strings = [category["category_tags_string"] for category in category_data]
        
#         # 3. NEW VECTORIZATION APPROACH (using fit_transform on user skills)
#         print("\nStarting TF-IDF Vectorization...")
#         vectorizer = TfidfVectorizer(analyzer=ngrams, min_df=1, lowercase=False)
        
#         # Fit and transform USER skills (as in 2nd model)
#         user_tfidf = vectorizer.fit_transform([user_skills_str])
#         print(f"User TF-IDF shape: {user_tfidf.shape}")
        
#         # Transform categories using the SAME vectorizer
#         category_tfidf = vectorizer.transform(category_strings)
#         print(f"Category TF-IDF shape: {category_tfidf.shape}")
        
#         # 4. NearestNeighbors setup
#         print("\nFitting NearestNeighbors model...")
#         n_neighbors = min(10, len(category_strings))  # Top 10 matches
#         nbrs = NearestNeighbors(n_neighbors=n_neighbors, metric='cosine', n_jobs=-1)
#         nbrs.fit(category_tfidf)
        
#         # 5. Find nearest categories to the user vector
#         print("\nFinding nearest categories...")
#         distances, indices = nbrs.kneighbors(user_tfidf)
        
#         # 6. Prepare recommendations
#         print("\nPreparing recommendations...")
#         recommendations = []
        
#         # Convert distances to confidence scores
#         for i in range(len(indices[0])):
#             idx = indices[0][i]
#             dist = distances[0][i]
#             confidence = 1 - dist  # Cosine distance to similarity
            
#             if confidence > 0.1:  # Threshold for meaningful matches
#                 category = {
#                     "category_id": category_data[idx]["category_id"],
#                     "category_name": category_data[idx]["category_name"],
#                     "tags": category_data[idx]["tags"],
#                     "confidence": round(float(confidence), 4)
#                 }
#                 recommendations.append(category)
        
#         # Sort by confidence (descending)
#         recommendations.sort(key=lambda x: x["confidence"], reverse=True)
        
#         print(f"\nGenerated {len(recommendations)} recommendations")
#         return jsonify(recommendations), 200
    
        
#     except Exception as e:
#         print(f"\nError in recommendation: {str(e)}")
#         import traceback
#         traceback.print_exc()
#         return jsonify({"error": str(e)}), 500
    


# @app.route('/recommendation/<user_id>', methods=['GET'])
# def recommendation(user_id):
#     try:
#         print(f"Starting category recommendation for user: {user_id}")
        
#         # 1. Extract skills from user's resume
#         print("Extracting skills from user's resume...")
#         user_skills = extract_skills_from_active_resume(user_id)
#         if not user_skills:
#             print("No skills found in resume")
#             return jsonify({"error": "No skills found in resume"}), 400
        
#         print(f"Extracted {len(user_skills)} skills: {user_skills}")
        
#         # Preprocess skills into a single string
#         user_skills_list = [' '.join(user_skills)]  # Create list with single skills string
#         print(f"\nUser Skills List:\n{user_skills_list}\n")
        
#         # 2. Get categories with their tags strings
#         print("Fetching categories with tags...")
#         category_data = get_categories_with_tags()
#         if not category_data:
#             print("No categories found")
#             return jsonify({"error": "No categories found"}), 404
        
#         print(f"Found {len(category_data)} categories")
        
#         # Prepare category strings for TF-IDF
#         category_strings = []
#         category_info = []
        
#         for category in category_data:
#             # Use the pre-formatted category tags string
#             cat_str = category["category_tags_string"]
#             category_strings.append(cat_str)
#             category_info.append({
#                 "category_id": category["category_id"],
#                 "category_name": category["category_name"],
#                 "tags": category["tags"]
#             })
        
#         # 3. TF-IDF Vectorization with ngrams
#         print("\nStarting TF-IDF Vectorization...")
#         vectorizer = TfidfVectorizer(min_df=1, analyzer=ngrams, lowercase=False)
#         user_vector = vectorizer.fit_transform(user_skills_list)
#         tfidf_matrix = vectorizer.transform(category_strings)
        
#         # 4. Calculate cosine similarities
#         print("\nCalculating cosine similarities...")
#         cosine_similarities = cosine_similarity(user_vector, tfidf_matrix).flatten()
        
#         # 5. Get top 5 category names
#         print("\nGetting top 5 categories...")
#         # Get indices sorted by similarity (descending)
#         top_indices = cosine_similarities.argsort()[::-1][:5]
        
#         # Extract just the category names
#         top_categories = [category_info[idx]["category_name"] for idx in top_indices 
#                          if cosine_similarities[idx] > 0]
        
#         # If we have less than 5 positive matches, fill with empty strings
#         while len(top_categories) < 5:
#             top_categories.append("")
        
#         print(f"Top 5 categories: {top_categories}")
#         return jsonify(top_categories), 200
        
#     except Exception as e:
#         print(f"\nError in recommendation: {str(e)}")
#         import traceback
#         traceback.print_exc()
#         return jsonify({"error": str(e)}), 500    
    

@app.route('/test-extraction')
def test_extraction():
    # Test spaCy
    try:
        doc = nlp("Python and Java are programming skills.")
        spaCy_ok = True
    except Exception as e:
        spaCy_ok = False
        spaCy_error = str(e)
    
    # Test PDF extraction
    test_file = os.path.join(BASE_RESUME_DIR, "5a702db8-3dee-4715-82b0-5c3d96e22b27.pdf")
    pdf_text = ""
    if os.path.exists(test_file):
        pdf_text = extract_text_from_pdf(test_file)
        pdf_ok = bool(pdf_text.strip())
    else:
        pdf_ok = False
    
    return jsonify({
        "spaCy_working": spaCy_ok,
        "spaCy_error": spaCy_error if not spaCy_ok else "",
        "pdf_exists": os.path.exists(test_file),
        "pdf_extraction_working": pdf_ok,
        "pdf_text_sample": pdf_text[:100] if pdf_text else ""
    })

@app.route('/debug-paths')
def debug_paths():
    return jsonify({
        "BASE_DIR": BASE_DIR,
        "BASE_RESUME_DIR": BASE_RESUME_DIR,
        "current_directory": os.getcwd(),
        "resume_dir_exists": os.path.exists(BASE_RESUME_DIR),
        "resume_files": os.listdir(BASE_RESUME_DIR) if os.path.exists(BASE_RESUME_DIR) else []
    })

@app.route('/dump-skills')
def dump_skills():
    try:
        # Load skills directly to ensure we're getting current data
        skills_path = os.path.join(BASE_DIR, 'data', 'skills.csv')
        
        # Read and parse CSV
        with open(skills_path, 'r') as file:
            csv_reader = csv.reader(file)
            raw_skills = next(csv_reader)  # Get first row
            skills_list = [skill.strip() for skill in raw_skills]
        
        # Return raw skills data
        return jsonify({
            "file_path": skills_path,
            "file_exists": os.path.exists(skills_path),
            "skills_count": len(skills_list),
            "all_skills": skills_list
        })
        
    except Exception as e:
        import traceback
        return jsonify({
            "error": str(e),
            "traceback": traceback.format_exc()
        }), 500
if __name__ == '__main__':
    app.run(debug=True)