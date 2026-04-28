from flask import Flask, request, jsonify, session, send_file, send_from_directory
from flask_sqlalchemy import SQLAlchemy
from flask_cors import CORS
from werkzeug.security import generate_password_hash, check_password_hash
from werkzeug.utils import secure_filename
from datetime import datetime, date, timedelta
from functools import wraps
from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer, Table, TableStyle
from reportlab.lib.styles import getSampleStyleSheet
from reportlab.lib.pagesizes import A4
from reportlab.lib import colors
from sqlalchemy import func, extract
import os
import io
import uuid

app = Flask(__name__)

# Upload folder config
UPLOAD_FOLDER = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'uploads')
os.makedirs(UPLOAD_FOLDER, exist_ok=True)
ALLOWED_EXTENSIONS = {'png', 'jpg', 'jpeg', 'gif', 'webp'}

# CONFIG
app.config['SECRET_KEY'] = 'secret123'
app.config['SQLALCHEMY_DATABASE_URI'] = 'mysql+pymysql://root:root@localhost/mlms'
app.config['SQLALCHEMY_TRACK_MODIFICATIONS'] = False
app.config['SESSION_COOKIE_SAMESITE'] = 'Lax'
app.config['SESSION_COOKIE_SECURE'] = False

db = SQLAlchemy(app)
CORS(app, supports_credentials=True, origins=["http://localhost:5173"])

# -------------------- MODELS --------------------

class User(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    username = db.Column(db.String(100), unique=True)
    password = db.Column(db.String(200))
    dark_mode = db.Column(db.Boolean, default=False)
    budget = db.Column(db.Float, default=0)
    profile_image = db.Column(db.String(300), default=None)


class Expense(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer)
    amount = db.Column(db.Float)
    category = db.Column(db.String(50))
    notes = db.Column(db.String(200))
    date = db.Column(db.Date, default=date.today)


class TimeLog(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer)
    work_hours = db.Column(db.Float)
    study_hours = db.Column(db.Float)
    gym_hours = db.Column(db.Float)
    other_hours = db.Column(db.Float)
    date = db.Column(db.Date, default=date.today)


class Meal(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer)
    morning = db.Column(db.Boolean)
    afternoon = db.Column(db.Boolean)
    night = db.Column(db.Boolean)
    date = db.Column(db.Date, default=date.today)


class Task(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer)
    task_name = db.Column(db.String(100))
    status = db.Column(db.String(20))
    date = db.Column(db.Date, default=date.today)


# -------------------- AUTH DECORATOR --------------------

def login_required(f):
    @wraps(f)
    def wrapper(*args, **kwargs):
        if 'user_id' not in session:
            return jsonify({"error": "Unauthorized"}), 401
        return f(*args, **kwargs)
    return wrapper


# -------------------- AUTH ROUTES --------------------

def allowed_file(filename):
    return '.' in filename and filename.rsplit('.', 1)[1].lower() in ALLOWED_EXTENSIONS


@app.route('/register', methods=['POST'])
def register():
    # Support both JSON and multipart form data
    if request.content_type and 'multipart/form-data' in request.content_type:
        username = request.form.get('username')
        password = request.form.get('password')
        image_file = request.files.get('profile_image')
    else:
        data = request.json or {}
        username = data.get('username')
        password = data.get('password')
        image_file = None

    if not username or not password:
        return jsonify({"error": "Username and password required"}), 400

    existing = User.query.filter_by(username=username).first()
    if existing:
        return jsonify({"error": "Username already exists"}), 409

    # Handle profile image
    image_filename = None
    if image_file and allowed_file(image_file.filename):
        ext = image_file.filename.rsplit('.', 1)[1].lower()
        image_filename = f"{uuid.uuid4().hex}.{ext}"
        image_file.save(os.path.join(UPLOAD_FOLDER, image_filename))

    hashed = generate_password_hash(password)
    user = User(username=username, password=hashed, profile_image=image_filename)
    db.session.add(user)
    db.session.commit()

    return jsonify({"message": "User created"})


@app.route('/login', methods=['POST'])
def login():
    data = request.json
    user = User.query.filter_by(username=data['username']).first()

    if user and check_password_hash(user.password, data['password']):
        session['user_id'] = user.id
        return jsonify({
            "message": "Login success",
            "user": {
                "id": user.id,
                "username": user.username,
                "dark_mode": user.dark_mode,
                "budget": user.budget,
                "profile_image": user.profile_image
            }
        })

    return jsonify({"error": "Invalid credentials"}), 401


@app.route('/logout', methods=['POST'])
def logout():
    session.clear()
    return jsonify({"message": "Logged out"})


@app.route('/auth/me')
def auth_me():
    if 'user_id' not in session:
        return jsonify({"error": "Unauthorized"}), 401
    user = User.query.get(session['user_id'])
    return jsonify({
        "id": user.id,
        "username": user.username,
        "dark_mode": user.dark_mode,
        "budget": user.budget,
        "profile_image": user.profile_image
    })


@app.route('/auth/profile', methods=['PUT'])
@login_required
def update_profile():
    data = request.json
    user = User.query.get(session['user_id'])
    if 'budget' in data:
        user.budget = data['budget']
    if 'dark_mode' in data:
        user.dark_mode = data['dark_mode']
    db.session.commit()
    return jsonify({
        "message": "Profile updated",
        "user": {
            "id": user.id,
            "username": user.username,
            "dark_mode": user.dark_mode,
            "budget": user.budget,
            "profile_image": user.profile_image
        }
    })


@app.route('/uploads/<filename>')
def serve_upload(filename):
    return send_from_directory(UPLOAD_FOLDER, filename)


# -------------------- EXPENSE --------------------

@app.route('/expenses', methods=['POST'])
@login_required
def add_expense():
    data = request.json
    expense = Expense(
        user_id=session['user_id'],
        amount=data['amount'],
        category=data['category'],
        notes=data.get('notes', ''),
        date=datetime.strptime(data['date'], '%Y-%m-%d').date() if data.get('date') else date.today()
    )
    db.session.add(expense)
    db.session.commit()
    return jsonify({"message": "Expense added", "id": expense.id})


@app.route('/expenses/today')
@login_required
def today_expense():
    today = date.today()
    expenses = Expense.query.filter_by(user_id=session['user_id'], date=today).all()
    return jsonify([{
        "id": e.id,
        "amount": e.amount,
        "category": e.category,
        "notes": e.notes,
        "date": e.date.isoformat()
    } for e in expenses])


@app.route('/expenses/month')
@login_required
def month_expense():
    now = datetime.now()
    expenses = Expense.query.filter(
        Expense.user_id == session['user_id'],
        extract('month', Expense.date) == now.month,
        extract('year', Expense.date) == now.year
    ).all()
    total = sum(e.amount for e in expenses)
    return jsonify({
        "total": total,
        "count": len(expenses),
        "expenses": [{
            "id": e.id,
            "amount": e.amount,
            "category": e.category,
            "notes": e.notes,
            "date": e.date.isoformat()
        } for e in expenses]
    })


@app.route('/expenses/category-summary')
@login_required
def category_summary():
    now = datetime.now()
    results = db.session.query(
        Expense.category,
        func.sum(Expense.amount).label('total')
    ).filter(
        Expense.user_id == session['user_id'],
        extract('month', Expense.date) == now.month,
        extract('year', Expense.date) == now.year
    ).group_by(Expense.category).all()

    return jsonify([{"category": r.category, "total": float(r.total)} for r in results])


@app.route('/expenses/daily-summary')
@login_required
def daily_summary():
    now = datetime.now()
    results = db.session.query(
        Expense.date,
        func.sum(Expense.amount).label('total')
    ).filter(
        Expense.user_id == session['user_id'],
        extract('month', Expense.date) == now.month,
        extract('year', Expense.date) == now.year
    ).group_by(Expense.date).order_by(Expense.date).all()

    return jsonify([{"date": r.date.isoformat(), "total": float(r.total)} for r in results])


@app.route('/expenses/<int:expense_id>', methods=['DELETE'])
@login_required
def delete_expense(expense_id):
    expense = Expense.query.filter_by(id=expense_id, user_id=session['user_id']).first()
    if not expense:
        return jsonify({"error": "Expense not found"}), 404
    db.session.delete(expense)
    db.session.commit()
    return jsonify({"message": "Expense deleted"})


# -------------------- TIME --------------------

@app.route('/time-log', methods=['POST'])
@login_required
def add_time():
    data = request.json
    target_date = datetime.strptime(data['date'], '%Y-%m-%d').date() if data.get('date') else date.today()
    # Upsert: update if exists for this date
    log = TimeLog.query.filter_by(user_id=session['user_id'], date=target_date).first()
    if log:
        log.work_hours = data.get('work', log.work_hours)
        log.study_hours = data.get('study', log.study_hours)
        log.gym_hours = data.get('gym', log.gym_hours)
        log.other_hours = data.get('other', log.other_hours)
    else:
        log = TimeLog(
            user_id=session['user_id'],
            work_hours=data.get('work', 0),
            study_hours=data.get('study', 0),
            gym_hours=data.get('gym', 0),
            other_hours=data.get('other', 0),
            date=target_date
        )
        db.session.add(log)
    db.session.commit()
    return jsonify({"message": "Time logged"})


@app.route('/time-log/today')
@login_required
def today_time():
    log = TimeLog.query.filter_by(user_id=session['user_id'], date=date.today()).first()
    return jsonify({
        "work": log.work_hours if log else 0,
        "study": log.study_hours if log else 0,
        "gym": log.gym_hours if log else 0,
        "other": log.other_hours if log else 0
    })


@app.route('/time-log/weekly')
@login_required
def weekly_time():
    today = date.today()
    week_ago = today - timedelta(days=6)
    logs = TimeLog.query.filter(
        TimeLog.user_id == session['user_id'],
        TimeLog.date >= week_ago,
        TimeLog.date <= today
    ).order_by(TimeLog.date).all()

    return jsonify([{
        "date": l.date.isoformat(),
        "work": l.work_hours or 0,
        "study": l.study_hours or 0,
        "gym": l.gym_hours or 0,
        "other": l.other_hours or 0
    } for l in logs])


# -------------------- MEALS --------------------

@app.route('/meals', methods=['POST'])
@login_required
def meals():
    data = request.json
    target_date = datetime.strptime(data['date'], '%Y-%m-%d').date() if data.get('date') else date.today()
    # Upsert
    meal = Meal.query.filter_by(user_id=session['user_id'], date=target_date).first()
    if meal:
        meal.morning = data.get('morning', meal.morning)
        meal.afternoon = data.get('afternoon', meal.afternoon)
        meal.night = data.get('night', meal.night)
    else:
        meal = Meal(
            user_id=session['user_id'],
            morning=data.get('morning', False),
            afternoon=data.get('afternoon', False),
            night=data.get('night', False),
            date=target_date
        )
        db.session.add(meal)
    db.session.commit()
    return jsonify({"message": "Meals saved"})


@app.route('/meals/today')
@login_required
def meals_today():
    meal = Meal.query.filter_by(user_id=session['user_id'], date=date.today()).first()
    return jsonify({
        "morning": meal.morning if meal else False,
        "afternoon": meal.afternoon if meal else False,
        "night": meal.night if meal else False
    })


# -------------------- TASKS --------------------

@app.route('/tasks', methods=['POST'])
@login_required
def add_task():
    data = request.json
    if data.get('id'):
        # Update existing task
        task = Task.query.filter_by(id=data['id'], user_id=session['user_id']).first()
        if task:
            task.task_name = data.get('name', task.task_name)
            task.status = data.get('status', task.status)
            db.session.commit()
            return jsonify({"message": "Task updated"})
        return jsonify({"error": "Task not found"}), 404
    else:
        task = Task(
            user_id=session['user_id'],
            task_name=data['name'],
            status=data.get('status', 'not done'),
            date=datetime.strptime(data['date'], '%Y-%m-%d').date() if data.get('date') else date.today()
        )
        db.session.add(task)
        db.session.commit()
        return jsonify({"message": "Task saved", "id": task.id})


@app.route('/tasks/today')
@login_required
def tasks_today():
    tasks = Task.query.filter_by(user_id=session['user_id'], date=date.today()).all()
    return jsonify([{
        "id": t.id,
        "name": t.task_name,
        "status": t.status,
        "date": t.date.isoformat()
    } for t in tasks])


@app.route('/tasks/<int:task_id>', methods=['DELETE'])
@login_required
def delete_task(task_id):
    task = Task.query.filter_by(id=task_id, user_id=session['user_id']).first()
    if not task:
        return jsonify({"error": "Task not found"}), 404
    db.session.delete(task)
    db.session.commit()
    return jsonify({"message": "Task deleted"})


@app.route('/tasks/completion')
@login_required
def completion():
    tasks = Task.query.filter_by(user_id=session['user_id'], date=date.today()).all()
    if not tasks:
        return jsonify({"completion": 0, "total": 0, "done": 0})

    done = len([t for t in tasks if t.status == 'done'])
    percent = (done / len(tasks)) * 100
    return jsonify({"completion": round(percent, 1), "total": len(tasks), "done": done})


# -------------------- DASHBOARD --------------------

@app.route('/dashboard')
@login_required
def dashboard():
    uid = session['user_id']
    today_date = date.today()
    now = datetime.now()

    # Expenses
    today_exp = db.session.query(func.sum(Expense.amount)).filter_by(user_id=uid, date=today_date).scalar() or 0
    month_exp = db.session.query(func.sum(Expense.amount)).filter(
        Expense.user_id == uid,
        extract('month', Expense.date) == now.month,
        extract('year', Expense.date) == now.year
    ).scalar() or 0

    user = User.query.get(uid)
    remaining = (user.budget or 0) - month_exp

    # Time log
    time_log = TimeLog.query.filter_by(user_id=uid, date=today_date).first()

    # Task completion
    tasks = Task.query.filter_by(user_id=uid, date=today_date).all()
    task_total = len(tasks)
    task_done = len([t for t in tasks if t.status == 'done'])
    task_completion = round((task_done / task_total) * 100, 1) if task_total > 0 else 0

    # Meals
    meal = Meal.query.filter_by(user_id=uid, date=today_date).first()

    return jsonify({
        "today_expense": float(today_exp),
        "monthly_expense": float(month_exp),
        "remaining_balance": float(remaining),
        "budget": float(user.budget or 0),
        "time": {
            "work": time_log.work_hours if time_log else 0,
            "study": time_log.study_hours if time_log else 0,
            "gym": time_log.gym_hours if time_log else 0,
            "other": time_log.other_hours if time_log else 0
        },
        "tasks": {
            "completion": task_completion,
            "total": task_total,
            "done": task_done
        },
        "meals": {
            "morning": meal.morning if meal else False,
            "afternoon": meal.afternoon if meal else False,
            "night": meal.night if meal else False
        }
    })


# -------------------- NOTIFICATION --------------------

@app.route('/notifications/check')
@login_required
def notify():
    messages = []
    uid = session['user_id']
    today_date = date.today()

    if not Expense.query.filter_by(user_id=uid, date=today_date).first():
        messages.append("You didn't log today's expense")
    if not TimeLog.query.filter_by(user_id=uid, date=today_date).first():
        messages.append("You didn't log today's time")
    if not Meal.query.filter_by(user_id=uid, date=today_date).first():
        messages.append("You didn't log today's meals")
    if not Task.query.filter_by(user_id=uid, date=today_date).first():
        messages.append("You haven't added any tasks today")

    return jsonify({"messages": messages, "has_alerts": len(messages) > 0})


# -------------------- MONTHLY ANALYSIS --------------------

@app.route('/analysis/monthly')
@login_required
def monthly_analysis():
    uid = session['user_id']
    now = datetime.now()
    month = now.month
    year = now.year

    # Total expense
    total_expense = db.session.query(func.sum(Expense.amount)).filter(
        Expense.user_id == uid,
        extract('month', Expense.date) == month,
        extract('year', Expense.date) == year
    ).scalar() or 0

    user = User.query.get(uid)
    remaining = (user.budget or 0) - total_expense

    # Category breakdown
    categories = db.session.query(
        Expense.category,
        func.sum(Expense.amount).label('total')
    ).filter(
        Expense.user_id == uid,
        extract('month', Expense.date) == month,
        extract('year', Expense.date) == year
    ).group_by(Expense.category).all()

    # Task stats
    all_tasks = Task.query.filter(
        Task.user_id == uid,
        extract('month', Task.date) == month,
        extract('year', Task.date) == year
    ).all()
    total_tasks = len(all_tasks)
    done_tasks = len([t for t in all_tasks if t.status == 'done'])
    task_rate = (done_tasks / total_tasks * 100) if total_tasks > 0 else 0

    # Time logs stats
    time_logs = TimeLog.query.filter(
        TimeLog.user_id == uid,
        extract('month', TimeLog.date) == month,
        extract('year', TimeLog.date) == year
    ).all()
    total_work = sum(l.work_hours or 0 for l in time_logs)
    total_study = sum(l.study_hours or 0 for l in time_logs)
    total_gym = sum(l.gym_hours or 0 for l in time_logs)
    productive_hours = total_work + total_study + total_gym
    days_in_month = now.day
    target_hours = days_in_month * 8
    time_rate = min((productive_hours / target_hours * 100), 100) if target_hours > 0 else 0

    # Meal consistency
    meals_logged = Meal.query.filter(
        Meal.user_id == uid,
        extract('month', Meal.date) == month,
        extract('year', Meal.date) == year
    ).count()
    meal_rate = (meals_logged / days_in_month * 100) if days_in_month > 0 else 0

    # Productivity score
    productivity = round(task_rate * 0.4 + time_rate * 0.4 + meal_rate * 0.2, 1)

    # Consistency: days with at least one entry
    expense_dates = set(e.date for e in Expense.query.filter(
        Expense.user_id == uid,
        extract('month', Expense.date) == month
    ).all())
    time_dates = set(l.date for l in time_logs)
    meal_dates = set(m.date for m in Meal.query.filter(
        Meal.user_id == uid,
        extract('month', Meal.date) == month
    ).all())
    all_active_dates = expense_dates | time_dates | meal_dates
    consistency = round(len(all_active_dates) / days_in_month * 100, 1) if days_in_month > 0 else 0

    return jsonify({
        "total_expense": float(total_expense),
        "remaining_balance": float(remaining),
        "budget": float(user.budget or 0),
        "category_breakdown": [{"category": c.category, "total": float(c.total)} for c in categories],
        "productivity_score": productivity,
        "consistency": consistency,
        "tasks": {"total": total_tasks, "done": done_tasks, "rate": round(task_rate, 1)},
        "time": {
            "work": round(total_work, 1),
            "study": round(total_study, 1),
            "gym": round(total_gym, 1),
            "productive_hours": round(productive_hours, 1)
        },
        "meals_logged": meals_logged,
        "days_tracked": len(all_active_dates)
    })


# -------------------- PDF EXPORT --------------------

@app.route('/export/pdf')
@login_required
def export_pdf():
    uid = session['user_id']
    now = datetime.now()
    buffer = io.BytesIO()

    doc = SimpleDocTemplate(buffer, pagesize=A4)
    styles = getSampleStyleSheet()
    content = []

    content.append(Paragraph("MLMS Monthly Report", styles['Title']))
    content.append(Paragraph(f"Generated: {now.strftime('%B %Y')}", styles['Normal']))
    content.append(Spacer(1, 20))

    # Expenses table
    expenses = Expense.query.filter(
        Expense.user_id == uid,
        extract('month', Expense.date) == now.month,
        extract('year', Expense.date) == now.year
    ).order_by(Expense.date).all()

    content.append(Paragraph("Expenses", styles['Heading2']))
    if expenses:
        data = [['Date', 'Category', 'Amount', 'Notes']]
        for e in expenses:
            data.append([str(e.date), e.category, f"₹{e.amount:.2f}", e.notes or ''])
        total = sum(e.amount for e in expenses)
        data.append(['', 'Total', f"₹{total:.2f}", ''])
        t = Table(data, colWidths=[80, 100, 80, 180])
        t.setStyle(TableStyle([
            ('BACKGROUND', (0, 0), (-1, 0), colors.HexColor('#6366f1')),
            ('TEXTCOLOR', (0, 0), (-1, 0), colors.white),
            ('GRID', (0, 0), (-1, -1), 0.5, colors.grey),
            ('FONTSIZE', (0, 0), (-1, -1), 9),
            ('BACKGROUND', (0, -1), (-1, -1), colors.HexColor('#e0e7ff')),
        ]))
        content.append(t)
    else:
        content.append(Paragraph("No expenses recorded.", styles['Normal']))

    content.append(Spacer(1, 20))

    # Time logs
    content.append(Paragraph("Time Logs", styles['Heading2']))
    time_logs = TimeLog.query.filter(
        TimeLog.user_id == uid,
        extract('month', TimeLog.date) == now.month,
        extract('year', TimeLog.date) == now.year
    ).order_by(TimeLog.date).all()

    if time_logs:
        data = [['Date', 'Work', 'Study', 'Gym', 'Other']]
        for l in time_logs:
            data.append([str(l.date), f"{l.work_hours}h", f"{l.study_hours}h", f"{l.gym_hours}h", f"{l.other_hours}h"])
        t = Table(data, colWidths=[80, 80, 80, 80, 80])
        t.setStyle(TableStyle([
            ('BACKGROUND', (0, 0), (-1, 0), colors.HexColor('#6366f1')),
            ('TEXTCOLOR', (0, 0), (-1, 0), colors.white),
            ('GRID', (0, 0), (-1, -1), 0.5, colors.grey),
            ('FONTSIZE', (0, 0), (-1, -1), 9),
        ]))
        content.append(t)
    else:
        content.append(Paragraph("No time logs recorded.", styles['Normal']))

    content.append(Spacer(1, 20))

    # Tasks
    content.append(Paragraph("Tasks Summary", styles['Heading2']))
    tasks = Task.query.filter(
        Task.user_id == uid,
        extract('month', Task.date) == now.month,
        extract('year', Task.date) == now.year
    ).all()
    total_tasks = len(tasks)
    done_tasks = len([t for t in tasks if t.status == 'done'])
    content.append(Paragraph(f"Total Tasks: {total_tasks} | Completed: {done_tasks} | Rate: {round(done_tasks/total_tasks*100,1) if total_tasks else 0}%", styles['Normal']))

    doc.build(content)
    buffer.seek(0)

    return send_file(
        buffer,
        as_attachment=True,
        download_name=f"MLMS_Report_{now.strftime('%B_%Y')}.pdf",
        mimetype='application/pdf'
    )


# -------------------- RUN --------------------

if __name__ == '__main__':
    with app.app_context():
        db.create_all()  # AUTO CREATE TABLES
        # Add profile_image column if table already existed
        try:
            db.session.execute(db.text("ALTER TABLE user ADD COLUMN profile_image VARCHAR(300) DEFAULT NULL"))
            db.session.commit()
            print("Added profile_image column to user table")
        except Exception:
            db.session.rollback()  # Column already exists

    app.run(debug=True)
