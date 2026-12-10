const express = require("express");
const cors = require("cors");
const fs = require("fs");
const path = require("path");
const crypto = require("crypto");

const app = express();
const PORT = process.env.PORT || 3000;
const DB_PATH = path.join(__dirname, "db.json");
const TOKEN_SECRET = process.env.CE1_TOKEN_SECRET || "jobvault_ce1_local_secret_2026";

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Static assets & HTML pages
app.use("/css", express.static(path.join(__dirname, "css")));
app.use("/js", express.static(path.join(__dirname, "js")));
app.use("/assets", express.static(path.join(__dirname, "assets")));
app.use("/html", express.static(path.join(__dirname, "html")));

app.get("/", (req, res) => {
  res.redirect("/html/index.html");
});

// ------------------------------
// JSON File Storage Helpers
// ------------------------------
function readDB() {
  try {
    if (!fs.existsSync(DB_PATH)) {
      const initial = { users: [], applications: [], resumes: [] };
      fs.writeFileSync(DB_PATH, JSON.stringify(initial, null, 2));
      return initial;
    }
    const raw = fs.readFileSync(DB_PATH, "utf8");
    const parsed = JSON.parse(raw || "{}");
    return {
      users: Array.isArray(parsed.users) ? parsed.users : [],
      applications: Array.isArray(parsed.applications) ? parsed.applications : [],
      resumes: Array.isArray(parsed.resumes) ? parsed.resumes : []
    };
  } catch (error) {
    console.error("Failed to read db.json:", error);
    return { users: [], applications: [], resumes: [] };
  }
}

function writeDB(data) {
  fs.writeFileSync(DB_PATH, JSON.stringify(data, null, 2));
}

function generateId(prefix = "id") {
  return `${prefix}_${crypto.randomBytes(6).toString("hex")}`;
}

// ------------------------------
// Password & Token Helpers
// ------------------------------
function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString("hex");
  const hash = crypto.scryptSync(password, salt, 64).toString("hex");
  return `scrypt:${salt}:${hash}`;
}

function verifyPassword(password, stored) {
  if (!stored) return false;
  if (stored.startsWith("scrypt:")) {
    const [, salt, originalHash] = stored.split(":");
    const hashBuffer = crypto.scryptSync(password, salt, 64);
    const originalBuffer = Buffer.from(originalHash, "hex");
    if (hashBuffer.length !== originalBuffer.length) return false;
    return crypto.timingSafeEqual(hashBuffer, originalBuffer);
  }
  // Support existing plain-text seed accounts in db.json
  return password === stored;
}

function signToken(userId) {
  const payload = Buffer.from(
    JSON.stringify({
      userId,
      exp: Date.now() + 7 * 24 * 60 * 60 * 1000
    })
  ).toString("base64url");

  const signature = crypto
    .createHmac("sha256", TOKEN_SECRET)
    .update(payload)
    .digest("base64url");

  return `${payload}.${signature}`;
}

function verifyToken(token) {
  if (!token || !token.includes(".")) return null;
  const [payload, signature] = token.split(".");
  const expectedSig = crypto
    .createHmac("sha256", TOKEN_SECRET)
    .update(payload)
    .digest("base64url");

  const sigBuf = Buffer.from(signature);
  const expectedBuf = Buffer.from(expectedSig);
  if (sigBuf.length !== expectedBuf.length) return null;
  if (!crypto.timingSafeEqual(sigBuf, expectedBuf)) return null;

  try {
    const decoded = JSON.parse(Buffer.from(payload, "base64url").toString("utf8"));
    if (!decoded.userId || (decoded.exp && decoded.exp < Date.now())) {
      return null;
    }
    return decoded;
  } catch {
    return null;
  }
}

function authenticate(req, res, next) {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return res.status(401).json({
      success: false,
      message: "Authentication token required"
    });
  }

  const token = authHeader.split(" ")[1];
  const decoded = verifyToken(token);
  if (!decoded) {
    return res.status(401).json({
      success: false,
      message: "Invalid or expired authentication token"
    });
  }

  req.userId = decoded.userId;
  next();
}

// Normalize legacy db.json records to match frontend expectations
function formatApplication(item) {
  const id = item._id || item.id;
  return {
    ...item,
    _id: id,
    id,
    role: item.role || item.position || "",
    applicationDate: item.applicationDate || item.date || "",
    jobUrl: item.jobUrl || item.jobLink || "",
    location: item.location || "",
    status: item.status || "Applied",
    notes: item.notes || ""
  };
}

function formatResume(item) {
  const id = item._id || item.id;
  return {
    ...item,
    _id: id,
    id
  };
}

// ------------------------------
// Health Check
// ------------------------------
app.get("/api/health", (req, res) => {
  res.json({ success: true, message: "JobVault CE1 API is running" });
});

// ------------------------------
// Auth Routes
// ------------------------------
app.post("/api/auth/signup", (req, res) => {
  const { name, email, password } = req.body;

  if (!name || !email || !password) {
    return res.status(400).json({
      success: false,
      message: "Name, email and password are required"
    });
  }

  if (password.length < 8) {
    return res.status(400).json({
      success: false,
      message: "Password must be at least 8 characters"
    });
  }

  const normalizedEmail = email.trim().toLowerCase();
  const db = readDB();

  const exists = db.users.some(
    (u) => (u.email || "").trim().toLowerCase() === normalizedEmail
  );

  if (exists) {
    return res.status(409).json({
      success: false,
      message: "An account with this email already exists"
    });
  }

  const newUser = {
    id: generateId("usr"),
    name: name.trim(),
    email: normalizedEmail,
    password: hashPassword(password),
    createdAt: new Date().toISOString()
  };

  db.users.push(newUser);
  writeDB(db);

  const token = signToken(newUser.id);

  return res.status(201).json({
    success: true,
    message: "Account created successfully",
    token,
    user: {
      id: newUser.id,
      name: newUser.name,
      email: newUser.email
    }
  });
});

app.post("/api/auth/login", (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({
      success: false,
      message: "Email and password are required"
    });
  }

  const normalizedEmail = email.trim().toLowerCase();
  const db = readDB();

  const user = db.users.find(
    (u) => (u.email || "").trim().toLowerCase() === normalizedEmail
  );

  if (!user || !verifyPassword(password, user.password)) {
    return res.status(401).json({
      success: false,
      message: "Invalid email or password"
    });
  }

  const token = signToken(user.id);

  return res.status(200).json({
    success: true,
    message: "Login successful",
    token,
    user: {
      id: user.id,
      name: user.name,
      email: user.email
    }
  });
});

// ------------------------------
// Applications Routes
// ------------------------------
app.get("/api/applications", authenticate, (req, res) => {
  const db = readDB();
  const applications = db.applications
    .filter((item) => item.user === req.userId)
    .map(formatApplication)
    .sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0));

  return res.status(200).json({
    success: true,
    count: applications.length,
    applications
  });
});

app.get("/api/applications/:id", authenticate, (req, res) => {
  const db = readDB();
  const item = db.applications.find(
    (appItem) =>
      (appItem._id === req.params.id || appItem.id === req.params.id) &&
      appItem.user === req.userId
  );

  if (!item) {
    return res.status(404).json({
      success: false,
      message: "Application not found"
    });
  }

  return res.status(200).json({
    success: true,
    application: formatApplication(item)
  });
});

app.post("/api/applications", authenticate, (req, res) => {
  const {
    company,
    role,
    position,
    status,
    location,
    jobType,
    applicationDate,
    date,
    jobUrl,
    jobLink,
    notes
  } = req.body;

  const finalCompany = typeof company === "string" ? company.trim() : "";
  const finalRole =
    typeof (role ?? position) === "string"
      ? String(role ?? position).trim()
      : "";

  if (!finalCompany || !finalRole) {
    return res.status(400).json({
      success: false,
      message: "Company and role are required"
    });
  }

  const db = readDB();
  const id = generateId("app");
  const now = new Date().toISOString();

  const newApp = {
    id,
    _id: id,
    user: req.userId,
    company: finalCompany,
    role: finalRole,
    status: status || "Applied",
    location: location || "",
    jobType: jobType || "",
    applicationDate: applicationDate || date || "",
    jobUrl: jobUrl || jobLink || "",
    notes: notes || "",
    createdAt: now,
    updatedAt: now
  };

  db.applications.push(newApp);
  writeDB(db);

  return res.status(201).json({
    success: true,
    message: "Application created successfully",
    application: formatApplication(newApp)
  });
});

app.put("/api/applications/:id", authenticate, (req, res) => {
  const db = readDB();
  const index = db.applications.findIndex(
    (item) =>
      (item._id === req.params.id || item.id === req.params.id) &&
      item.user === req.userId
  );

  if (index === -1) {
    return res.status(404).json({
      success: false,
      message: "Application not found"
    });
  }

  const current = formatApplication(db.applications[index]);
  const updated = {
    ...current,
    ...(req.body.company !== undefined
      ? { company: String(req.body.company).trim() }
      : {}),
    ...(req.body.role !== undefined || req.body.position !== undefined
      ? { role: String(req.body.role ?? req.body.position).trim() }
      : {}),
    ...(req.body.status !== undefined ? { status: req.body.status } : {}),
    ...(req.body.location !== undefined ? { location: req.body.location } : {}),
    ...(req.body.jobType !== undefined ? { jobType: req.body.jobType } : {}),
    ...(req.body.applicationDate !== undefined || req.body.date !== undefined
      ? { applicationDate: req.body.applicationDate ?? req.body.date }
      : {}),
    ...(req.body.jobUrl !== undefined || req.body.jobLink !== undefined
      ? { jobUrl: req.body.jobUrl ?? req.body.jobLink }
      : {}),
    ...(req.body.notes !== undefined ? { notes: req.body.notes } : {}),
    updatedAt: new Date().toISOString()
  };

  if (!updated.company || !updated.role) {
    return res.status(400).json({
      success: false,
      message: "Company and role cannot be empty"
    });
  }

  db.applications[index] = updated;
  writeDB(db);

  return res.status(200).json({
    success: true,
    message: "Application updated successfully",
    application: formatApplication(updated)
  });
});

app.delete("/api/applications/:id", authenticate, (req, res) => {
  const db = readDB();
  const index = db.applications.findIndex(
    (item) =>
      (item._id === req.params.id || item.id === req.params.id) &&
      item.user === req.userId
  );

  if (index === -1) {
    return res.status(404).json({
      success: false,
      message: "Application not found"
    });
  }

  db.applications.splice(index, 1);
  writeDB(db);

  return res.status(200).json({
    success: true,
    message: "Application deleted successfully"
  });
});

// ------------------------------
// Resumes Routes
// ------------------------------
app.get("/api/resumes", authenticate, (req, res) => {
  const db = readDB();
  const resumes = db.resumes
    .filter((item) => item.user === req.userId)
    .map(formatResume)
    .sort((a, b) => new Date(b.updatedAt || 0) - new Date(a.updatedAt || 0));

  return res.status(200).json({
    success: true,
    count: resumes.length,
    resumes
  });
});

app.get("/api/resumes/:id", authenticate, (req, res) => {
  const db = readDB();
  const resume = db.resumes.find(
    (item) =>
      (item._id === req.params.id || item.id === req.params.id) &&
      item.user === req.userId
  );

  if (!resume) {
    return res.status(404).json({
      success: false,
      message: "Resume not found"
    });
  }

  return res.status(200).json({
    success: true,
    resume: formatResume(resume)
  });
});

app.post("/api/resumes", authenticate, (req, res) => {
  const {
    title,
    template,
    personalInfo,
    education,
    experience,
    skills,
    projects
  } = req.body;

  const db = readDB();
  const id = generateId("res");
  const now = new Date().toISOString();

  const newResume = {
    id,
    _id: id,
    user: req.userId,
    title: title || "My Resume",
    template: template || "Template1",
    personalInfo: personalInfo || {},
    education: Array.isArray(education) ? education : [],
    experience: Array.isArray(experience) ? experience : [],
    skills: Array.isArray(skills) ? skills : [],
    projects: Array.isArray(projects) ? projects : [],
    createdAt: now,
    updatedAt: now
  };

  db.resumes.push(newResume);
  writeDB(db);

  return res.status(201).json({
    success: true,
    message: "Resume created successfully",
    resume: formatResume(newResume)
  });
});

app.put("/api/resumes/:id", authenticate, (req, res) => {
  const db = readDB();
  const index = db.resumes.findIndex(
    (item) =>
      (item._id === req.params.id || item.id === req.params.id) &&
      item.user === req.userId
  );

  if (index === -1) {
    return res.status(404).json({
      success: false,
      message: "Resume not found"
    });
  }

  const allowedFields = [
    "title",
    "template",
    "personalInfo",
    "education",
    "experience",
    "skills",
    "projects"
  ];

  const updates = {};
  for (const field of allowedFields) {
    if (req.body[field] !== undefined) {
      updates[field] = req.body[field];
    }
  }

  if (Object.keys(updates).length === 0) {
    return res.status(400).json({
      success: false,
      message: "No valid fields provided for update"
    });
  }

  const updatedResume = {
    ...formatResume(db.resumes[index]),
    ...updates,
    updatedAt: new Date().toISOString()
  };

  db.resumes[index] = updatedResume;
  writeDB(db);

  return res.status(200).json({
    success: true,
    message: "Resume updated successfully",
    resume: formatResume(updatedResume)
  });
});

app.delete("/api/resumes/:id", authenticate, (req, res) => {
  const db = readDB();
  const index = db.resumes.findIndex(
    (item) =>
      (item._id === req.params.id || item.id === req.params.id) &&
      item.user === req.userId
  );

  if (index === -1) {
    return res.status(404).json({
      success: false,
      message: "Resume not found"
    });
  }

  db.resumes.splice(index, 1);
  writeDB(db);

  return res.status(200).json({
    success: true,
    message: "Resume deleted successfully"
  });
});

// 404 fallback
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: `Route not found: ${req.method} ${req.originalUrl}`
  });
});

app.listen(PORT, "0.0.0.0", () => {
  console.log(`JobVault CE1 running at http://localhost:${PORT}`);
});
