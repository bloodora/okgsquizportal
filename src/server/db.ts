import Database from "better-sqlite3";
import path from "path";
import { fileURLToPath } from "url";
import bcrypt from "bcryptjs";
import { v4 as uuidv4 } from "uuid";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const dbPath = process.env.DATABASE_PATH || (process.env.NODE_ENV === "production" 
  ? path.join("/tmp", "database.sqlite")
  : path.join(process.cwd(), "database.sqlite"));
const db = new Database(dbPath);

// Enable WAL mode for better performance
db.pragma("journal_mode = WAL");
db.pragma("synchronous = NORMAL");
db.pragma("foreign_keys = ON");

export function initDB() {
  db.exec(`
    CREATE TABLE IF NOT EXISTS schools (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      address TEXT,
      contact TEXT,
      settings TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS classes (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      school_id TEXT,
      FOREIGN KEY (school_id) REFERENCES schools(id)
    );

    CREATE TABLE IF NOT EXISTS sections (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      class_id TEXT,
      FOREIGN KEY (class_id) REFERENCES classes(id)
    );

    CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY,
      full_name TEXT NOT NULL,
      email TEXT UNIQUE NOT NULL,
      password_hash TEXT NOT NULL,
      role TEXT CHECK(role IN ('super_admin', 'admin', 'teacher', 'student')) NOT NULL,
      school_id TEXT,
      class_id TEXT,
      section_id TEXT,
      phone TEXT,
      avatar TEXT,
      is_active INTEGER DEFAULT 1,
      created_by TEXT,
      last_login DATETIME,
      force_password_change INTEGER DEFAULT 1,
      profile_completed INTEGER DEFAULT 0,
      student_id TEXT,
      roll_number TEXT,
      registration_number TEXT,
      class TEXT,
      section TEXT,
      group_name TEXT,
      shift TEXT,
      gender TEXT,
      dob TEXT,
      blood_group TEXT,
      religion TEXT,
      nationality TEXT,
      parent_name TEXT,
      parent_phone TEXT,
      address TEXT,
      assigned_classes TEXT, -- JSON array for teachers
      assigned_subjects TEXT, -- JSON array for teachers
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (school_id) REFERENCES schools(id),
      FOREIGN KEY (class_id) REFERENCES classes(id),
      FOREIGN KEY (section_id) REFERENCES sections(id)
    );

    CREATE INDEX IF NOT EXISTS idx_users_email ON users(email);
    CREATE INDEX IF NOT EXISTS idx_users_school ON users(school_id);
    CREATE INDEX IF NOT EXISTS idx_users_role ON users(role);

    CREATE TABLE IF NOT EXISTS audit_logs (
      id TEXT PRIMARY KEY,
      user_id TEXT,
      action TEXT NOT NULL,
      details TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS subjects (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      class_id TEXT,
      FOREIGN KEY (class_id) REFERENCES classes(id)
    );

    CREATE TABLE IF NOT EXISTS exams (
      id TEXT PRIMARY KEY,
      title TEXT NOT NULL,
      description TEXT,
      subject_id TEXT,
      teacher_id TEXT,
      target_class_id TEXT,
      target_section_id TEXT,
      start_time DATETIME,
      end_time DATETIME,
      duration INTEGER,
      total_marks INTEGER,
      passing_marks INTEGER,
      negative_marking REAL DEFAULT 0,
      random_questions INTEGER DEFAULT 1,
      questions_to_attempt INTEGER,
      status TEXT CHECK(status IN ('published', 'closed')) DEFAULT 'published',
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (subject_id) REFERENCES subjects(id),
      FOREIGN KEY (teacher_id) REFERENCES users(id),
      FOREIGN KEY (target_class_id) REFERENCES classes(id),
      FOREIGN KEY (target_section_id) REFERENCES sections(id)
    );

    CREATE INDEX IF NOT EXISTS idx_exams_subject ON exams(subject_id);
    CREATE INDEX IF NOT EXISTS idx_exams_teacher ON exams(teacher_id);
    CREATE INDEX IF NOT EXISTS idx_exams_status ON exams(status);
    CREATE INDEX IF NOT EXISTS idx_exams_target_class ON exams(target_class_id);
    CREATE INDEX IF NOT EXISTS idx_exams_target_section ON exams(target_section_id);

    CREATE TABLE IF NOT EXISTS questions (
      id TEXT PRIMARY KEY,
      exam_id TEXT,
      question_text TEXT NOT NULL,
      question_type TEXT DEFAULT 'mcq',
      points INTEGER DEFAULT 1,
      explanation TEXT,
      image_url TEXT,
      audio_url TEXT,
      FOREIGN KEY (exam_id) REFERENCES exams(id)
    );

    CREATE INDEX IF NOT EXISTS idx_questions_exam ON questions(exam_id);

    CREATE TABLE IF NOT EXISTS options (
      id TEXT PRIMARY KEY,
      question_id TEXT,
      option_text TEXT NOT NULL,
      is_correct INTEGER DEFAULT 0,
      FOREIGN KEY (question_id) REFERENCES questions(id)
    );

    CREATE INDEX IF NOT EXISTS idx_options_question ON options(question_id);

    CREATE TABLE IF NOT EXISTS submissions (
      id TEXT PRIMARY KEY,
      user_id TEXT,
      exam_id TEXT,
      score REAL DEFAULT 0,
      started_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      submitted_at DATETIME,
      status TEXT DEFAULT 'ongoing',
      question_order TEXT, -- JSON array of question IDs
      option_order TEXT,   -- JSON object mapping question_id to array of option_ids
      FOREIGN KEY (user_id) REFERENCES users(id),
      FOREIGN KEY (exam_id) REFERENCES exams(id)
    );

    CREATE INDEX IF NOT EXISTS idx_submissions_user ON submissions(user_id);
    CREATE INDEX IF NOT EXISTS idx_submissions_exam ON submissions(exam_id);

    CREATE TABLE IF NOT EXISTS answers (
      submission_id TEXT,
      question_id TEXT,
      selected_option_id TEXT,
      PRIMARY KEY (submission_id, question_id),
      FOREIGN KEY (submission_id) REFERENCES submissions(id),
      FOREIGN KEY (question_id) REFERENCES questions(id)
    );

    CREATE TABLE IF NOT EXISTS notices (
      id TEXT PRIMARY KEY,
      school_id TEXT,
      title TEXT NOT NULL,
      content TEXT,
      target_role TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (school_id) REFERENCES schools(id)
    );

    CREATE TABLE IF NOT EXISTS achievements (
      id TEXT PRIMARY KEY,
      user_id TEXT,
      title TEXT NOT NULL,
      description TEXT,
      badge_url TEXT,
      earned_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (user_id) REFERENCES users(id)
    );

    CREATE TABLE IF NOT EXISTS home_slides (
      id TEXT PRIMARY KEY,
      title TEXT,
      description TEXT,
      image_url TEXT NOT NULL,
      link_url TEXT,
      display_order INTEGER DEFAULT 0,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS site_settings (
      key TEXT PRIMARY KEY,
      value TEXT
    );

    CREATE TABLE IF NOT EXISTS password_resets (
      email TEXT PRIMARY KEY,
      otp TEXT NOT NULL,
      expires_at DATETIME NOT NULL,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );
  `);

  // Handle migrations for unified column names if table already exists
  const tableInfo = db.prepare("PRAGMA table_info(users)").all() as any[];
  const columns = tableInfo.map(col => col.name);
  
  if (columns.includes('name') && !columns.includes('full_name')) {
    db.exec("ALTER TABLE users RENAME COLUMN name TO full_name;");
  }
  if (columns.includes('password') && !columns.includes('password_hash')) {
    db.exec("ALTER TABLE users RENAME COLUMN password TO password_hash;");
  }
  if (!columns.includes('profile_completed')) {
    db.exec("ALTER TABLE users ADD COLUMN profile_completed INTEGER DEFAULT 0;");
  }

  const studentCols = [
    'student_id', 'roll_number', 'registration_number', 'class', 'section', 
    'group_name', 'shift', 'gender', 'dob', 'blood_group', 'religion', 
    'nationality', 'parent_name', 'parent_phone', 'address'
  ];

  studentCols.forEach(col => {
    if (!columns.includes(col)) {
      db.exec(`ALTER TABLE users ADD COLUMN ${col} TEXT;`);
    }
  });

  if (!columns.includes('assigned_classes')) {
    db.exec("ALTER TABLE users ADD COLUMN assigned_classes TEXT;");
  }
  if (!columns.includes('assigned_subjects')) {
    db.exec("ALTER TABLE users ADD COLUMN assigned_subjects TEXT;");
  }

  // Migrations for exams
  const examInfo = db.prepare("PRAGMA table_info(exams)").all() as any[];
  const examCols = examInfo.map(col => col.name);
  if (!examCols.includes('questions_to_attempt')) {
    db.exec("ALTER TABLE exams ADD COLUMN questions_to_attempt INTEGER;");
  }
  if (!examCols.includes('target_class_id')) {
    db.exec("ALTER TABLE exams ADD COLUMN target_class_id TEXT;");
  }
  if (!examCols.includes('target_section_id')) {
    db.exec("ALTER TABLE exams ADD COLUMN target_section_id TEXT;");
  }

  // Migrations for submissions
  const subInfo = db.prepare("PRAGMA table_info(submissions)").all() as any[];
  const subCols = subInfo.map(col => col.name);
  if (!subCols.includes('question_order')) {
    db.exec("ALTER TABLE submissions ADD COLUMN question_order TEXT;");
  }
  if (!subCols.includes('option_order')) {
    db.exec("ALTER TABLE submissions ADD COLUMN option_order TEXT;");
  }

  // Migrations for report cards
  db.exec(`
    CREATE TABLE IF NOT EXISTS report_cards (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL,
      period TEXT NOT NULL,
      year INTEGER NOT NULL,
      total_marks INTEGER,
      obtained_marks INTEGER,
      gpa REAL,
      grade TEXT,
      comments TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (user_id) REFERENCES users(id)
    );

    CREATE TABLE IF NOT EXISTS report_card_items (
      id TEXT PRIMARY KEY,
      report_card_id TEXT NOT NULL,
      subject_name TEXT NOT NULL,
      full_marks INTEGER NOT NULL,
      obtained_marks INTEGER,
      gp REAL,
      grade TEXT,
      FOREIGN KEY (report_card_id) REFERENCES report_cards(id)
    );
  `);

  const superAdminEmail = 'okgs2003@gmail.com';
  const superAdminId = 'super-admin-001';
  const superAdmin = db.prepare("SELECT * FROM users WHERE email = ? OR id = ?").get(superAdminEmail, superAdminId);
  
  if (!superAdmin) {
    const hashedPassword = bcrypt.hashSync("okgs@2003#oks@", 10);
    db.prepare(`
      INSERT INTO users (id, full_name, email, password_hash, role, force_password_change)
      VALUES (?, ?, ?, ?, ?, ?)
    `).run(superAdminId, "OKGS Super Admin", superAdminEmail, hashedPassword, "super_admin", 0);
    console.log(`Super Admin seeded: ${superAdminEmail}`);
  }

  // Seed Default Admin if not exists
  const defaultAdminEmail = 'omerkgschool@gmail.com';
  const defaultAdminId = 'admin-001';
  const admin = db.prepare("SELECT * FROM users WHERE email = ? OR id = ?").get(defaultAdminEmail, defaultAdminId);
  
  if (!admin) {
    const hashedPassword = bcrypt.hashSync("okgs@2003#oks@", 10);
    db.prepare(`
      INSERT INTO users (id, full_name, email, password_hash, role, force_password_change)
      VALUES (?, ?, ?, ?, ?, ?)
    `).run(defaultAdminId, "Institutional Administrator", defaultAdminEmail, hashedPassword, "admin", 1);
    console.log(`Default Admin seeded: ${defaultAdminEmail}`);
  }

  // Seed Requested Classes
  const requestedClasses = ['Play', 'Nursery', 'Class 1', 'Class 2', 'Class 3', 'Class 4', 'Class 5', 'Class 6', 'Class 7', 'Class 8', 'Class 9', 'Class 10'];
  const checkClasses = db.prepare("SELECT COUNT(*) as count FROM classes").get() as { count: number };
  if (checkClasses.count === 0) {
    const insertClass = db.prepare("INSERT INTO classes (id, name) VALUES (?, ?)");
    requestedClasses.forEach(name => {
      insertClass.run(uuidv4(), name);
    });
    console.log("Requested classes seeded");
  }

  // Seed Requested Sections for all classes
  const requestedSections = ['Uranus', 'Neptune', 'Mercury', 'Venus', 'Jupiter', 'Galaxy'];
  const classes = db.prepare("SELECT id FROM classes").all() as { id: string }[];
  const insertSection = db.prepare("INSERT INTO sections (id, name, class_id) VALUES (?, ?, ?)");
  const checkSectionExists = db.prepare("SELECT id FROM sections WHERE name = ? AND class_id = ?");

  classes.forEach(c => {
    requestedSections.forEach(sectionName => {
      const exists = checkSectionExists.get(sectionName, c.id);
      if (!exists) {
        insertSection.run(uuidv4(), sectionName, c.id);
      }
    });
  });
  console.log("Requested sections verified/seeded for all classes");

  // Seed Default Subjects
  const subjects = ['Mathematics', 'Science', 'English', 'Computer Science', 'History'];
  const checkSubject = db.prepare("SELECT * FROM subjects LIMIT 1").get();
  if (!checkSubject) {
    const insertSubject = db.prepare("INSERT INTO subjects (id, name) VALUES (?, ?)");
    subjects.forEach(name => {
      insertSubject.run(uuidv4(), name);
    });
    console.log("Default subjects seeded");
  }

  // Seed default settings
  const checkSettings = db.prepare("SELECT COUNT(*) as count FROM site_settings").get() as { count: number };
  if (checkSettings.count === 0) {
    const insertSetting = db.prepare("INSERT INTO site_settings (key, value) VALUES (?, ?)");
    insertSetting.run("school_name", "Omar Kindergarten School");
    insertSetting.run("school_logo", "https://omarkgschool.com/backend/public/assets/upload_images/logo/429756_911278.png");
    insertSetting.run("school_video", "https://www.youtube.com/embed/dQw4w9WgXcQ");
    insertSetting.run("school_map", `<iframe src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3614.086019148163!2d89.16588437515895!3d25.065073477796233!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x39fcf220f806c9f5%3A0xa9b0e8fcbd0e8b97!2sOmar%20Kindergarten%20School!5e0!3m2!1sen!2sbd!4v1778910894672!5m2!1sen!2sbd" width="600" height="450" style="border:0;" allowfullscreen="" loading="lazy" referrerpolicy="no-referrer-when-downgrade"></iframe>`);
    insertSetting.run("school_phone", "+880 1234 567890");
    insertSetting.run("school_email", "okgs2003@gmail.com");
    insertSetting.run("footer_text", "Omar Kindergarten School: Lighting the path of knowledge since 2003.");
    console.log("Default site settings seeded");
  }

  // Seed default slides
  const checkSlides = db.prepare("SELECT COUNT(*) as count FROM home_slides").get() as { count: number };
  if (checkSlides.count === 0) {
    const insertSlide = db.prepare("INSERT INTO home_slides (id, title, description, image_url, display_order) VALUES (?, ?, ?, ?, ?)");
    insertSlide.run(uuidv4(), "Welcome to OKGS", "Empowering young minds through quality education and interactive learning.", "https://images.unsplash.com/photo-1503676260728-1c00da094a0b?auto=format&fit=crop&q=80&w=2000", 1);
    insertSlide.run(uuidv4(), "Innovative Learning", "Combining traditional values with modern technology for better results.", "https://images.unsplash.com/photo-1509062522246-3755977927d7?auto=format&fit=crop&q=80&w=2000", 2);
    console.log("Default home slides seeded");
  }

  // Final cleanup: Ensure all "" IDs are converted to NULL for FK compatibility
  db.exec("UPDATE users SET class_id = NULL WHERE class_id = '';");
  db.exec("UPDATE users SET section_id = NULL WHERE section_id = '';");
  db.exec("UPDATE users SET school_id = NULL WHERE school_id = '';");
  db.exec("UPDATE exams SET target_class_id = NULL WHERE target_class_id = '';");
  db.exec("UPDATE exams SET target_section_id = NULL WHERE target_section_id = '';");
  db.exec("UPDATE exams SET subject_id = NULL WHERE subject_id = '';");
  db.exec("UPDATE subjects SET class_id = NULL WHERE class_id = '';");
  db.exec("UPDATE sections SET class_id = NULL WHERE class_id = '';");
}

export default db;
