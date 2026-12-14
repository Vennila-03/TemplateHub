
import { useEffect, useMemo, useState } from "react";
import "./App.css";
const API_URL = import.meta.env.VITE_API_URL || "https://templatehub-backend-3.onrender.com";
const initialTemplates = [
  {
    id: 1,
    title: "Modern Portfolio",
    category: "Portfolio",
    description: "A clean and professional portfolio for students and developers.",
    author: "TemplateHub",
    color: "purple",
    tags: ["Personal", "Professional", "Responsive"],
    html: `<h1>Hi, I'm Alex</h1><p>Web Developer & Designer</p><button>View My Work</button>`,
  },
  {
    id: 2,
    title: "Business Landing Page",
    category: "Business",
    description: "A stylish landing page for startups and businesses.",
    author: "TemplateHub",
    color: "blue",
    tags: ["Startup", "Business", "Landing"],
    html: `<h1>Grow Your Business</h1><p>Build something amazing with us.</p><button>Get Started</button>`,
  },
  {
    id: 3,
    title: "Online Store",
    category: "E-commerce",
    description: "A simple storefront design for online products.",
    author: "TemplateHub",
    color: "orange",
    tags: ["Shop", "Products", "Store"],
    html: `<h1>Discover Products</h1><p>Find your next favourite item.</p><button>Shop Now</button>`,
  },
  {
    id: 4,
    title: "Creative Agency",
    category: "Business",
    description: "A bold agency website for creative teams.",
    author: "TemplateHub",
    color: "pink",
    tags: ["Agency", "Creative", "Design"],
    html: `<h1>We Create Experiences</h1><p>Ideas made into reality.</p><button>Explore</button>`,
  },
  {
    id: 5,
    title: "Student Dashboard",
    category: "Education",
    description: "A dashboard layout for students and learning platforms.",
    author: "TemplateHub",
    color: "green",
    tags: ["Student", "Learning", "Dashboard"],
    html: `<h1>Welcome Back!</h1><p>Continue your learning journey.</p><button>View Courses</button>`,
  },
  {
    id: 6,
    title: "Event Invitation",
    category: "Events",
    description: "A modern event page for invitations and registrations.",
    author: "TemplateHub",
    color: "violet",
    tags: ["Event", "Invitation", "Registration"],
    html: `<h1>You're Invited!</h1><p>Join us for an unforgettable event.</p><button>Register Now</button>`,
  },
];

const categories = [
  "All",
  "Portfolio",
  "Business",
  "E-commerce",
  "Education",
  "Events",
  "Other",
];

const readStorage = (key, fallback) => {
  try {
    const saved = localStorage.getItem(key);
    return saved ? JSON.parse(saved) : fallback;
  } catch {
    return fallback;
  }
};

function App() {
  const [templates, setTemplates] = useState([]);
  const [loading, setLoading] = useState(true);

  const [favorites, setFavorites] = useState(() =>
    readStorage("templatehub_favorites", [])
  );
  const [user, setUser] = useState(() =>
  readStorage("templatehub_user", null)
);

const handleLogout = () => {
  localStorage.removeItem("templatehub_user");
  localStorage.removeItem("templatehub_token");
  setUser(null);
};

const [token, setToken] = useState(() =>
  localStorage.getItem("templatehub_token") || ""
);

const [authMode, setAuthMode] = useState("login");

const [authData, setAuthData] = useState({
  name: "",
  email: "",
  password: "",
  role: "user",
});

const [authLoading, setAuthLoading] = useState(false);

  const [activePage, setActivePage] = useState("dashboard");
  const [category, setCategory] = useState("All");
  const [search, setSearch] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [editingTemplate, setEditingTemplate] = useState(null);
  const [previewTemplate, setPreviewTemplate] = useState(null);
  const [notice, setNotice] = useState("");

  const [formData, setFormData] = useState({
    title: "",
    category: "Portfolio",
    description: "",
    tags: "",
    html: "",
  });

  const isAdmin = user?.role === "admin";

useEffect(() => {
  const fetchTemplates = async () => {
    try {
      const response = await fetch(`${API_URL}/api/templates`);
      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error("Failed to fetch templates");
      }

      const formattedTemplates = data.templates.map((template) => ({
        ...template,
        tags: template.tags
          ? template.tags.split(",").map((tag) => tag.trim()).filter(Boolean)
          : [],
        color: "purple",
      }));

      setTemplates(formattedTemplates);
    } catch (error) {
      console.error("Error loading templates:", error);
      setNotice("Unable to connect to the database.");
    } finally {
      setLoading(false);
    }
  };

  fetchTemplates();
}, []);

  useEffect(() => {
    localStorage.setItem("templatehub_favorites", JSON.stringify(favorites));
  }, [favorites]);

  useEffect(() => {
    if (user) {
      localStorage.setItem("templatehub_user", JSON.stringify(user));
    } else {
      localStorage.removeItem("templatehub_user");
    }
  }, [user]);

  useEffect(() => {
    if (!notice) return;
    const timer = setTimeout(() => setNotice(""), 2500);
    return () => clearTimeout(timer);
  }, [notice]);

  const filteredTemplates = useMemo(() => {
    return templates.filter((template) => {
      const matchesCategory =
        category === "All" || template.category === category;

      const matchesSearch =
        template.title.toLowerCase().includes(search.toLowerCase()) ||
        template.description.toLowerCase().includes(search.toLowerCase()) ||
        template.category.toLowerCase().includes(search.toLowerCase());

      const matchesPage =
        activePage !== "favorites" || favorites.includes(template.id);

      return matchesCategory && matchesSearch && matchesPage;
    });
  }, [templates, category, search, activePage, favorites]);

  const openAddForm = () => {
    setEditingTemplate(null);
    setFormData({
      title: "",
      category: "Portfolio",
      description: "",
      tags: "",
      html: "",
    });
    setShowForm(true);
  };

  const openEditForm = (template) => {
    setEditingTemplate(template);
    setFormData({
      title: template.title,
      category: template.category,
      description: template.description,
      tags: template.tags.join(", "),
      html: template.html,
    });
    setShowForm(true);
  };

const saveTemplate = async (event) => {
  event.preventDefault();

  if (!formData.title.trim() || !formData.description.trim()) {
    setNotice("Please complete all required fields.");
    return;
  }

  const templateData = {
    title: formData.title.trim(),
    category: formData.category,
    description: formData.description.trim(),
    tags: formData.tags
      .split(",")
      .map((tag) => tag.trim())
      .filter(Boolean),
    html: formData.html,
    author: editingTemplate?.author || user.email,
    color: editingTemplate?.color || "purple",
  };

  const apiData = {
    ...templateData,
    tags: templateData.tags.join(", "),
  };

  try {
    if (editingTemplate) {
      const response = await fetch(
  `${API_URL}/api/templates/${editingTemplate.id}`,
  {
    method: "PUT",

       headers: {
  "Content-Type": "application/json",
  Authorization: `Bearer ${token}`,
},
          body: JSON.stringify(apiData),
        }
      );

      const data = await response.json();
      if (!response.ok || !data.success) {
        throw new Error(data.message || "Update failed");
      }

      setTemplates((current) =>
        current.map((item) =>
          item.id === editingTemplate.id
            ? { ...templateData, id: editingTemplate.id }
            : item
        )
      );

      setNotice("Template updated successfully!");
    } else {
      const response = await fetch(
       `${API_URL}/api/templates`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(apiData),
        }
      );

      const data = await response.json();
      if (!response.ok || !data.success) {
        throw new Error(data.message || "Save failed");
      }

      setTemplates((current) => [
        { ...templateData, id: data.id },
        ...current,
      ]);

      setNotice("Template added successfully!");
    }

    setShowForm(false);
  } catch (error) {
    console.error("Template save error:", error);
    setNotice(error.message || "Unable to save template.");
  }
};


const deleteTemplate = async (id) => {
  const confirmed = window.confirm(
    "Are you sure you want to delete this template?"
  );

  if (!confirmed) return;

  try {
    const response = await fetch(
      `${API_URL}/api/templates/${id}`,
      {
        method: "DELETE",
headers: {
  Authorization: `Bearer ${token}`,
},
      }
    );

    const data = await response.json();

    if (!response.ok || !data.success) {
      throw new Error(data.message || "Delete failed");
    }

    setTemplates((current) =>
      current.filter((item) => item.id !== id)
    );

    setFavorites((current) =>
      current.filter((item) => item !== id)
    );

    setNotice("Template deleted successfully!");
  } catch (error) {
    console.error("Delete error:", error);
    setNotice(error.message || "Unable to delete template.");
  }
};


  const toggleFavorite = (id) => {
    setFavorites((current) =>
      current.includes(id)
        ? current.filter((item) => item !== id)
        : [...current, id]
    );
  };

 
  const handleAuth = async (event) => {
    event.preventDefault();

    setAuthLoading(true);
    setNotice("");

    try {
      if (authMode === "signup") {
        const registerResponse = await fetch(
          `${API_URL}/api/auth/register`,
          {
            method: "POST",
            headers: {
  "Content-Type": "application/json",
  Authorization: `Bearer ${token}`,
},
            body: JSON.stringify({
              name: authData.name,
              email: authData.email,
              password: authData.password,
            }),
          }
        );

        const registerData = await registerResponse.json();

        if (!registerResponse.ok || !registerData.success) {
          throw new Error(registerData.message || "Registration failed.");
        }
      }

      const loginResponse = await fetch(
        `${API_URL}/api/auth/login`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            email: authData.email,
            password: authData.password,
            role: authMode === "signup" ? "user" : authData.role,
          }),
        }
      );

      const loginData = await loginResponse.json();

      if (!loginResponse.ok || !loginData.success) {
        throw new Error(loginData.message || "Login failed.");
      }

      setToken(loginData.token);
      localStorage.setItem("templatehub_token", loginData.token);

      setUser(loginData.user);
      setActivePage("dashboard");
      setNotice(`Welcome to TemplateHub, ${loginData.user.name}!`);

    } catch (error) {
      setNotice(error.message || "Authentication failed.");
    } finally {
      setAuthLoading(false);
    }
  };

  const logout = () => {
    setUser(null);
    setToken("");
    localStorage.removeItem("templatehub_token");
    localStorage.removeItem("templatehub_user");
    setActivePage("dashboard");
    setNotice("You have been logged out.");
  };


  
  if (!user) {
    return (
      <div className="login-screen">
        <div className="login-card">
          <div className="brand-mark">T</div>

          <p className="eyebrow">YOUR CREATIVE WORKSPACE</p>

          <h1>
            Welcome to <span>TemplateHub</span>
          </h1>

          <p className="login-description">
            Discover, organize and manage beautiful website templates.
          </p>

          <div className="login-actions">
            <button
              type="button"
              className={authMode === "login" ? "primary-btn full-btn" : "secondary-btn full-btn"}
              onClick={() => setAuthMode("login")}
            >
              Login
            </button>

            <button
              type="button"
              className={authMode === "signup" ? "primary-btn full-btn" : "secondary-btn full-btn"}
              onClick={() => setAuthMode("signup")}
            >
              Sign Up
            </button>
          </div>

          <form onSubmit={handleAuth}>
            {authMode === "signup" && (
              <div className="form-group">
                <label>Full Name</label>
                <input
                  type="text"
                  placeholder="Enter your full name"
                  value={authData.name}
                  onChange={(e) =>
                    setAuthData({ ...authData, name: e.target.value })
                  }
                  required
                />
              </div>
            )}

            <div className="form-group">
              <label>Email Address</label>
              <input
                type="email"
                placeholder="Enter your email"
                value={authData.email}
                onChange={(e) =>
                  setAuthData({ ...authData, email: e.target.value })
                }
                required
              />
            </div>

            <div className="form-group">
              <label>Password</label>
              <input
                type="password"
                placeholder="Enter your password (minimum 8 characters)"
                value={authData.password}
                onChange={(e) =>
                  setAuthData({ ...authData, password: e.target.value })
                }
                minLength={8}
                required
              />
            </div>

            {authMode === "login" && (
              <div className="form-group">
                <label>Login As</label>
                <select
                  value={authData.role}
                  onChange={(e) =>
                    setAuthData({ ...authData, role: e.target.value })
                  }
                >
                  <option value="user">User</option>
                  <option value="admin">Admin</option>
                </select>
              </div>
            )}

            <button
              type="submit"
              className="primary-btn full-btn"
              disabled={authLoading}
            >
              {authLoading
                ? "Please wait..."
                : authMode === "login"
                  ? "Login to TemplateHub →"
                  : "Create Account →"}
            </button>
          </form>

          {notice && (
            <p className="login-description">{notice}</p>
          )}

          <div className="demo-info">
            <small>
              {authMode === "signup"
                ? "Create your free user account."
                : "Sign in using your registered account."}
            </small>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-mark small-mark">T</div>
          <span>Template<span>Hub</span></span>
        </div>

        <div className="side-label">WORKSPACE</div>
        <nav className="side-nav">
          <button
            className={activePage === "dashboard" ? "nav-item active" : "nav-item"}
            onClick={() => {
              setActivePage("dashboard");
              setCategory("All");
            }}
          >
            <span>▦</span> Dashboard
          </button>
          <button
            className={activePage === "templates" ? "nav-item active" : "nav-item"}
            onClick={() => {
              setActivePage("templates");
              setCategory("All");
            }}
          >
            <span>▤</span> All Templates
          </button>
          <button
            className={activePage === "favorites" ? "nav-item active" : "nav-item"}
            onClick={() => {
              setActivePage("favorites");
              setCategory("All");
            }}
          >
            <span>♡</span> My Favorites
          </button>
        </nav>

        <div className="side-label category-label">CATEGORIES</div>
        <nav className="side-nav">
          {categories.slice(1).map((item) => (
            <button
              key={item}
              className={category === item ? "nav-item active" : "nav-item"}
              onClick={() => {
                setCategory(item);
                setActivePage("templates");
              }}
            >
              <span className="category-dot" /> {item}
            </button>
          ))}
        </nav>

        <div className="sidebar-bottom">
          <div className="user-mini">
            <div className="avatar">{user.name[0]}</div>
            <div>
              <strong>{user.name}</strong>
              <small>{user.role}</small>
            </div>
          </div>
          <button className="logout-btn" onClick={logout}>↪ Log out</button>
        </div>
      </aside>

      <main className="main-content">
        <header className="topbar">
          <div className="breadcrumb">Workspace <span>/</span> {activePage}</div>
         <div className="topbar-right">
  <span className="role-pill">
    {isAdmin ? "ADMIN" : "USER"}
  </span>

  <div className="avatar top-avatar">
    {user.name[0]}
  </div>

  <button
    className="logout-btn"
    onClick={handleLogout}
  >
    Logout
  </button>
</div>

        </header>

        <section className="page-content">
          <div className="welcome-row">
            <div>
              <p className="eyebrow">TEMPLATE MANAGEMENT PLATFORM</p>
              <h1>
                {activePage === "favorites"
                  ? "My Favorites"
                  : activePage === "templates"
                  ? "Explore Templates"
                  : "Dashboard"}
              </h1>
              <p className="muted">
                {activePage === "favorites"
                  ? "Your saved templates, all in one place."
                  : "Discover and manage your creative website templates."}
              </p>
            </div>
            {isAdmin && (
              <button className="primary-btn add-btn" onClick={openAddForm}>
                <span>＋</span> Add Template
              </button>
            )}
          </div>

          {activePage === "dashboard" && (
            <div className="stats-grid">
              <div className="stat-card">
                <div className="stat-icon purple-icon">▤</div>
                <p>Total Templates</p>
                <h2>{templates.length}</h2>
                <small>Available in library</small>
              </div>
              <div className="stat-card">
                <div className="stat-icon pink-icon">♡</div>
                <p>My Favorites</p>
                <h2>{favorites.length}</h2>
                <small>Saved templates</small>
              </div>
              <div className="stat-card">
                <div className="stat-icon blue-icon">▦</div>
                <p>Categories</p>
                <h2>{new Set(templates.map((t) => t.category)).size}</h2>
                <small>Template collections</small>
              </div>
              <div className="stat-card">
                <div className="stat-icon orange-icon">✦</div>
                <p>Your Role</p>
                <h2 className="role-stat">{isAdmin ? "Admin" : "User"}</h2>
                <small>Workspace access</small>
              </div>
            </div>
          )}

          <div className="library-heading">
            <div>
              <h2>
                {activePage === "favorites"
                  ? "Saved Templates"
                  : activePage === "dashboard"
                  ? "Popular Templates"
                  : "Template Library"}
              </h2>
              <p className="muted">Find the right design for your next project.</p>
            </div>
            <div className="result-count">{filteredTemplates.length} templates</div>
          </div>

          <div className="filter-bar">
            <div className="search-box">
              <span>⌕</span>
              <input
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search templates..."
              />
              {search && (
                <button onClick={() => setSearch("")} aria-label="Clear search">×</button>
              )}
            </div>
            <select
              value={category}
              onChange={(event) => setCategory(event.target.value)}
              aria-label="Filter by category"
            >
              {categories.map((item) => (
                <option key={item} value={item}>{item === "All" ? "All Categories" : item}</option>
              ))}
            </select>
          </div>

          {filteredTemplates.length === 0 ? (
            <div className="empty-state">
              <div>⌕</div>
              <h3>No templates found</h3>
              <p>Try another search or select a different category.</p>
              <button
                className="secondary-btn"
                onClick={() => {
                  setSearch("");
                  setCategory("All");
                  setActivePage("templates");
                }}
              >
                Clear Filters
              </button>
            </div>
          ) : (
            <div className="template-grid">
              {filteredTemplates.map((template) => (
                <article className="template-card" key={template.id}>
                  <div className={`template-preview ${template.color}`}>
                    <div className="browser-bar">
                      <i /><i /><i />
                      <span>preview.templatehub</span>
                    </div>
                    <div className="preview-content">
                      <div className="preview-logo">✦ {template.title.split(" ")[0]}</div>
                      <div className="preview-line long-line" />
                      <div className="preview-line short-line" />
                      <div className="preview-button" />
                      <div className="preview-blocks">
                        <i /><i /><i />
                      </div>
                    </div>
                    <button
                      className="preview-overlay-btn"
                      onClick={() => setPreviewTemplate(template)}
                    >
                      View Preview ↗
                    </button>
                  </div>

                  <div className="template-info">
                    <div className="template-meta">
                      <span className="category-tag">{template.category}</span>
                      <button
                        className={favorites.includes(template.id) ? "heart-btn favorited" : "heart-btn"}
                        onClick={() => toggleFavorite(template.id)}
                        aria-label="Toggle favorite"
                        title="Add to favorites"
                      >
                        {favorites.includes(template.id) ? "♥" : "♡"}
                      </button>
                    </div>
                    <h3>{template.title}</h3>
                    <p>{template.description}</p>
                    <div className="card-footer">
                      <span>By {template.author}</span>
                      <button
                        className="text-btn"
                        onClick={() => setPreviewTemplate(template)}
                      >
                        Details →
                      </button>
                    </div>
                    {isAdmin && (
                      <div className="admin-actions">
                        <button onClick={() => openEditForm(template)}>Edit</button>
                        <button onClick={() => deleteTemplate(template.id)}>Delete</button>
                      </div>
                    )}
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
      </main>

      {showForm && (
        <div className="modal-backdrop" onMouseDown={(e) => {
          if (e.target === e.currentTarget) setShowForm(false);
        }}>
          <div className="modal form-modal">
            <div className="modal-heading">
              <div>
                <p className="eyebrow">ADMIN WORKSPACE</p>
                <h2>{editingTemplate ? "Edit Template" : "Add New Template"}</h2>
              </div>
              <button className="close-btn" onClick={() => setShowForm(false)}>×</button>
            </div>

            <form onSubmit={saveTemplate}>
              <label>
                Template Name *
                <input
                  required
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  placeholder="Enter template name"
                />
              </label>
              <label>
                Category *
                <select
                  value={formData.category}
                  onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                >
                  {categories.slice(1).map((item) => (
                    <option key={item} value={item}>{item}</option>
                  ))}
                </select>
              </label>
              <label>
                Description *
                <textarea
                  required
                  rows="3"
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  placeholder="Describe your template"
                />
              </label>
              <label>
                Tags <span className="optional">(comma separated)</span>
                <input
                  value={formData.tags}
                  onChange={(e) => setFormData({ ...formData, tags: e.target.value })}
                  placeholder="Portfolio, Responsive, Modern"
                />
              </label>
              <label>
                Preview HTML <span className="optional">(optional)</span>
                <textarea
                  rows="4"
                  value={formData.html}
                  onChange={(e) => setFormData({ ...formData, html: e.target.value })}
                  placeholder="<h1>Welcome</h1><p>Your template preview</p>"
                />
              </label>
              <div className="modal-actions">
                <button type="button" className="secondary-btn" onClick={() => setShowForm(false)}>
                  Cancel
                </button>
                <button type="submit" className="primary-btn">
                  {editingTemplate ? "Save Changes" : "Add Template"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {previewTemplate && (
        <div className="modal-backdrop" onMouseDown={(e) => {
          if (e.target === e.currentTarget) setPreviewTemplate(null);
        }}>
          <div className="modal preview-modal">
            <div className="modal-heading">
              <div>
                <p className="eyebrow">TEMPLATE PREVIEW</p>
                <h2>{previewTemplate.title}</h2>
              </div>
              <button className="close-btn" onClick={() => setPreviewTemplate(null)}>×</button>
            </div>
            <div className={`large-preview ${previewTemplate.color}`}>
              <div className="large-preview-inner">
                {previewTemplate.html ? (
                  <iframe
                    title={`${previewTemplate.title} preview`}
                    sandbox=""
                    srcDoc={`<!doctype html><html><head><meta name="viewport" content="width=device-width, initial-scale=1"><style>body{font-family:Arial,sans-serif;padding:40px;color:#242039;text-align:center}button{background:#7954dc;color:white;border:0;padding:12px 22px;border-radius:8px}h1{font-size:32px}</style></head><body>${previewTemplate.html}</body></html>`}
                  />
                ) : (
                  <div className="fallback-preview">
                    <h1>{previewTemplate.title}</h1>
                    <p>{previewTemplate.description}</p>
                  </div>
                )}
              </div>
            </div>
            <p className="preview-description">{previewTemplate.description}</p>
            <div className="tag-list">
              {previewTemplate.tags.map((tag) => <span key={tag}>{tag}</span>)}
            </div>
            <div className="modal-actions">
              <button className="secondary-btn" onClick={() => toggleFavorite(previewTemplate.id)}>
                {favorites.includes(previewTemplate.id) ? "♥ Saved" : "♡ Add to Favorites"}
              </button>
              <button className="primary-btn" onClick={() => setPreviewTemplate(null)}>
                Done
              </button>
            </div>
          </div>
        </div>
      )}

      {notice && <div className="toast">{notice}</div>}
    </div>
  );
}

export default App;
