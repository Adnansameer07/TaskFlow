import { useCallback, useEffect, useMemo, useState } from "react";
import {
  LayoutDashboard,
  CheckSquare,
  CalendarDays,
  ChartNoAxesCombined,
  Settings,
  Search,
  Bell,
  Plus,
  MoreHorizontal,
  Clock3,
  CircleCheck,
  Circle,
  ListFilter,
  Trash2,
  X,
  LoaderCircle,
  Pencil,
  AlertCircle,
  CalendarClock,
  TrendingUp,
  ClipboardList,
} from "lucide-react";
import {
  getTasks,
  createTask,
  updateTask,
  deleteTask,
} from "./services/taskService";
import "./App.css";

const EMPTY_FORM = {
  title: "",
  description: "",
  priority: "Medium",
  status: "Pending",
  dueDate: "",
};

const NAV_ITEMS = [
  { label: "Dashboard", icon: LayoutDashboard },
  { label: "My Tasks", icon: CheckSquare },
  { label: "Calendar", icon: CalendarDays },
  { label: "Analytics", icon: ChartNoAxesCombined },
];

function App() {
  const [tasks, setTasks] = useState([]);
  const [activePage, setActivePage] = useState("Dashboard");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");
  const [showForm, setShowForm] = useState(false);
  const [saving, setSaving] = useState(false);
  const [editingTask, setEditingTask] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);

  const loadTasks = useCallback(async () => {
    try {
      setError("");
      const data = await getTasks();
      setTasks(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(err.message || "Unable to load tasks. Check that the backend is running.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadTasks();
  }, [loadTasks]);

  const total = tasks.length;
  const inProgress = tasks.filter((task) => task.status === "In Progress").length;
  const completed = tasks.filter((task) => task.status === "Completed").length;
  const pending = tasks.filter((task) => task.status === "Pending").length;
  const highPriority = tasks.filter((task) => task.priority === "High").length;
  const completionRate = total ? Math.round((completed / total) * 100) : 0;

  const filteredTasks = useMemo(() => {
    const query = search.trim().toLowerCase();

    return tasks.filter((task) => {
      const matchesSearch =
        (task.title || "").toLowerCase().includes(query) ||
        (task.description || "").toLowerCase().includes(query);

      const matchesFilter = filter === "All" || task.status === filter;
      return matchesSearch && matchesFilter;
    });
  }, [tasks, search, filter]);

  const formatDate = (date) => {
    if (!date) return "No date";
    const parsed = new Date(date);
    if (Number.isNaN(parsed.getTime())) return "Invalid date";

    return parsed.toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  };

  const getDateInputValue = (date) => {
    if (!date) return "";
    const parsed = new Date(date);
    if (Number.isNaN(parsed.getTime())) return "";
    const year = parsed.getFullYear();
    const month = String(parsed.getMonth() + 1).padStart(2, "0");
    const day = String(parsed.getDate()).padStart(2, "0");
    return `${year}-${month}-${day}`;
  };

  const openCreateForm = () => {
    setEditingTask(null);
    setForm(EMPTY_FORM);
    setError("");
    setShowForm(true);
  };

  const openEditForm = (task) => {
    setEditingTask(task);
    setForm({
      title: task.title || "",
      description: task.description || "",
      priority: task.priority || "Medium",
      status: task.status || "Pending",
      dueDate: getDateInputValue(task.dueDate),
    });
    setError("");
    setShowForm(true);
  };

  const closeForm = () => {
    if (saving) return;
    setShowForm(false);
    setEditingTask(null);
    setForm(EMPTY_FORM);
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (!form.title.trim()) {
      setError("Please enter a task title.");
      return;
    }

    const taskData = {
      ...form,
      title: form.title.trim(),
      dueDate: form.dueDate || null,
    };

    try {
      setSaving(true);
      setError("");

      if (editingTask) {
        const updated = await updateTask(editingTask._id, taskData);
        setTasks((current) =>
          current.map((task) => (task._id === updated._id ? updated : task))
        );
      } else {
        await createTask(taskData);
        await loadTasks();
      }

      setShowForm(false);
      setEditingTask(null);
      setForm(EMPTY_FORM);
    } catch (err) {
      setError(err.message || "Unable to save the task.");
    } finally {
      setSaving(false);
    }
  };

  const handleStatusChange = async (task, newStatus) => {
    try {
      setError("");
      const updated = await updateTask(task._id, { status: newStatus });
      setTasks((current) =>
        current.map((item) => (item._id === updated._id ? updated : item))
      );
    } catch (err) {
      setError(err.message || "Unable to update task status.");
    }
  };

  const handleDelete = async (id) => {
    const confirmed = window.confirm("Are you sure you want to delete this task?");
    if (!confirmed) return;

    try {
      setError("");
      await deleteTask(id);
      setTasks((current) => current.filter((task) => task._id !== id));
    } catch (err) {
      setError(err.message || "Unable to delete the task.");
    }
  };

  const navigateTo = (page) => {
    setActivePage(page);
    setError("");
  };

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const datedTasks = tasks
    .filter((task) => task.dueDate)
    .slice()
    .sort((a, b) => new Date(a.dueDate) - new Date(b.dueDate));

  const upcomingTasks = datedTasks.filter((task) => {
    const due = new Date(task.dueDate);
    due.setHours(0, 0, 0, 0);
    return due >= today && task.status !== "Completed";
  });

  const overdueTasks = datedTasks.filter((task) => {
    const due = new Date(task.dueDate);
    due.setHours(0, 0, 0, 0);
    return due < today && task.status !== "Completed";
  });

  const renderTaskTable = (items, emptyMessage = "No tasks found.") => (
    <div className="task-table-wrap">
      <table className="task-table">
        <thead>
          <tr>
            <th>TASK NAME</th>
            <th>DUE DATE</th>
            <th>PRIORITY</th>
            <th>STATUS</th>
            <th>ACTIONS</th>
          </tr>
        </thead>
        <tbody>
          {loading ? (
            <tr>
              <td colSpan="5" className="empty-state">
                <LoaderCircle className="spin" size={22} />
                Loading tasks...
              </td>
            </tr>
          ) : items.length === 0 ? (
            <tr>
              <td colSpan="5" className="empty-state">
                {emptyMessage}
              </td>
            </tr>
          ) : (
            items.map((task) => (
              <tr key={task._id}>
                <td>
                  <div className="task-name">
                    <span className="task-checkbox" />
                    <div>
                      <strong>{task.title}</strong>
                      <small>{task.description || "No description"}</small>
                    </div>
                  </div>
                </td>
                <td className="due-date">{formatDate(task.dueDate)}</td>
                <td>
                  <span className={`priority ${(task.priority || "Medium").toLowerCase()}`}>
                    {task.priority || "Medium"}
                  </span>
                </td>
                <td>
                  <select
                    className={`status-select ${(task.status || "Pending").toLowerCase().replace(" ", "-")}`}
                    value={task.status || "Pending"}
                    onChange={(event) => handleStatusChange(task, event.target.value)}
                    aria-label={`Change status for ${task.title}`}
                  >
                    <option value="Pending">Pending</option>
                    <option value="In Progress">In Progress</option>
                    <option value="Completed">Completed</option>
                  </select>
                </td>
                <td>
                  <div className="task-actions">
                    <button
                      className="row-menu"
                      onClick={() => openEditForm(task)}
                      aria-label={`Edit ${task.title}`}
                      title="Edit task"
                      type="button"
                    >
                      <Pencil size={16} />
                    </button>
                    <button
                      className="row-menu delete-button"
                      onClick={() => handleDelete(task._id)}
                      aria-label={`Delete ${task.title}`}
                      title="Delete task"
                      type="button"
                    >
                      <Trash2 size={17} />
                    </button>
                  </div>
                </td>
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );

  const renderDashboard = () => (
    <section className="dashboard">
      <div className="welcome-row">
        <div>
          <p className="eyebrow">YOUR WORKSPACE</p>
          <h1>Welcome back, Adnan <span>✦</span></h1>
          <p className="welcome-subtitle">
            Here's what's happening with your tasks today.
          </p>
        </div>
        <button className="primary-button" onClick={openCreateForm} type="button">
          <Plus size={18} /> Create task
        </button>
      </div>

      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-top">
            <span>Total tasks</span>
            <div className="stat-icon purple"><CheckSquare size={18} /></div>
          </div>
          <h2>{total}</h2>
          <p>Tasks in your workspace</p>
        </div>
        <div className="stat-card">
          <div className="stat-top">
            <span>In progress</span>
            <div className="stat-icon blue"><Clock3 size={18} /></div>
          </div>
          <h2>{inProgress}</h2>
          <p>Currently being worked on</p>
        </div>
        <div className="stat-card">
          <div className="stat-top">
            <span>Completed</span>
            <div className="stat-icon green"><CircleCheck size={18} /></div>
          </div>
          <h2>{completed}</h2>
          <p>{completionRate}% completion rate</p>
        </div>
        <div className="stat-card">
          <div className="stat-top">
            <span>Pending</span>
            <div className="stat-icon orange"><Circle size={18} /></div>
          </div>
          <h2>{pending}</h2>
          <p>Waiting to get started</p>
        </div>
      </div>

      <div className="task-panel">
        <div className="panel-header">
          <div>
            <h2>Recent tasks</h2>
            <p>Keep track of your ongoing work.</p>
          </div>
          <button className="secondary-button" onClick={() => navigateTo("My Tasks")} type="button">
            View all tasks
          </button>
        </div>
        {renderTaskTable(tasks.slice(0, 5), "No tasks yet. Create your first task!")}
        <div className="panel-footer">
          <span>Showing {Math.min(tasks.length, 5)} of {total} tasks</span>
          <span>Synced with your workspace</span>
        </div>
      </div>
    </section>
  );

  const renderMyTasks = () => (
    <section className="dashboard">
      <div className="welcome-row">
        <div>
          <p className="eyebrow">TASK MANAGEMENT</p>
          <h1>My Tasks</h1>
          <p className="welcome-subtitle">Create, update and organize your work.</p>
        </div>
        <button className="primary-button" onClick={openCreateForm} type="button">
          <Plus size={18} /> Create task
        </button>
      </div>

      <div className="task-panel">
        <div className="panel-header">
          <div>
            <h2>All tasks</h2>
            <p>{filteredTasks.length} tasks match your current search and filter.</p>
          </div>
          <div className="filter-control">
            <ListFilter size={16} />
            <select value={filter} onChange={(event) => setFilter(event.target.value)}>
              <option value="All">All tasks</option>
              <option value="Pending">Pending</option>
              <option value="In Progress">In Progress</option>
              <option value="Completed">Completed</option>
            </select>
          </div>
        </div>
        {renderTaskTable(filteredTasks, "No tasks match your search or filter.")}
        <div className="panel-footer">
          <span>Showing {filteredTasks.length} of {total} tasks</span>
          <span>Use the pencil icon to edit a task</span>
        </div>
      </div>
    </section>
  );

  const renderCalendar = () => (
    <section className="dashboard">
      <div className="welcome-row">
        <div>
          <p className="eyebrow">SCHEDULE</p>
          <h1>Task Calendar</h1>
          <p className="welcome-subtitle">Tasks organized by their due dates.</p>
        </div>
        <button className="primary-button" onClick={openCreateForm} type="button">
          <Plus size={18} /> Create task
        </button>
      </div>

      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-top"><span>Scheduled tasks</span><CalendarDays size={18} /></div>
          <h2>{datedTasks.length}</h2>
          <p>Tasks with a due date</p>
        </div>
        <div className="stat-card">
          <div className="stat-top"><span>Upcoming</span><CalendarClock size={18} /></div>
          <h2>{upcomingTasks.length}</h2>
          <p>Due today or in the future</p>
        </div>
        <div className="stat-card">
          <div className="stat-top"><span>Overdue</span><AlertCircle size={18} /></div>
          <h2>{overdueTasks.length}</h2>
          <p>Past due and not completed</p>
        </div>
        <div className="stat-card">
          <div className="stat-top"><span>Completed</span><CircleCheck size={18} /></div>
          <h2>{datedTasks.filter((task) => task.status === "Completed").length}</h2>
          <p>Completed scheduled tasks</p>
        </div>
      </div>

      <div className="task-panel">
        <div className="panel-header">
          <div>
            <h2>Scheduled tasks</h2>
            <p>Ordered from the earliest due date.</p>
          </div>
        </div>
        {renderTaskTable(datedTasks, "No tasks have due dates yet. Add a due date when creating a task.")}
      </div>
    </section>
  );

  const renderAnalytics = () => (
    <section className="dashboard">
      <div className="welcome-row">
        <div>
          <p className="eyebrow">WORKSPACE INSIGHTS</p>
          <h1>Analytics</h1>
          <p className="welcome-subtitle">A live summary calculated from your saved tasks.</p>
        </div>
      </div>

      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-top"><span>Total tasks</span><ClipboardList size={18} /></div>
          <h2>{total}</h2>
          <p>All tasks in the workspace</p>
        </div>
        <div className="stat-card">
          <div className="stat-top"><span>Completion rate</span><TrendingUp size={18} /></div>
          <h2>{completionRate}%</h2>
          <p>{completed} of {total} tasks completed</p>
        </div>
        <div className="stat-card">
          <div className="stat-top"><span>High priority</span><AlertCircle size={18} /></div>
          <h2>{highPriority}</h2>
          <p>Tasks marked high priority</p>
        </div>
        <div className="stat-card">
          <div className="stat-top"><span>Overdue</span><CalendarClock size={18} /></div>
          <h2>{overdueTasks.length}</h2>
          <p>Uncompleted tasks past due</p>
        </div>
      </div>

      <div className="task-panel analytics-panel">
        <div className="panel-header">
          <div>
            <h2>Status breakdown</h2>
            <p>Distribution of tasks by current status.</p>
          </div>
        </div>
        {[
          { label: "Pending", value: pending, className: "pending-bar" },
          { label: "In Progress", value: inProgress, className: "progress-bar" },
          { label: "Completed", value: completed, className: "completed-bar" },
        ].map((item) => (
          <div className="analytics-row" key={item.label}>
            <div className="analytics-label">
              <span>{item.label}</span>
              <strong>{item.value} ({total ? Math.round((item.value / total) * 100) : 0}%)</strong>
            </div>
            <div className="analytics-track">
              <div
                className={`analytics-fill ${item.className}`}
                style={{ width: `${total ? (item.value / total) * 100 : 0}%` }}
              />
            </div>
          </div>
        ))}
      </div>
    </section>
  );

  const renderSettings = () => (
    <section className="dashboard">
      <div className="welcome-row">
        <div>
          <p className="eyebrow">PREFERENCES</p>
          <h1>Settings</h1>
          <p className="welcome-subtitle">TaskFlow workspace information.</p>
        </div>
      </div>

      <div className="task-panel settings-panel">
        <div className="panel-header">
          <div>
            <h2>Workspace details</h2>
            <p>Current application configuration.</p>
          </div>
        </div>
        <div className="settings-list">
          <div><span>Workspace name</span><strong>My Workspace</strong></div>
          <div><span>Workspace owner</span><strong>Adnan Sameer</strong></div>
          <div><span>Application</span><strong>TaskFlow</strong></div>
          <div><span>Frontend</span><strong>React + Vite</strong></div>
          <div><span>Backend</span><strong>Node.js + Express</strong></div>
          <div><span>Database</span><strong>MongoDB</strong></div>
          <div><span>Stored tasks</span><strong>{total}</strong></div>
        </div>
        <p className="settings-note">
          This page currently displays workspace information. Account and profile editing are not part of this assessment version.
        </p>
      </div>
    </section>
  );

  const pageContent = {
    Dashboard: renderDashboard,
    "My Tasks": renderMyTasks,
    Calendar: renderCalendar,
    Analytics: renderAnalytics,
    Settings: renderSettings,
  };

  return (
    <div className="app-layout">
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-icon"><CheckSquare size={21} /></div>
          <span>taskflow<span className="brand-dot">.</span></span>
        </div>

        <div className="workspace">
          <div className="workspace-avatar">A</div>
          <div>
            <strong>My Workspace</strong>
            <small>Personal account</small>
          </div>
          <MoreHorizontal size={19} className="workspace-more" />
        </div>

        <div className="nav-section">
          <p className="nav-label">WORKSPACE</p>
          {NAV_ITEMS.map(({ label, icon: Icon }) => (
            <button
              className={`nav-item ${activePage === label ? "active" : ""}`}
              key={label}
              type="button"
              onClick={() => navigateTo(label)}
            >
              <Icon size={18} />
              {label}
              {label === "My Tasks" && <span className="nav-count">{total}</span>}
            </button>
          ))}
        </div>

        <div className="sidebar-bottom">
          <button
            className={`nav-item ${activePage === "Settings" ? "active" : ""}`}
            type="button"
            onClick={() => navigateTo("Settings")}
          >
            <Settings size={18} /> Settings
          </button>
          <div className="profile">
            <div className="profile-avatar">AS</div>
            <div>
              <strong>Adnan Sameer</strong>
              <small>Personal workspace</small>
            </div>
            <MoreHorizontal size={18} />
          </div>
        </div>
      </aside>

      <main className="main-content">
        <header className="topbar">
          <div className="breadcrumb">
            Workspace <span>/</span> <strong>{activePage}</strong>
          </div>
          <div className="topbar-actions">
            <div className="search-box">
              <Search size={16} />
              <input
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search tasks..."
                aria-label="Search tasks"
              />
            </div>
            <button className="icon-button" aria-label="Notifications" type="button">
              <Bell size={19} />
            </button>
          </div>
        </header>

        {error && (
          <div className="error-message" role="alert">
            {error}
            <button onClick={() => setError("")} aria-label="Dismiss error" type="button">
              <X size={16} />
            </button>
          </div>
        )}

        {pageContent[activePage]()}
      </main>

      {showForm && (
        <div className="modal-overlay" onClick={closeForm}>
          <div className="task-modal" onClick={(event) => event.stopPropagation()}>
            <div className="modal-header">
              <div>
                <h2>{editingTask ? "Edit task" : "Create a task"}</h2>
                <p>{editingTask ? "Update the task details." : "Add a new item to your workspace."}</p>
              </div>
              <button className="modal-close" onClick={closeForm} type="button" aria-label="Close form">
                <X size={19} />
              </button>
            </div>

            <form onSubmit={handleSubmit}>
              <label htmlFor="task-title">Task title *</label>
              <input
                id="task-title"
                required
                maxLength={100}
                placeholder="What needs to be done?"
                value={form.title}
                onChange={(event) => setForm({ ...form, title: event.target.value })}
              />

              <label htmlFor="task-description">Description</label>
              <textarea
                id="task-description"
                placeholder="Add some details..."
                value={form.description}
                onChange={(event) => setForm({ ...form, description: event.target.value })}
              />

              <div className="form-row">
                <div>
                  <label htmlFor="task-priority">Priority</label>
                  <select
                    id="task-priority"
                    value={form.priority}
                    onChange={(event) => setForm({ ...form, priority: event.target.value })}
                  >
                    <option>Low</option>
                    <option>Medium</option>
                    <option>High</option>
                  </select>
                </div>
                <div>
                  <label htmlFor="task-status">Status</label>
                  <select
                    id="task-status"
                    value={form.status}
                    onChange={(event) => setForm({ ...form, status: event.target.value })}
                  >
                    <option>Pending</option>
                    <option>In Progress</option>
                    <option>Completed</option>
                  </select>
                </div>
              </div>

              <label htmlFor="task-due-date">Due date</label>
              <input
                id="task-due-date"
                type="date"
                value={form.dueDate}
                onChange={(event) => setForm({ ...form, dueDate: event.target.value })}
              />

              <div className="modal-actions">
                <button type="button" className="cancel-button" onClick={closeForm}>
                  Cancel
                </button>
                <button className="primary-button" disabled={saving} type="submit">
                  {saving ? "Saving..." : editingTask ? "Save changes" : "Create task"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;
