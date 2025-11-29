fetch('/admin/users')
fetch('/admin/messages')
fetch('/admin/comments')

const apiBase = "http://localhost:3000";

function showTab(tab) {
  document.querySelectorAll(".tab").forEach(t => t.style.display = "none");
  document.getElementById(tab).style.display = "block";
}

// ========================
// LOAD USERS
// ========================
async function loadUsers() {
  const res = await fetch(apiBase + "/admin/users");
  const data = await res.json();

  const tbody = document.querySelector("#userTable tbody");
  tbody.innerHTML = "";

  data.forEach(u => {
    const row = `<tr>
      <td>${u.email}</td>
      <td>${new Date(u._id.substring(0, 8) * 1000).toLocaleString()}</td>
      <td><button class="btn danger" onclick="deleteUser('${u._id}')">Hapus</button></td>
    </tr>`;
    tbody.innerHTML += row;
  });
}

async function deleteUser(id) {
  await fetch(apiBase + "/admin/users/" + id, { method: "DELETE" });
  loadUsers();
}

// ========================
// LOAD MESSAGES
// ========================
async function loadMessages() {
  const res = await fetch(apiBase + "/admin/messages");
  const data = await res.json();

  const tbody = document.querySelector("#msgTable tbody");
  tbody.innerHTML = "";

  data.forEach(m => {
    const row = `<tr>
      <td>${m.name}</td>
      <td>${m.message}</td>
      <td>${new Date(m._id.substring(0,8) * 1000).toLocaleString()}</td>
      <td><button class="btn danger" onclick="deleteMsg('${m._id}')">Hapus</button></td>
    </tr>`;
    tbody.innerHTML += row;
  });
}

async function deleteMsg(id) {
  await fetch(apiBase + "/admin/messages/" + id, { method: "DELETE" });
  loadMessages();
}

// ========================
// LOAD COMMENTS
// ========================
async function loadComments() {
  const res = await fetch(apiBase + "/admin/comments");
  const data = await res.json();

  const tbody = document.querySelector("#commentTable tbody");
  tbody.innerHTML = "";

  data.forEach(c => {
    const row = `<tr>
      <td>${c.name}</td>
      <td>${c.comment}</td>
      <td>${new Date(c._id.substring(0,8) * 1000).toLocaleString()}</td>
      <td><button class="btn danger" onclick="deleteComment('${c._id}')">Hapus</button></td>
    </tr>`;
    tbody.innerHTML += row;
  });
}

async function deleteComment(id) {
  await fetch(apiBase + "/admin/comments/" + id, { method: "DELETE" });
  loadComments();
}

// Load awal
loadUsers();
