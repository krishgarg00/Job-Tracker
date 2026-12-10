export function getStatusClass(status) {
  const classes = {
    Applied: "status-applied",
    Interview: "status-interview",
    Offer: "status-offer",
    Selected: "status-offer",
    Rejected: "status-rejected",
  };
  return classes[status] || "status-default";
}

export function formatDisplayDate(dateValue) {
  if (!dateValue) return "Date unavailable";
  const parsed = new Date(dateValue);
  if (Number.isNaN(parsed.getTime())) return "Date unavailable";
  return parsed.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

export function normalizeApplication(item) {
  return {
    ...item,
    id: item._id || item.id,
    company: item.company || "",
    position: item.role || item.position || "",
    role: item.role || item.position || "",
    status: item.status || "Applied",
    location: item.location || "",
    date: item.applicationDate ? String(item.applicationDate).slice(0, 10) : "",
    applicationDate: item.applicationDate || "",
    jobLink: item.jobUrl || "",
    jobUrl: item.jobUrl || "",
    notes: item.notes || "",
  };
}

export function parsePhones(phoneStr) {
  if (!phoneStr) return [];
  return String(phoneStr)
    .split(",")
    .map((p) => p.trim())
    .filter(Boolean);
}

export function normalizeResumeData(resume) {
  const personal = resume?.personalInfo || {};
  return {
    id: resume?._id || "",
    title: resume?.title || "My Resume",
    template: resume?.template || "Template1",
    fullName: personal.fullName || "",
    email: personal.email || "",
    linkedin: personal.linkedin || "",
    phones: parsePhones(personal.phone),
    education: Array.isArray(resume?.education) ? resume.education : [],
    experience: Array.isArray(resume?.experience) ? resume.experience : [],
    skills: Array.isArray(resume?.skills) ? resume.skills : [],
    projects: Array.isArray(resume?.projects) ? resume.projects : [],
    updatedAt: resume?.updatedAt || "",
  };
}
