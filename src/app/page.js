"use client";

import React, { useState, useEffect, useRef } from "react";

// --- Curated Color Palette Options ---
const PALETTES = [
  {
    name: "Obsidian Purple",
    value: "Obsidian Purple & Neon Pink (#6366f1, #d946ef, Dark Obsidian Theme)",
    gradient: "linear-gradient(135deg, #6366f1, #d946ef)",
  },
  {
    name: "Ocean Blue",
    value: "Ocean Blue & Vibrant Cyan (#0284c7, #06b6d4, Deep Blue Theme)",
    gradient: "linear-gradient(135deg, #0284c7, #06b6d4)",
  },
  {
    name: "Emerald Forest",
    value: "Emerald Forest & Mint Green (#059669, #10b981, Dark Forest Theme)",
    gradient: "linear-gradient(135deg, #059669, #10b981)",
  },
  {
    name: "Warm Gold",
    value: "Luxury Warm Gold & Terracotta (#d97706, #fbbf24, Warm Luxury Theme)",
    gradient: "linear-gradient(135deg, #d97706, #fbbf24)",
  },
  {
    name: "Bold Crimson",
    value: "Bold Crimson Red & Charcoal Black (#e11d48, #f43f5e, Charcoal Red Theme)",
    gradient: "linear-gradient(135deg, #e11d48, #f43f5e)",
  },
];

export default function Home() {
  // --- Form & Application State ---
  const [formData, setFormData] = useState({
    fullName: "",
    businessName: "",
    location: "",
    service: "",
    experience: "",
    whyChooseUs: "",
    colorPalette: PALETTES[0].value,
  });

  const [isGenerating, setIsGenerating] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [logs, setLogs] = useState([]);
  const [currentBlobUrl, setCurrentBlobUrl] = useState(null);
  const [currentGeneratedHtml, setCurrentGeneratedHtml] = useState(null);
  const [isFullScreen, setIsFullScreen] = useState(false);
  const [savedProjects, setSavedProjects] = useState([]);
  const [showDbModal, setShowDbModal] = useState(false);

  const previewFrameRef = useRef(null);
  const logContainerRef = useRef(null);

  // --- Load saved projects from Database on Mount ---
  useEffect(() => {
    loadProjects();
  }, []);

  const loadProjects = async () => {
    try {
      const res = await fetch("/api/projects");
      const data = await res.json();
      if (data.projects) {
        setSavedProjects(data.projects);
      }
    } catch (err) {
      console.error("Error loading saved projects:", err);
    }
  };

  // --- Auto-scroll console to bottom ---
  useEffect(() => {
    if (logContainerRef.current) {
      logContainerRef.current.scrollTop = logContainerRef.current.scrollHeight;
    }
  }, [logs]);

  // --- Clean up Blob URL on unmount ---
  useEffect(() => {
    return () => {
      if (currentBlobUrl) {
        URL.revokeObjectURL(currentBlobUrl);
      }
    };
  }, [currentBlobUrl]);

  // --- Helper to append timestamped log ---
  const addLog = (msg, type = "normal") => {
    const now = new Date();
    const timeStr = `${now.getMinutes().toString().padStart(2, "0")}:${now
      .getSeconds()
      .toString()
      .padStart(2, "0")}.${Math.floor(now.getMilliseconds() / 100)}`;
    setLogs((prev) => [...prev, { id: Date.now() + Math.random(), time: timeStr, msg, type }]);
  };

  // --- Handlers ---
  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleGenerateSite = async () => {
    if (isGenerating) return;

    if (!formData.businessName.trim() || !formData.service.trim()) {
      addLog("⚠️ Validation Error: Please enter Business Name and Core Service.", "error");
      return;
    }

    setIsGenerating(true);
    setLogs([]);
    addLog("🚀 Initiating website synthesis pipeline...", "info");
    addLog(`📋 Formatting profile: "${formData.businessName}" (${formData.service})...`);
    const selectedPalName = PALETTES.find((p) => p.value === formData.colorPalette)?.name || "Custom Palette";
    addLog(`🎨 Applying aesthetic theme: ${selectedPalName}...`);
    addLog("🌐 Sending POST request to backend API (/api/generate)...");

    const progressSteps = [
      { delay: 1500, msg: "⚡ Connecting to Google Gemini 2.5 Flash AI Engine...", type: "info" },
      { delay: 3000, msg: `🎨 Architecting layout & styling with ${selectedPalName} palette...` },
      { delay: 4800, msg: "💄 Styling glassmorphism cards, hero section & typography..." },
      { delay: 6500, msg: "💻 Writing ES6+ interactive JavaScript & event listeners..." },
      { delay: 8500, msg: "📦 Finalizing full-stack code assembly & checking responsiveness..." },
    ];

    const timers = progressSteps.map((step) =>
      setTimeout(() => {
        addLog(step.msg, step.type || "normal");
      }, step.delay)
    );

    try {
      const startTime = performance.now();
      const response = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });

      const data = await response.json();
      timers.forEach((t) => clearTimeout(t));

      if (!response.ok || data.error) {
        throw new Error(data.error || "Failed to generate website from server.");
      }

      const endTime = performance.now();
      const durationSec = ((endTime - startTime) / 1000).toFixed(1);
      const cleanedHtml = data.html;

      addLog(`✅ Received ${cleanedHtml.length.toLocaleString()} bytes of pure HTML in ${durationSec}s.`, "success");
      addLog("🛡️ Validating markup & creating sandboxed Blob URL viewport...", "info");
      setCurrentGeneratedHtml(cleanedHtml);

      if (currentBlobUrl) {
        URL.revokeObjectURL(currentBlobUrl);
      }
      const blob = new Blob([cleanedHtml], { type: "text/html" });
      const newUrl = URL.createObjectURL(blob);
      setCurrentBlobUrl(newUrl);

      addLog("🎉 Site generation complete! Rendering 100% full-width viewport on right.", "success");
    } catch (error) {
      timers.forEach((t) => clearTimeout(t));
      console.error("Generation Error:", error);
      addLog(`❌ Generation Failed: ${error.message || "Error generating website."}`, "error");
    } finally {
      setIsGenerating(false);
    }
  };

  // --- Database Actions ---
  const saveToDatabase = async () => {
    if (!currentGeneratedHtml || isSaving) return;
    setIsSaving(true);
    addLog("💾 Saving website project to database...", "info");

    try {
      const res = await fetch("/api/projects", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...formData, html: currentGeneratedHtml }),
      });
      const data = await res.json();
      if (!res.ok || data.error) throw new Error(data.error || "Failed to save project.");

      addLog(`✅ Saved to DB! Live Client URL: /site/${data.project.slug}`, "success");
      await loadProjects();
    } catch (err) {
      addLog(`❌ Database Save Error: ${err.message}`, "error");
    } finally {
      setIsSaving(false);
    }
  };

  const deleteFromDb = async (id) => {
    if (!confirm("Are you sure you want to delete this saved website project from the database?")) return;
    try {
      await fetch(`/api/projects/${id}`, { method: "DELETE" });
      await loadProjects();
      addLog("🗑️ Project deleted from database.", "info");
    } catch (err) {
      console.error("Delete error:", err);
    }
  };

  const loadIntoForm = (proj) => {
    setFormData({
      fullName: proj.fullName || "",
      businessName: proj.businessName || "",
      location: proj.location || "",
      service: proj.service || "",
      experience: proj.experience || "",
      whyChooseUs: proj.whyChooseUs || "",
      colorPalette: proj.colorPalette || PALETTES[0].value,
    });
    if (proj.html) {
      setCurrentGeneratedHtml(proj.html);
      if (currentBlobUrl) URL.revokeObjectURL(currentBlobUrl);
      const blob = new Blob([proj.html], { type: "text/html" });
      setCurrentBlobUrl(URL.createObjectURL(blob));
      addLog(`📂 Loaded saved database project '${proj.businessName}' into live viewport!`, "success");
    }
    setShowDbModal(false);
  };

  const exportHtmlFile = (htmlContent = currentGeneratedHtml, name = formData.businessName) => {
    if (!htmlContent) return;
    const blob = new Blob([htmlContent], { type: "text/html" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${name || "client-site"}-${Date.now()}.html`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="app-container" role="main">
      {/* ==========================================
          LEFT PANEL — Simple Business Form (380px)
          ========================================== */}
      <aside className={`sidebar ${isFullScreen ? "hidden-fullscreen" : ""}`} aria-label="Simple Business Form">
        <header className="sidebar-header">
          <div className="brand-wrapper">
            <div className="logo-icon" aria-hidden="true">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M12 2L14.4 9.6L22 12L14.4 14.4L12 22L9.6 14.4L2 12L9.6 9.6L12 2Z" fill="currentColor" />
              </svg>
            </div>
            <div>
              <h1 className="brand-title">AI Website Studio</h1>
              <p className="brand-subtitle">Simple Site Builder</p>
            </div>
          </div>
        </header>

        <div className="sidebar-content">
          <div className="form-group">
            <label htmlFor="businessName" className="form-label">
              🏢 Business Name *
            </label>
            <input
              type="text"
              id="businessName"
              name="businessName"
              className="form-input"
              placeholder="e.g. Vance Motors"
              value={formData.businessName}
              onChange={handleInputChange}
              required
            />
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0.75rem" }}>
            <div className="form-group">
              <label htmlFor="fullName" className="form-label">
                👤 Full Name
              </label>
              <input
                type="text"
                id="fullName"
                name="fullName"
                className="form-input"
                placeholder="e.g. Alex Morgan"
                value={formData.fullName}
                onChange={handleInputChange}
              />
            </div>
            <div className="form-group">
              <label htmlFor="experience" className="form-label">
                ⏳ Experience
              </label>
              <input
                type="text"
                id="experience"
                name="experience"
                className="form-input"
                placeholder="e.g. 10 Years"
                value={formData.experience}
                onChange={handleInputChange}
              />
            </div>
          </div>

          <div className="form-group">
            <label htmlFor="location" className="form-label">
              📍 Business Location
            </label>
            <input
              type="text"
              id="location"
              name="location"
              className="form-input"
              placeholder="e.g. Los Angeles, CA"
              value={formData.location}
              onChange={handleInputChange}
            />
          </div>

          <div className="form-group">
            <label htmlFor="service" className="form-label">
              🛠️ Service / Industry *
            </label>
            <input
              type="text"
              id="service"
              name="service"
              className="form-input"
              placeholder="e.g. Electric Supercars"
              value={formData.service}
              onChange={handleInputChange}
              required
            />
          </div>

          {/* Color Palette Theme Picker */}
          <div className="form-group">
            <label className="form-label">
              🎨 Color Palette Theme
            </label>
            <div className="color-palette-grid" role="radiogroup" aria-label="Select color palette theme">
              {PALETTES.map((pal, idx) => {
                const isActive = formData.colorPalette === pal.value;
                return (
                  <button
                    key={idx}
                    type="button"
                    className={`color-swatch-btn ${isActive ? "active" : ""}`}
                    style={{ background: pal.gradient }}
                    onClick={() => setFormData((prev) => ({ ...prev, colorPalette: pal.value }))}
                    title={pal.name}
                    aria-checked={isActive}
                    role="radio"
                  >
                    {isActive ? "✓" : ""}
                  </button>
                );
              })}
            </div>
            <span className="palette-label-display">
              Selected: <b>{PALETTES.find((p) => p.value === formData.colorPalette)?.name || "Custom"}</b>
            </span>
          </div>

          <div className="form-group">
            <label htmlFor="whyChooseUs" className="form-label">
              🌟 Why Choose You?
            </label>
            <textarea
              id="whyChooseUs"
              name="whyChooseUs"
              className="form-textarea"
              placeholder="e.g. Custom 0-60mph builds, aerospace carbon fiber, lifetime battery warranty."
              value={formData.whyChooseUs}
              onChange={handleInputChange}
            ></textarea>
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0.5rem" }}>
            <button
              type="button"
              className={`btn-primary ${isGenerating ? "loading" : ""}`}
              onClick={handleGenerateSite}
              disabled={isGenerating}
              style={{ gridColumn: "span 2" }}
            >
              {isGenerating && <span className="spinner" aria-hidden="true"></span>}
              <span>{isGenerating ? "Synthesizing Site..." : "✨ Generate Website"}</span>
            </button>
          </div>

          {/* Live Generation Console */}
          <div className="log-console" ref={logContainerRef} role="log" aria-live="polite">
            <div className="log-console-header">
              <span>Generation Console</span>
              <span className="log-status-badge">
                <span className={`log-status-dot ${isGenerating ? "active" : ""}`}></span>
                {isGenerating ? "Synthesizing..." : logs.length > 0 ? "Done" : "Idle"}
              </span>
            </div>
            <div className="log-list">
              {logs.length === 0 && (
                <div className="log-entry">
                  <span className="log-timestamp">[00:00.0]</span>
                  <span className="log-msg" style={{ color: "var(--text-muted)" }}>
                    Ready. Click Generate Website to view API progress.
                  </span>
                </div>
              )}
              {logs.map((log) => (
                <div key={log.id} className="log-entry">
                  <span className="log-timestamp">[{log.time}]</span>
                  <span className={`log-msg ${log.type}`}>{log.msg}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        <footer className="sidebar-footer">
          <span>API Key in .env</span>
          <span>Next.js App Router</span>
        </footer>
      </aside>

      {/* ==========================================
          RIGHT PANEL — Full-Screen 100% Width Edge-to-Edge Preview
          ========================================== */}
      <main className="preview-area" aria-label="Website Live Preview">
        <header className="viewport-header">
          <div className="url-bar">
            <span className={`url-dot ${!currentBlobUrl ? "idle" : ""}`}></span>
            <span>{currentBlobUrl ? "Live Preview Ready" : "Waiting for Generation..."}</span>
          </div>

          <div className="viewport-actions">
            <button
              type="button"
              className="action-btn btn-db"
              onClick={() => setShowDbModal(true)}
              title="Open Saved Sites Database"
            >
              📂 Saved DB ({savedProjects.length})
            </button>
            <button
              type="button"
              className="action-btn"
              style={{ background: currentGeneratedHtml ? "rgba(16, 185, 129, 0.2)" : "", color: currentGeneratedHtml ? "#6ee7b7" : "" }}
              disabled={!currentGeneratedHtml || isSaving}
              onClick={saveToDatabase}
              title="Save current website project to local database"
            >
              {isSaving ? "💾 Saving..." : "💾 Save to DB"}
            </button>
            <button
              type="button"
              className="action-btn btn-fullscreen"
              onClick={() => setIsFullScreen(!isFullScreen)}
              title="Toggle Full-Screen Viewport"
            >
              {isFullScreen ? "❌ Exit Fullscreen" : "⛶ Fullscreen"}
            </button>
            <a
              className="action-btn"
              href={currentBlobUrl || "#"}
              target="_blank"
              rel="noopener noreferrer"
              style={{ pointerEvents: currentBlobUrl ? "auto" : "none", opacity: currentBlobUrl ? 1 : 0.4 }}
            >
              ↗️ Open Tab
            </a>
            <button
              type="button"
              className="action-btn"
              disabled={!currentGeneratedHtml}
              onClick={() => exportHtmlFile()}
            >
              📥 Export HTML
            </button>
          </div>
        </header>

        {/* 100% Width & Height Edge-to-Edge Viewport Content */}
        <section className="viewport-content">
          {!currentBlobUrl && (
            <div className="empty-state">
              <h2 className="empty-title">Simple AI Website Builder</h2>
              <p className="empty-desc">
                Fill in your business details and select a color palette on the left, then click <b>Generate Website</b>. Save your projects to the database to share live links with clients!
              </p>
            </div>
          )}

          <div className={`iframe-wrapper ${!currentBlobUrl ? "hidden" : ""}`}>
            <iframe
              id="preview-frame"
              ref={previewFrameRef}
              src={currentBlobUrl || "about:blank"}
              sandbox="allow-scripts allow-modals allow-forms allow-same-origin"
              title="AI Generated Website Preview"
              style={{
                width: "100%",
                height: "100%",
                minWidth: "100%",
                minHeight: "100%",
                border: "none",
                display: "block",
                flex: 1,
              }}
            ></iframe>
          </div>
        </section>
      </main>

      {/* ==========================================
          SAVED SITES DATABASE MODAL
          ========================================== */}
      {showDbModal && (
        <div className="modal-backdrop" onClick={() => setShowDbModal(false)}>
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <header className="modal-header">
              <h3 className="modal-title">
                <span>📂</span> Saved Client Websites Database
              </h3>
              <button
                type="button"
                className="action-btn"
                onClick={() => setShowDbModal(false)}
              >
                ❌ Close
              </button>
            </header>
            <div className="modal-body">
              {savedProjects.length === 0 ? (
                <div style={{ textAlign: "center", padding: "3rem", color: "var(--text-secondary)" }}>
                  <p>No saved websites found in database.</p>
                  <p style={{ fontSize: "0.8rem", marginTop: "0.5rem" }}>
                    Generate a website and click <b>💾 Save to DB</b> to store projects here.
                  </p>
                </div>
              ) : (
                <table className="projects-table">
                  <thead>
                    <tr>
                      <th>Business Name</th>
                      <th>Client Owner</th>
                      <th>Service</th>
                      <th>Created</th>
                      <th>Live Client Link</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {savedProjects.map((proj) => (
                      <tr key={proj.id}>
                        <td><b>{proj.businessName}</b></td>
                        <td>{proj.fullName || "—"}</td>
                        <td>{proj.service}</td>
                        <td style={{ fontSize: "0.75rem", color: "var(--text-muted)" }}>
                          {new Date(proj.createdAt).toLocaleDateString()}
                        </td>
                        <td>
                          <a
                            href={`/site/${proj.slug}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            style={{ color: "#38bdf8", fontWeight: "600", textDecoration: "underline" }}
                          >
                            /site/{proj.slug} ↗
                          </a>
                        </td>
                        <td>
                          <div className="table-actions">
                            <a
                              href={`/site/${proj.slug}`}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="btn-sm btn-view"
                              title="View live client website in new tab"
                            >
                              👁️ View
                            </a>
                            <button
                              type="button"
                              className="btn-sm btn-load"
                              onClick={() => loadIntoForm(proj)}
                              title="Load project data into form and live viewport"
                            >
                              📥 Load
                            </button>
                            <button
                              type="button"
                              className="btn-sm"
                              onClick={() => exportHtmlFile(proj.html, proj.businessName)}
                              title="Download HTML file"
                            >
                              💾 DL
                            </button>
                            <button
                              type="button"
                              className="btn-sm btn-del"
                              onClick={() => deleteFromDb(proj.id)}
                              title="Delete from database"
                            >
                              🗑️
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
