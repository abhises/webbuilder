import fs from "fs";
import path from "path";

// Define path to our local JSON database file
const DATA_DIR = path.join(process.cwd(), "data");
const DB_FILE = path.join(DATA_DIR, "projects.json");

/**
 * Ensures the data directory and database file exist
 */
function ensureDb() {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  if (!fs.existsSync(DB_FILE)) {
    fs.writeFileSync(DB_FILE, JSON.stringify([], null, 2), "utf8");
  }
}

/**
 * Get all saved website projects from the database
 */
export function getProjects() {
  try {
    ensureDb();
    const data = fs.readFileSync(DB_FILE, "utf8");
    return JSON.parse(data || "[]");
  } catch (error) {
    console.error("Error reading database:", error);
    return [];
  }
}

/**
 * Get a specific project by ID or slug
 */
export function getProjectById(id) {
  const projects = getProjects();
  return projects.find((p) => p.id === id || p.slug === id) || null;
}

/**
 * Save a new website project or update an existing one
 */
export function saveProject(projectData) {
  try {
    ensureDb();
    const projects = getProjects();

    // Create a clean URL-friendly slug from business name + random string
    const baseSlug = (projectData.businessName || "client-site")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "");
    const randomId = Math.random().toString(36).substring(2, 6);
    const slug = `${baseSlug}-${randomId}`;

    const newProject = {
      id: `proj_${Date.now()}_${randomId}`,
      slug: slug,
      businessName: projectData.businessName || "Unnamed Business",
      fullName: projectData.fullName || "Client Owner",
      location: projectData.location || "Global",
      service: projectData.service || "Core Services",
      experience: projectData.experience || "",
      whyChooseUs: projectData.whyChooseUs || "",
      colorPalette: projectData.colorPalette || "",
      html: projectData.html || "",
      createdAt: new Date().toISOString(),
    };

    projects.unshift(newProject); // Add to beginning of array
    fs.writeFileSync(DB_FILE, JSON.stringify(projects, null, 2), "utf8");
    return newProject;
  } catch (error) {
    console.error("Error saving project to database:", error);
    throw new Error("Failed to save project to database.");
  }
}

/**
 * Delete a project by ID
 */
export function deleteProject(id) {
  try {
    ensureDb();
    let projects = getProjects();
    const initialLength = projects.length;
    projects = projects.filter((p) => p.id !== id && p.slug !== id);
    fs.writeFileSync(DB_FILE, JSON.stringify(projects, null, 2), "utf8");
    return projects.length < initialLength;
  } catch (error) {
    console.error("Error deleting project:", error);
    throw new Error("Failed to delete project from database.");
  }
}
