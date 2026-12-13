/* Enterprise Project Management Dashboard (EPM). Plain JavaScript, no build step. */

const ME = "m1";
const ME_NAME = "Shreyas More";
const ROLES = ["Admin", "Manager", "Employee"];
const STATUS_ORDER = ["To do", "In progress", "In review", "Done"];
const PROJECT_STATUSES = ["Planning", "In progress", "At risk", "Completed"];
const PRIORITIES = ["High", "Medium", "Low"];
const DEPTS = ["Product", "Design", "Engineering", "Marketing"];
const COLORS = ["#5b4bdb", "#d98a1e", "#1f9d6b", "#3b82f6", "#d64545", "#8b5cf6"];
const PALETTE = ["#5b4bdb", "#1f9d6b", "#d98a1e", "#d64545", "#3b82f6", "#8b5cf6"];
const LABELS = { overview: "Overview", projects: "Projects", tasks: "My tasks", kanban: "Kanban board", team: "Team", analytics: "Analytics", notifications: "Notifications", settings: "Settings" };

const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));
const esc = (value) => String(value ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const load = (key, fallback) => { try { const v = JSON.parse(localStorage.getItem(key)); return v ?? fallback; } catch { return fallback; } };
const parse = (iso) => new Date(iso + "T00:00:00");
const todayISO = () => new Date().toLocaleDateString("en-CA");
const today = () => parse(todayISO());
const addDaysISO = (n) => { const d = today(); d.setDate(d.getDate() + n); return d.toLocaleDateString("en-CA"); };
const fmtDate = (iso) => (iso ? parse(iso).toLocaleDateString("en-US", { month: "short", day: "2-digit", year: "numeric" }) : "");
const initials = (name) => name.split(" ").map((w) => w.charAt(0)).slice(0, 2).join("").toUpperCase();

const seed = {
  projects: [
    { id: "p1", name: "Airline Reservation & Operations Management System", desc: "Build and run the booking, reservation and operations workflows for airline services.", status: "In progress", progress: 68, start: "2026-10-01", due: "2026-12-18", team: ["m1", "m2", "m3"], color: "#5b4bdb", symbol: "A" },
    { id: "p2", name: "Global Cybersecurity Operations Center (SOC) Dashboard", desc: "Monitor, detect and respond to security incidents from one central dashboard.", status: "At risk", progress: 54, start: "2026-10-15", due: "2026-12-12", team: ["m1", "m3", "m5"], color: "#d64545", symbol: "S" },
    { id: "p3", name: "Enterprise Project Management Dashboard", desc: "Plan, track and deliver enterprise projects, tasks and team workloads.", status: "In progress", progress: 42, start: "2026-11-05", due: "2027-01-22", team: ["m1", "m2", "m4"], color: "#1f9d6b", symbol: "E" },
  ],
  team: [
    { id: "m1", name: "Shreyas More", role: "Product Manager", dept: "Product", color: "#5b4bdb", initials: "SM" },
    { id: "m2", name: "Aishwarya Iyer", role: "Lead Designer", dept: "Design", color: "#d98a1e", initials: "AI" },
    { id: "m3", name: "Sahil Khanna", role: "Frontend Developer", dept: "Engineering", color: "#3b82f6", initials: "SK" },
    { id: "m4", name: "Yash Patil", role: "Marketing Lead", dept: "Marketing", color: "#8b5cf6", initials: "YP" },
    { id: "m5", name: "Aryan Sharma", role: "Backend Developer", dept: "Engineering", color: "#1f9d6b", initials: "AS" },
    { id: "m6", name: "Priya Nair", role: "UX Researcher", dept: "Design", color: "#d64545", initials: "PN" },
  ],
  tasks: [
    { id: "t1", title: "Finalize booking flow wireframes", project: "p1", priority: "High", status: "In progress", due: "2026-12-18", assignee: "Shreyas More" },
    { id: "t2", title: "Review alert triage playbook", project: "p2", priority: "Medium", status: "To do", due: "2026-12-19", assignee: "Shreyas More" },
    { id: "t3", title: "Write onboarding email copy", project: "p3", priority: "Medium", status: "Done", due: "2026-12-03", assignee: "Shreyas More" },
    { id: "t4", title: "Prepare dashboard design tokens", project: "p3", priority: "Low", status: "In review", due: "2026-12-20", assignee: "Aishwarya Iyer" },
    { id: "t5", title: "Fix responsive header layout", project: "p1", priority: "High", status: "Done", due: "2026-12-04", assignee: "Sahil Khanna" },
    { id: "t6", title: "Audit SOC alert rules", project: "p2", priority: "Medium", status: "In progress", due: "2026-12-21", assignee: "Aryan Sharma" },
    { id: "t7", title: "Draft project launch announcement", project: "p3", priority: "Low", status: "To do", due: "2026-12-24", assignee: "Yash Patil" },
    { id: "t8", title: "Map legacy passenger data fields", project: "p1", priority: "High", status: "In review", due: "2026-12-22", assignee: "Priya Nair" },
  ],
  notifications: [
    { id: "n1", title: "Task assigned to you", text: "Shreyas, you were assigned \"Finalize booking flow wireframes\".", time: "10 minutes ago", unread: true },
    { id: "n2", title: "Project deadline approaching", text: "Global Cybersecurity Operations Center (SOC) Dashboard is due in 5 days.", time: "1 hour ago", unread: true },
    { id: "n3", title: "New comment on a task", text: "Aishwarya Iyer commented on \"Prepare dashboard design tokens\".", time: "Yesterday", unread: true },
    { id: "n4", title: "Weekly summary ready", text: "Your weekly project progress report is ready to review.", time: "Yesterday", unread: false },
  ],
  activity: [
    { text: "Sahil Khanna completed a task: Fix responsive header layout", time: "12 min ago" },
    { text: "Sahil Khanna updated Airline Reservation & Operations Management System", time: "48 min ago" },
    { text: "Yash Patil added a comment to Enterprise Project Management Dashboard", time: "2 hours ago" },
  ],
};

const defaults = { theme: "light", compact: false, email: true, weekly: true, defaultRole: "Admin" };
let projects = load("epm_projects", seed.projects);
let team = load("epm_team", seed.team);
let tasks = load("epm_tasks", seed.tasks);
let notifications = load("epm_notifications", seed.notifications);
let activity = load("epm_activity", seed.activity);
let settings = { ...defaults, ...load("epm_settings", {}) };
let role = load("epm_role", settings.defaultRole);
let activePage = "overview";
let projectSearch = "", projectFilter = "All";
let taskSearch = "", taskFilter = "All";
let teamSearch = "", teamDept = "All";
let kanbanProject = "All";

function persist() {
  localStorage.setItem("epm_projects", JSON.stringify(projects));
  localStorage.setItem("epm_team", JSON.stringify(team));
  localStorage.setItem("epm_tasks", JSON.stringify(tasks));
  localStorage.setItem("epm_notifications", JSON.stringify(notifications));
  localStorage.setItem("epm_activity", JSON.stringify(activity));
  localStorage.setItem("epm_settings", JSON.stringify(settings));
  localStorage.setItem("epm_role", JSON.stringify(role));
}

/* ---------- data helpers ---------- */
const myTasks = () => tasks.filter((t) => t.assignee === ME_NAME);
const visibleTasks = () => (role === "Employee" ? myTasks() : tasks);
const visibleProjects = () => (role === "Employee" ? projects.filter((p) => p.team.includes(ME)) : projects);
const filteredProjects = () => visibleProjects().filter((p) => (projectFilter === "All" || p.status === projectFilter) && p.name.toLowerCase().includes(projectSearch.toLowerCase()));
const memberByName = (name) => team.find((m) => m.name === name);
const workload = () => team.map((m) => ({ label: m.name, value: tasks.filter((t) => t.assignee === m.name && t.status !== "Done").length })).filter((d) => d.value > 0);
const statusClass = (s) => ({ Completed: "ok", Done: "ok", Planning: "muted", "To do": "muted", "At risk": "danger" })[s] || "info";
const priorityClass = (p) => ({ High: "danger", Medium: "warn", Low: "muted" })[p] || "muted";
const badge = (text, cls = statusClass(text)) => `<span class="badge ${cls}">${esc(text)}</span>`;
const avatar = (m) => (m ? `<span class="av" style="background:${m.color}" title="${esc(m.name)}">${esc(m.initials)}</span>` : "");

function addActivity(text) {
  activity.unshift({ text, time: "Just now" });
  activity = activity.slice(0, 20);
}
function notify(message) {
  notifications.unshift({ id: `n${Date.now()}`, title: message, text: "Your workspace was updated.", time: "Just now", unread: true });
}

/* ---------- charts (SVG, native hover titles) ---------- */
function barChart(data) {
  const w = 320, h = 200, pad = 26;
  const max = Math.max(1, ...data.map((d) => d.value));
  const slot = (w - pad * 2) / Math.max(1, data.length);
  const bw = Math.max(12, slot * 0.55);
  const bars = data.map((d, i) => {
    const bh = (d.value / max) * (h - pad * 2);
    const x = pad + i * slot + (slot - bw) / 2;
    const y = h - pad - bh;
    return `<g class="chart-col"><rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${bw.toFixed(1)}" height="${bh.toFixed(1)}" rx="4" style="fill:var(--primary)"><title>${esc(d.label)}: ${d.value}</title></rect><text x="${(x + bw / 2).toFixed(1)}" y="${h - 8}" text-anchor="middle" class="axis">${esc(d.label)}</text></g>`;
  }).join("");
  return `<svg class="chart" viewBox="0 0 ${w} ${h}" role="img" aria-label="Bar chart">${bars}</svg>`;
}

function donut(data) {
  const total = data.reduce((s, d) => s + d.value, 0);
  const r = 60, c = 2 * Math.PI * r;
  let offset = 0;
  const arcs = data.map((d, i) => {
    const len = total ? (d.value / total) * c : 0;
    const arc = `<circle cx="90" cy="90" r="${r}" fill="none" stroke="${PALETTE[i % PALETTE.length]}" stroke-width="22" stroke-dasharray="${len} ${c - len}" stroke-dashoffset="${-offset}" transform="rotate(-90 90 90)"><title>${esc(d.label)}: ${d.value}</title></circle>`;
    offset += len;
    return arc;
  }).join("");
  const legend = data.map((d, i) => `<li><i style="background:${PALETTE[i % PALETTE.length]}"></i>${esc(d.label)} <b>${d.value}</b></li>`).join("");
  return `<div class="donut-wrap"><svg class="donut" viewBox="0 0 180 180" role="img" aria-label="Donut chart"><circle cx="90" cy="90" r="${r}" fill="none" style="stroke:var(--border)" stroke-width="22"/>${arcs}<text x="90" y="98" text-anchor="middle" class="donut-total">${total}</text></svg><ul class="legend">${legend || '<li class="muted">No data</li>'}</ul></div>`;
}

/* ---------- pages ---------- */
function renderOverview() {
  const ps = visibleProjects(), ts = visibleTasks(), now = today();
  const hour = new Date().getHours();
  const greeting = hour < 12 ? "morning" : hour < 18 ? "afternoon" : "evening";
  const kpis = [
    ["Total projects", ps.length],
    ["Tasks completed", ts.filter((t) => t.status === "Done").length],
    ["Team members", team.length],
    ["Overdue tasks", ts.filter((t) => t.status !== "Done" && parse(t.due) < now).length],
  ];
  const overview = barChart(STATUS_ORDER.map((s) => ({ label: s, value: ts.filter((t) => t.status === s).length })));
  let body;
  if (role === "Employee") {
    const open = ts.filter((t) => t.status !== "Done");
    body = `<div class="grid-2">
      <section class="card"><div class="card-head"><h3>My open tasks</h3><button class="link" data-go="tasks">View all</button></div>
        <ul class="list">${open.map((t) => `<li><span>${esc(t.title)}</span>${badge(t.status)}</li>`).join("") || '<li class="muted">No open tasks.</li>'}</ul></section>
      <section class="card"><h3>Task overview</h3>${overview}</section></div>`;
  } else {
    const progress = `<section class="card"><div class="card-head"><h3>Project progress</h3><button class="link" data-go="projects">View all projects</button></div>
      <div class="table-wrap"><table class="projects-table"><thead><tr><th>Project</th><th>Status</th><th>Progress</th><th>Due</th></tr></thead><tbody>
      ${ps.map((p) => `<tr><td>${esc(p.name)}</td><td>${badge(p.status)}</td><td><span class="bar mini"><span style="width:${p.progress}%"></span></span> <span class="small">${p.progress}%</span></td><td class="small">${fmtDate(p.due)}</td></tr>`).join("")}
      </tbody></table></div></section>`;
    const feed = `<section class="card"><h3>Activity feed</h3><ul class="feed">${activity.slice(0, 5).map((a) => `<li><p>${esc(a.text)}</p><small class="muted">${esc(a.time)}</small></li>`).join("")}</ul></section>`;
    const side = role === "Manager"
      ? `<section class="card"><h3>Team workload</h3>${donut(workload())}</section>`
      : `<section class="card"><h3>Access overview</h3>${barChart(DEPTS.map((d) => ({ label: d, value: team.filter((m) => m.dept === d).length })))}</section>`;
    body = `<div class="grid-2">${progress}${feed}</div><div class="grid-2"><section class="card"><h3>Task overview</h3>${overview}</section>${side}</div>`;
  }
  $("#page-overview").innerHTML = `
    <div class="page-head">
      <div><p class="small muted">${new Date().toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric", year: "numeric" })}</p>
        <h1>Good ${greeting}, ${esc(ME_NAME.split(" ")[0])}</h1>
        <p class="muted">Here is what is happening across your workspace today.</p></div>
      <div class="head-actions"><span class="badge info">${esc(role)} view</span><button class="btn primary" data-open="project">+ New project</button></div>
    </div>
    <div class="kpis">${kpis.map(([label, value]) => `<div class="card kpi"><span class="small muted">${label}</span><span class="stat-value">${value}</span></div>`).join("")}</div>
    ${body}`;
}

function renderProjects() {
  $("#page-projects").innerHTML = `
    <div class="page-head"><div><h1>Projects</h1><p class="muted">Plan, track, and deliver work across your organization.</p></div>
      <button class="btn primary" data-open="project">+ New project</button></div>
    <div class="toolbar">
      <input id="projectSearch" class="search" type="search" placeholder="Search projects" aria-label="Search projects" value="${esc(projectSearch)}" />
      <select id="projectFilter" class="select" aria-label="Filter by status"><option>All</option>${PROJECT_STATUSES.map((s) => `<option${s === projectFilter ? " selected" : ""}>${s}</option>`).join("")}</select>
    </div>
    <div class="cards-3" id="projectGrid"></div>
    <section class="card"><div class="card-head"><h3>Timeline</h3><span class="small muted">Planned start to due date</span></div><div id="projectTimeline"></div></section>`;
  renderProjectGrid();
}

function projectCard(p) {
  return `<article class="card project-card">
    <div class="card-top"><span class="symbol" style="background:${p.color}">${esc(p.symbol)}</span>${badge(p.status)}</div>
    <h3>${esc(p.name)}</h3><p class="small muted">${esc(p.desc)}</p>
    <div class="progress-row"><span class="small muted">Progress</span><b>${p.progress}%</b></div>
    <div class="bar"><span style="width:${p.progress}%"></span></div>
    <div class="card-foot"><div class="avatars">${p.team.map((id) => avatar(team.find((m) => m.id === id))).join("")}</div><span class="small muted">Due ${fmtDate(p.due)}</span></div>
  </article>`;
}

function timeline(list) {
  if (!list.length) return '<p class="muted">No projects to show.</p>';
  const t = (iso) => parse(iso).getTime();
  const min = Math.min(...list.map((p) => t(p.start)));
  const max = Math.max(...list.map((p) => t(p.due)));
  const span = Math.max(1, max - min);
  return list.map((p) => {
    const left = ((t(p.start) - min) / span) * 100;
    const width = Math.min(Math.max(4, ((t(p.due) - t(p.start)) / span) * 100), 100 - left);
    return `<div class="tl-row"><span class="tl-name" title="${esc(p.name)}">${esc(p.name)}</span>
      <div class="tl-track"><span class="tl-bar" style="left:${left.toFixed(2)}%;width:${width.toFixed(2)}%;background:${p.color}" title="${esc(p.name)}: ${fmtDate(p.start)} to ${fmtDate(p.due)}"></span></div></div>`;
  }).join("");
}

function renderProjectGrid() {
  const list = filteredProjects();
  $("#projectGrid").innerHTML = list.map(projectCard).join("") || '<p class="muted">No projects match these filters.</p>';
  $("#projectTimeline").innerHTML = timeline(list);
}

function renderTasks() {
  const mine = myTasks(), now = today(), week = new Date(now);
  week.setDate(week.getDate() + 7);
  const stats = [
    ["assigned", "Assigned to me", mine.length],
    ["week", "Due this week", mine.filter((t) => t.status !== "Done" && parse(t.due) >= now && parse(t.due) <= week).length],
    ["completed", "Completed", mine.filter((t) => t.status === "Done").length],
    ["overdue", "Overdue", mine.filter((t) => t.status !== "Done" && parse(t.due) < now).length],
  ];
  $("#page-tasks").innerHTML = `
    <div class="page-head"><div><h1>My tasks</h1><p class="muted">Stay on top of your priorities and upcoming deadlines.</p></div>
      <button class="btn primary" data-open="task">+ Add task</button></div>
    <div class="stats">${stats.map(([key, label, value]) => `<div class="card"><span class="stat-value" data-stat="${key}">${value}</span><span class="small muted">${label}</span></div>`).join("")}</div>
    <div class="toolbar">
      <input id="taskSearch" class="search" type="search" placeholder="Search tasks" aria-label="Search tasks" value="${esc(taskSearch)}" />
      <select id="taskFilter" class="select" aria-label="Filter by status"><option>All</option>${STATUS_ORDER.map((s) => `<option${s === taskFilter ? " selected" : ""}>${s}</option>`).join("")}</select>
    </div>
    <div id="taskTable"></div>`;
  renderTaskTable();
}

function taskRow(t) {
  const p = projects.find((x) => x.id === t.project);
  const done = t.status === "Done";
  return `<tr>
    <td><label class="check"><input type="checkbox" data-task-done="${t.id}" ${done ? "checked" : ""} aria-label="Mark ${esc(t.title)} done" /><span class="${done ? "done" : ""}">${esc(t.title)}</span></label></td>
    <td class="small">${esc(p ? p.name : "")}</td>
    <td>${badge(t.priority, priorityClass(t.priority))}</td>
    <td><select class="select sm" data-task-status="${t.id}" aria-label="Status of ${esc(t.title)}">${STATUS_ORDER.map((s) => `<option${s === t.status ? " selected" : ""}>${s}</option>`).join("")}</select></td>
    <td class="small">${fmtDate(t.due)}</td>
    <td><button class="link danger" data-task-delete="${t.id}">Delete</button></td>
  </tr>`;
}

function renderTaskTable() {
  const q = taskSearch.toLowerCase();
  const list = myTasks().filter((t) => (taskFilter === "All" || t.status === taskFilter) && t.title.toLowerCase().includes(q));
  $("#taskTable").innerHTML = `<section class="card table-wrap"><table>
    <thead><tr><th>Task</th><th>Project</th><th>Priority</th><th>Status</th><th>Due date</th><th><span class="sr">Actions</span></th></tr></thead>
    <tbody>${list.map(taskRow).join("") || '<tr><td colspan="6" class="muted">No tasks match these filters.</td></tr>'}</tbody></table></section>`;
}

function kanbanCard(t) {
  const p = projects.find((x) => x.id === t.project);
  return `<article class="k-card" draggable="true" data-task-id="${t.id}">
    ${badge(`${t.priority} priority`, priorityClass(t.priority))}
    <h4>${esc(t.title)}</h4><p class="small muted">${esc(p ? p.name : "")}</p>
    <div class="k-foot">${avatar(memberByName(t.assignee))}<span class="small muted">${fmtDate(t.due)}</span></div>
  </article>`;
}

function renderBoard() {
  const list = tasks.filter((t) => kanbanProject === "All" || t.project === kanbanProject);
  $("#board").innerHTML = STATUS_ORDER.map((s) => {
    const items = list.filter((t) => t.status === s);
    return `<section class="kanban-col" data-column="${s}" aria-label="${s}">
      <header><span>${s}</span><span class="count">${items.length}</span></header>${items.map(kanbanCard).join("")}</section>`;
  }).join("");
}

function renderKanban() {
  $("#page-kanban").innerHTML = `
    <div class="page-head"><div><h1>Kanban board</h1><p class="muted">Move work forward with a clear view of every task.</p></div>
      <div class="head-actions">
        <select id="kanbanProject" class="select" aria-label="Project"><option value="All">All projects</option>${projects.map((p) => `<option value="${p.id}"${p.id === kanbanProject ? " selected" : ""}>${esc(p.name)}</option>`).join("")}</select>
        <button class="btn primary" data-open="task">+ Add task</button>
      </div></div>
    <p class="small muted">Drag cards between columns to update their status.</p>
    <div class="kanban" id="board"></div>`;
  renderBoard();
}

function memberCard(m) {
  const mine = tasks.filter((t) => t.assignee === m.name);
  const open = mine.filter((t) => t.status !== "Done").length;
  const pct = mine.length ? Math.round(((mine.length - open) / mine.length) * 100) : 0;
  return `<article class="card member-card">
    <div class="card-top"><span class="av av-lg" style="background:${m.color}">${esc(m.initials)}</span><button class="link danger" data-member-remove="${m.id}">Remove</button></div>
    <div><h3>${esc(m.name)}</h3><p class="small muted">${esc(m.role)}</p><p class="small muted">${esc(m.dept)}</p></div>
    <div class="member-meta">
      <div><b>${mine.length}</b><span class="small muted">Assigned</span></div>
      <div><b>${open}</b><span class="small muted">Open</span></div>
      <div><b>${pct}%</b><span class="small muted">Done</span></div>
    </div></article>`;
}

function renderTeamGrid() {
  const q = teamSearch.toLowerCase();
  const list = team.filter((m) => (teamDept === "All" || m.dept === teamDept) && `${m.name} ${m.role}`.toLowerCase().includes(q));
  $("#teamGrid").innerHTML = list.map(memberCard).join("") || '<p class="muted">No members match these filters.</p>';
  $("#teamCount").textContent = `${team.length} members`;
}

function renderTeam() {
  $("#page-team").innerHTML = `
    <div class="page-head"><div><h1>Team</h1><p class="muted">Manage your people, roles, and collaboration.</p></div>
      <button class="btn primary" data-open="member">+ Invite member</button></div>
    <div class="toolbar">
      <input id="teamSearch" class="search" type="search" placeholder="Search members" aria-label="Search members" value="${esc(teamSearch)}" />
      <select id="teamDept" class="select" aria-label="Filter by department"><option>All</option>${DEPTS.map((d) => `<option${d === teamDept ? " selected" : ""}>${d}</option>`).join("")}</select>
      <span class="small muted" id="teamCount"></span>
    </div>
    <div class="cards-3" id="teamGrid"></div>`;
  renderTeamGrid();
}

function renderAnalytics() {
  const done = tasks.filter((t) => t.status === "Done").length;
  const utilised = team.filter((m) => tasks.some((t) => t.assignee === m.name && t.status !== "Done")).length;
  const kpis = [
    ["Delivery rate", tasks.length ? `${Math.round((done / tasks.length) * 100)}%` : "0%"],
    ["Open tasks", tasks.length - done],
    ["Team utilisation", team.length ? `${Math.round((utilised / team.length) * 100)}%` : "0%"],
    ["Projects at risk", projects.filter((p) => p.status === "At risk").length],
  ];
  $("#page-analytics").innerHTML = `
    <div class="page-head"><div><h1>Analytics</h1><p class="muted">Understand performance and make informed decisions.</p></div>
      <button class="btn" data-export="csv">Export report (CSV)</button></div>
    <div class="kpis">${kpis.map(([label, value]) => `<div class="card kpi"><span class="small muted">${label}</span><span class="stat-value">${value}</span></div>`).join("")}</div>
    <div class="grid-2">
      <section class="card"><div class="card-head"><h3>Project performance</h3><span class="small muted">Completion by project</span></div>
        ${projects.map((p) => `<div class="perf-row"><span>${esc(p.name)}</span><div class="bar"><span style="width:${p.progress}%"></span></div><b>${p.progress}%</b></div>`).join("")}</section>
      <section class="card"><h3>Task distribution</h3>${donut(STATUS_ORDER.map((s) => ({ label: s, value: tasks.filter((t) => t.status === s).length })))}</section>
    </div>`;
}

function renderNotifications() {
  $("#page-notifications").innerHTML = `
    <div class="page-head"><div><h1>Notifications</h1><p class="muted">Important updates from your projects and team.</p></div>
      <button class="btn" data-mark-read>Mark all as read</button></div>
    <section class="card">${notifications.map((n) => `<article class="notif ${n.unread ? "unread" : ""}">
      <span class="notif-icon" aria-hidden="true">&bull;</span>
      <div><strong>${esc(n.title)}</strong><p class="small muted">${esc(n.text)}</p><small class="muted">${esc(n.time)}</small></div>
      ${n.unread ? '<span class="unread-dot" title="Unread"></span>' : ""}</article>`).join("") || '<p class="muted">No notifications.</p>'}</section>`;
}

function renderSettings() {
  $("#page-settings").innerHTML = `
    <div class="page-head"><div><h1>Settings</h1><p class="muted">Manage your workspace preferences.</p></div></div>
    <section class="card settings">
      <h3>General preferences</h3>
      <div class="setting-row"><div><strong>Appearance</strong><p class="small muted">Choose your preferred interface theme.</p></div>
        <select id="setTheme" class="select" aria-label="Appearance"><option value="light"${settings.theme === "light" ? " selected" : ""}>Light</option><option value="dark"${settings.theme === "dark" ? " selected" : ""}>Dark</option></select></div>
      <div class="setting-row"><div><strong>Compact sidebar</strong><p class="small muted">Use a narrower navigation sidebar.</p></div>
        <input id="setCompact" type="checkbox"${settings.compact ? " checked" : ""} aria-label="Compact sidebar" /></div>
      <div class="setting-row"><div><strong>Email notifications</strong><p class="small muted">Receive important updates by email.</p></div>
        <input id="setEmail" type="checkbox"${settings.email ? " checked" : ""} aria-label="Email notifications" /></div>
      <div class="setting-row"><div><strong>Weekly summary</strong><p class="small muted">Get a weekly report of project progress.</p></div>
        <input id="setWeekly" type="checkbox"${settings.weekly ? " checked" : ""} aria-label="Weekly summary" /></div>
      <div class="setting-row"><div><strong>Default dashboard role</strong><p class="small muted">Choose which dashboard opens by default.</p></div>
        <select id="setRole" class="select" aria-label="Default dashboard role">${ROLES.map((r) => `<option${r === settings.defaultRole ? " selected" : ""}>${r}</option>`).join("")}</select></div>
      <div class="form-actions" style="margin-top:14px"><button id="savePrefs" class="btn primary">Save preferences</button></div>
    </section>`;
}

const renderers = { overview: renderOverview, projects: renderProjects, tasks: renderTasks, kanban: renderKanban, team: renderTeam, analytics: renderAnalytics, notifications: renderNotifications, settings: renderSettings };

/* ---------- navigation and chrome ---------- */
function renderChrome() {
  $("#projectCount").textContent = projects.length;
  $("#notifDot").hidden = !notifications.some((n) => n.unread);
  $("#roleSelect").value = role;
  $("#themeBtn").textContent = settings.theme === "dark" ? "Light mode" : "Dark mode";
}

function applyAppearance() {
  document.body.classList.toggle("dark", settings.theme === "dark");
  document.body.classList.toggle("compact", settings.compact);
  renderChrome();
}

function refresh() {
  renderChrome();
  renderers[activePage]();
}

function go(page) {
  activePage = page;
  $$(".page").forEach((s) => s.classList.toggle("active", s.id === `page-${page}`));
  $$(".nav-item").forEach((n) => n.classList.toggle("active", n.dataset.page === page));
  $("#crumb").textContent = LABELS[page];
  document.body.classList.remove("menu-open");
  renderers[page]();
  window.scrollTo(0, 0);
}

/* ---------- actions ---------- */
function setTaskStatus(id, status) {
  const task = tasks.find((t) => t.id === id);
  if (!task) return;
  task.status = status;
  addActivity(`${ME_NAME} moved "${task.title}" to ${status}`);
  persist();
  refresh();
  toast(`Status updated to ${status}`);
}

function deleteTask(id) {
  const task = tasks.find((t) => t.id === id);
  tasks = tasks.filter((t) => t.id !== id);
  addActivity(`${ME_NAME} deleted "${task ? task.title : "a task"}"`);
  persist();
  refresh();
  toast("Task deleted");
}

function removeMember(id) {
  const m = team.find((x) => x.id === id);
  if (!m || !confirm(`Remove ${m.name} from the team?`)) return;
  team = team.filter((x) => x.id !== id);
  projects.forEach((p) => { p.team = p.team.filter((x) => x !== id); });
  addActivity(`${ME_NAME} removed ${m.name} from the team`);
  persist();
  refresh();
  toast(`${m.name} removed`);
}

function markAllRead() {
  notifications = notifications.map((n) => ({ ...n, unread: false }));
  persist();
  refresh();
}

function toggleTheme() {
  settings = { ...settings, theme: settings.theme === "dark" ? "light" : "dark" };
  applyAppearance();
  persist();
  if (activePage === "settings") renderSettings();
  toast(settings.theme === "dark" ? "Dark mode on" : "Light mode on");
}

function savePreferences() {
  settings = {
    ...settings,
    theme: $("#setTheme").value,
    compact: $("#setCompact").checked,
    email: $("#setEmail").checked,
    weekly: $("#setWeekly").checked,
    defaultRole: $("#setRole").value,
  };
  applyAppearance();
  persist();
  toast("Preferences saved");
}

function exportCsv() {
  const rows = [["Project", "Status", "Progress (%)", "Start", "Due"], ...projects.map((p) => [p.name, p.status, p.progress, p.start, p.due])];
  const csv = rows.map((r) => r.map((v) => `"${String(v).replace(/"/g, '""')}"`).join(",")).join("\n");
  const url = URL.createObjectURL(new Blob([csv], { type: "text/csv" }));
  const a = document.createElement("a");
  a.href = url;
  a.download = "epm-projects-report.csv";
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
  toast("Report exported");
}

let toastTimer;
function toast(message) {
  const el = $("#toast");
  el.textContent = message;
  el.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { el.hidden = true; }, 2600);
}

/* ---------- modal forms ---------- */
const FORMS = {
  project: {
    title: "New project",
    fields: () => `
      <label>Project name<input name="name" required /></label>
      <label>Description<textarea name="desc" rows="3"></textarea></label>
      <label>Status<select name="status">${PROJECT_STATUSES.map((s) => `<option>${s}</option>`).join("")}</select></label>
      <label>Due date<input name="due" type="date" required value="${addDaysISO(30)}" /></label>`,
  },
  task: {
    title: "New task",
    fields: () => `
      <label>Task title<input name="title" required /></label>
      <label>Project<select name="project">${projects.map((p) => `<option value="${p.id}">${esc(p.name)}</option>`).join("")}</select></label>
      <label>Priority<select name="priority">${PRIORITIES.map((p) => `<option>${p}</option>`).join("")}</select></label>
      <label>Status<select name="status">${STATUS_ORDER.map((s) => `<option>${s}</option>`).join("")}</select></label>
      <label>Assignee<select name="assignee">${team.map((m) => `<option>${esc(m.name)}</option>`).join("")}</select></label>
      <label>Due date<input name="due" type="date" required value="${addDaysISO(7)}" /></label>`,
  },
  member: {
    title: "Invite member",
    fields: () => `
      <label>Full name<input name="name" required /></label>
      <label>Role<input name="role" required /></label>
      <label>Department<select name="dept">${DEPTS.map((d) => `<option>${d}</option>`).join("")}</select></label>`,
  },
};

function openModal(type) {
  const cfg = FORMS[type];
  const form = $("#modalForm");
  form.dataset.type = type;
  $("#modalTitle").textContent = cfg.title;
  form.innerHTML = `${cfg.fields()}
    <div class="form-actions"><button type="button" class="btn ghost" data-close>Cancel</button><button type="submit" class="btn primary">Save</button></div>`;
  $("#modal").hidden = false;
  const first = form.querySelector("input, select, textarea");
  if (first) first.focus();
}

function closeModal() {
  $("#modal").hidden = true;
}

function saveModal(form) {
  const d = Object.fromEntries(new FormData(form));
  const type = form.dataset.type;
  let message = "";
  if (type === "project") {
    const name = d.name.trim();
    projects.push({ id: `p${Date.now()}`, name, desc: (d.desc || "").trim(), status: d.status, progress: 0, start: todayISO(), due: d.due, team: [ME], color: COLORS[projects.length % COLORS.length], symbol: name.charAt(0).toUpperCase() });
    addActivity(`${ME_NAME} created ${name}`);
    notify("Project created");
    message = "Project created";
  } else if (type === "task") {
    const title = d.title.trim();
    tasks.push({ id: `t${Date.now()}`, title, project: d.project, priority: d.priority, status: d.status, due: d.due, assignee: d.assignee });
    addActivity(`${ME_NAME} added the task "${title}"`);
    notify("Task added");
    message = "Task added";
  } else if (type === "member") {
    const name = d.name.trim();
    team.push({ id: `m${Date.now()}`, name, role: d.role.trim(), dept: d.dept, color: COLORS[team.length % COLORS.length], initials: initials(name) });
    addActivity(`${ME_NAME} invited ${name} to the team`);
    notify("Member invited");
    message = "Member invited";
  }
  persist();
  closeModal();
  refresh();
  toast(message);
}

/* ---------- events ---------- */
document.addEventListener("click", (e) => {
  const t = e.target;
  const nav = t.closest(".nav-item");
  if (nav) return go(nav.dataset.page);
  const link = t.closest("[data-go]");
  if (link) return go(link.dataset.go);
  const open = t.closest("[data-open]");
  if (open) return openModal(open.dataset.open);
  if (t.closest("[data-close]") || t === $("#modal")) return closeModal();
  const del = t.closest("[data-task-delete]");
  if (del) return deleteTask(del.dataset.taskDelete);
  const rm = t.closest("[data-member-remove]");
  if (rm) return removeMember(rm.dataset.memberRemove);
  if (t.closest("[data-mark-read]")) return markAllRead();
  if (t.closest("[data-export]")) return exportCsv();
  if (t.closest("#savePrefs")) return savePreferences();
  if (t.closest("#themeBtn")) return toggleTheme();
  if (t.closest("#menuBtn")) return document.body.classList.toggle("menu-open");
});

document.addEventListener("change", (e) => {
  const t = e.target;
  if (t.id === "projectFilter") { projectFilter = t.value; return renderProjectGrid(); }
  if (t.id === "taskFilter") { taskFilter = t.value; return renderTaskTable(); }
  if (t.id === "kanbanProject") { kanbanProject = t.value; return renderBoard(); }
  if (t.id === "teamDept") { teamDept = t.value; return renderTeamGrid(); }
  if (t.id === "roleSelect") { role = t.value; persist(); return refresh(); }
  if (t.dataset.taskStatus) return setTaskStatus(t.dataset.taskStatus, t.value);
  if (t.dataset.taskDone) return setTaskStatus(t.dataset.taskDone, t.checked ? "Done" : "In progress");
});

document.addEventListener("input", (e) => {
  const t = e.target;
  if (t.id === "projectSearch") { projectSearch = t.value; return renderProjectGrid(); }
  if (t.id === "taskSearch") { taskSearch = t.value; return renderTaskTable(); }
  if (t.id === "teamSearch") { teamSearch = t.value; return renderTeamGrid(); }
});

document.addEventListener("dragstart", (e) => {
  const card = e.target.closest ? e.target.closest(".k-card") : null;
  if (!card) return;
  e.dataTransfer.setData("text/plain", card.dataset.taskId);
  e.dataTransfer.effectAllowed = "move";
  card.classList.add("dragging");
});
document.addEventListener("dragend", (e) => {
  const card = e.target.closest ? e.target.closest(".k-card") : null;
  if (card) card.classList.remove("dragging");
  $$(".kanban-col").forEach((c) => c.classList.remove("drag-over"));
});
document.addEventListener("dragover", (e) => {
  const col = e.target.closest ? e.target.closest(".kanban-col") : null;
  if (!col) return;
  e.preventDefault();
  $$(".kanban-col").forEach((c) => c.classList.toggle("drag-over", c === col));
});
document.addEventListener("dragleave", (e) => {
  const col = e.target.closest ? e.target.closest(".kanban-col") : null;
  if (col && !col.contains(e.relatedTarget)) col.classList.remove("drag-over");
});
document.addEventListener("drop", (e) => {
  const col = e.target.closest ? e.target.closest(".kanban-col") : null;
  if (!col) return;
  e.preventDefault();
  col.classList.remove("drag-over");
  const id = e.dataTransfer.getData("text/plain");
  const task = tasks.find((t) => t.id === id);
  if (task && task.status !== col.dataset.column) setTaskStatus(id, col.dataset.column);
});

$("#modalForm").addEventListener("submit", (e) => {
  e.preventDefault();
  saveModal(e.target);
});
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && !$("#modal").hidden) closeModal();
});
$("#globalSearch").addEventListener("keydown", (e) => {
  if (e.key === "Enter") {
    projectSearch = e.target.value.trim();
    projectFilter = "All";
    go("projects");
  }
});
$("#roleSelect").value = role;

applyAppearance();
go("overview");
