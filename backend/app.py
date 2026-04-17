from flask import Flask, request, jsonify
from flask_sqlalchemy import SQLAlchemy
from flask_cors import CORS
from datetime import datetime
import os
from werkzeug.security import generate_password_hash, check_password_hash
from sqlalchemy import func

app = Flask(__name__)

# ----------------------------------------------------------------------------
# CONFIG
# ----------------------------------------------------------------------------
app.config['SQLALCHEMY_DATABASE_URI'] = 'sqlite:///govtrack.db'
app.config['SQLALCHEMY_TRACK_MODIFICATIONS'] = False
app.config['SECRET_KEY'] = os.environ.get('SECRET_KEY', 'dev-secret')

db = SQLAlchemy(app)
CORS(app, resources={r"/api/*": {"origins": "*"}})

# ----------------------------------------------------------------------------
# HELPERS
# ----------------------------------------------------------------------------
def safe_iso(value):
    return value.isoformat() if value else None

# ----------------------------------------------------------------------------
# MODELS
# ----------------------------------------------------------------------------

class User(db.Model):
    __tablename__ = 'users'

    id = db.Column(db.Integer, primary_key=True)
    email = db.Column(db.String(120), unique=True, nullable=False)
    password_hash = db.Column(db.String(200), nullable=False)
    role = db.Column(db.String(20), nullable=False)
    aadhaar = db.Column(db.String(12), unique=True, nullable=True)
    contractor_id = db.Column(db.String(20), nullable=True)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)

    complaints = db.relationship('Complaint', backref='citizen', lazy=True)

    def set_password(self, password):
        self.password_hash = generate_password_hash(password)

    def check_password(self, password):
        return check_password_hash(self.password_hash, password)

    def to_dict(self):
        return {
            "id": self.id,
            "email": self.email,
            "role": self.role,
            "aadhaar": self.aadhaar,
            "contractorId": self.contractor_id,
            "createdAt": safe_iso(self.created_at),
        }


class Contractor(db.Model):
    __tablename__ = 'contractors'

    id = db.Column(db.String(20), primary_key=True)
    name = db.Column(db.String(100), nullable=False)
    email = db.Column(db.String(120), unique=True, nullable=False)
    phone = db.Column(db.String(15))
    rating = db.Column(db.Float, default=0.0)
    specialization = db.Column(db.String(100))
    created_at = db.Column(db.DateTime, default=datetime.utcnow)

    projects = db.relationship('Project', backref='contractor', lazy=True)
    assigned_complaints = db.relationship('Complaint', backref='assigned_contractor', lazy=True)

    def to_dict(self):
        return {
            "id": self.id,
            "name": self.name,
            "email": self.email,
            "phone": self.phone,
            "rating": self.rating,
            "specialization": self.specialization,
            "projectCount": len(self.projects),
            "createdAt": safe_iso(self.created_at),
        }


class Project(db.Model):
    __tablename__ = 'projects'

    id = db.Column(db.String(20), primary_key=True)
    name = db.Column(db.String(200), nullable=False)
    description = db.Column(db.Text, nullable=False)
    department = db.Column(db.String(100), nullable=False)
    type = db.Column(db.String(50), nullable=False)
    status = db.Column(db.String(20), default='On-track')
    progress = db.Column(db.Integer, default=0)
    budget = db.Column(db.Float, nullable=False)
    location = db.Column(db.String(200), nullable=False)
    start_date = db.Column(db.Date, nullable=False)
    end_date = db.Column(db.Date, nullable=False)
    contractor_id = db.Column(db.String(20), db.ForeignKey('contractors.id'), nullable=False)
    delay_reason = db.Column(db.Text)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    updated_at = db.Column(db.DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    complaints = db.relationship('Complaint', backref='project', lazy=True)

    def to_dict(self):
        return {
            "id": self.id,
            "name": self.name,
            "description": self.description,
            "department": self.department,
            "type": self.type,
            "status": self.status,
            "progress": self.progress,
            "budget": self.budget,
            "location": self.location,
            "startDate": safe_iso(self.start_date),
            "endDate": safe_iso(self.end_date),
            "contractor": self.contractor.name if self.contractor else None,
            "contractorId": self.contractor_id,
            "delayReason": self.delay_reason,
            "createdAt": safe_iso(self.created_at),
            "updatedAt": safe_iso(self.updated_at),
        }


class Complaint(db.Model):
    __tablename__ = 'complaints'

    id = db.Column(db.String(20), primary_key=True)
    project_id = db.Column(db.String(20), db.ForeignKey('projects.id'), nullable=False)
    citizen_id = db.Column(db.Integer, db.ForeignKey('users.id'), nullable=False)
    category = db.Column(db.String(50), nullable=False)
    description = db.Column(db.Text, nullable=False)
    status = db.Column(db.String(20), default='Submitted')
    assigned_to = db.Column(db.String(20), db.ForeignKey('contractors.id'))
    resolution_notes = db.Column(db.Text)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    updated_at = db.Column(db.DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    def to_dict(self):
        return {
            "id": self.id,
            "projectId": self.project_id,
            "projectName": self.project.name if self.project else None,
            "citizenId": self.citizen_id,
            "category": self.category,
            "description": self.description,
            "status": self.status,
            "assignedTo": self.assigned_to,
            "resolutionNotes": self.resolution_notes,
            "createdAt": safe_iso(self.created_at),
            "updatedAt": safe_iso(self.updated_at),
        }

# ----------------------------------------------------------------------------
# ROUTES
# ----------------------------------------------------------------------------

@app.route("/api/projects", methods=["GET"])
def get_projects():
    projects = Project.query.order_by(Project.created_at.desc()).all()
    return jsonify({"projects": [p.to_dict() for p in projects]})

@app.route("/api/complaints", methods=["GET"])
def get_complaints():
    citizen_id = request.args.get("citizen_id")
    query = Complaint.query
    if citizen_id:
        query = query.filter_by(citizen_id=int(citizen_id))
    complaints = query.order_by(Complaint.created_at.desc()).all()
    return jsonify({"complaints": [c.to_dict() for c in complaints]})

@app.route("/api/complaints", methods=["POST"])
def create_complaint():
    data = request.get_json()
    complaint = Complaint(
        id=data["id"],
        project_id=data["project_id"],
        citizen_id=int(data["citizen_id"]),
        category=data["category"],
        description=data["description"],
    )
    db.session.add(complaint)
    db.session.commit()
    return jsonify(complaint.to_dict()), 201
@app.route('/api/contractors', methods=['GET', 'OPTIONS'])
def get_contractors():
    if request.method == 'OPTIONS':
        return '', 200

    contractors = Contractor.query.all()
    return jsonify({'contractors': [c.to_dict() for c in contractors]}), 200

@app.route("/api/health", methods=["GET"])
def health():
    return jsonify({"status": "healthy", "time": safe_iso(datetime.utcnow())})

@app.route("/api/admin/login", methods=["POST"])
def admin_login():
    data = request.get_json()

    if not data or not data.get("email") or not data.get("password"):
        return jsonify({"error": "Email and password required"}), 400

    user = User.query.filter_by(email=data["email"], role="admin").first()

    if not user or not user.check_password(data["password"]):
        return jsonify({"error": "Invalid admin credentials"}), 401

    return jsonify({
        "admin": {
            "id": user.id,
            "email": user.email,
            "role": user.role
        }
    }), 200

# ----------------------------------------------------------------------------
# INIT
# ----------------------------------------------------------------------------
def init_db():
    with app.app_context():
        db.create_all()
        
        if Contractor.query.count() == 0:
            db.session.add_all([
                Contractor(id="CON001", name="ABC Infra", email="abc@infra.com"),
                Contractor(id="CON002", name="XYZ Build", email="xyz@build.com"),
            ])
            admin = User(email="admin@test.com", role="admin")
            admin.set_password("admin@123")
            db.session.add(admin)
            db.session.commit()
            

if __name__ == "__main__":
    init_db()
 

    app.run(debug=True)
