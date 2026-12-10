const token = localStorage.getItem('token');


if (!token) {
  window.location.href = '/index.html';
}

document.getElementById('userName').textContent = 'Hi, ' + localStorage.getItem('name');

const form = document.getElementById('internshipForm');
const tableBody = document.getElementById('tableBody');
const filterStatus = document.getElementById('filterStatus');

let allInternships = [];   // all data from server
let editId = null;         // id of the internship being edited


function getHeaders() {
  return {
    'Content-Type': 'application/json',
    'Authorization': 'Bearer ' + token
  };
}


async function loadInternships() {
  const res = await fetch('/api/internships', { headers: getHeaders() });

  // token expired or wrong
  if (res.status === 401) {
    logout();
    return;
  }

  allInternships = await res.json();
  showInternships();
  showCounts();
}

// show the table
function showInternships() {
  tableBody.innerHTML = '';

  const selected = filterStatus.value;
  let list = allInternships;
  if (selected !== 'All') {
    list = allInternships.filter(function (item) {
      return item.status === selected;
    });
  }

  document.getElementById('emptyMsg').style.display = list.length === 0 ? 'block' : 'none';

  list.forEach(function (item) {
    const row = document.createElement('tr');

    const company = document.createElement('td');
    company.textContent = item.company;

    const role = document.createElement('td');
    role.textContent = item.role;

    const status = document.createElement('td');
    status.textContent = item.status;
    status.className = 'status-' + item.status;

    const date = document.createElement('td');
    date.textContent = new Date(item.appliedDate).toLocaleDateString();

    const notes = document.createElement('td');
    notes.textContent = item.notes || '-';

    const actions = document.createElement('td');

    const editBtn = document.createElement('button');
    editBtn.textContent = 'Edit';
    editBtn.onclick = function () {
      startEdit(item);
    };

    const deleteBtn = document.createElement('button');
    deleteBtn.textContent = 'Delete';
    deleteBtn.className = 'delete-btn';
    deleteBtn.onclick = function () {
      deleteInternship(item._id);
    };

    actions.appendChild(editBtn);
    actions.appendChild(deleteBtn);

    row.appendChild(company);
    row.appendChild(role);
    row.appendChild(status);
    row.appendChild(date);
    row.appendChild(notes);
    row.appendChild(actions);

    tableBody.appendChild(row);
  });
}


function showCounts() {
  let applied = 0, interview = 0, offered = 0, rejected = 0;

  allInternships.forEach(function (item) {
    if (item.status === 'Applied') applied++;
    if (item.status === 'Interview') interview++;
    if (item.status === 'Offered') offered++;
    if (item.status === 'Rejected') rejected++;
  });

  document.getElementById('totalCount').textContent = allInternships.length;
  document.getElementById('appliedCount').textContent = applied;
  document.getElementById('interviewCount').textContent = interview;
  document.getElementById('offeredCount').textContent = offered;
  document.getElementById('rejectedCount').textContent = rejected;
}

// add or update when form is submitted
form.addEventListener('submit', async function (e) {
  e.preventDefault();

  const data = {
    company: document.getElementById('company').value,
    role: document.getElementById('role').value,
    status: document.getElementById('status').value,
    appliedDate: document.getElementById('appliedDate').value,
    link: document.getElementById('link').value,
    notes: document.getElementById('notes').value
  };

  let url = '/api/internships';
  let method = 'POST';

  if (editId) {
    url = '/api/internships/' + editId;
    method = 'PUT';
  }

  const res = await fetch(url, {
    method: method,
    headers: getHeaders(),
    body: JSON.stringify(data)
  });

  if (res.ok) {
    resetForm();
    loadInternships();
  } else {
    const result = await res.json();
    alert(result.message);
  }
});


function startEdit(item) {
  editId = item._id;
  document.getElementById('company').value = item.company;
  document.getElementById('role').value = item.role;
  document.getElementById('status').value = item.status;
  document.getElementById('appliedDate').value = item.appliedDate.substring(0, 10);
  document.getElementById('link').value = item.link || '';
  document.getElementById('notes').value = item.notes || '';

  document.getElementById('formTitle').textContent = 'Edit Internship';
  document.getElementById('saveBtn').textContent = 'Update';
  document.getElementById('cancelBtn').style.display = 'inline-block';
  window.scrollTo(0, 0);
}

function resetForm() {
  editId = null;
  form.reset();
  document.getElementById('formTitle').textContent = 'Add Internship';
  document.getElementById('saveBtn').textContent = 'Add';
  document.getElementById('cancelBtn').style.display = 'none';
}

document.getElementById('cancelBtn').addEventListener('click', resetForm);


async function deleteInternship(id) {
  const sure = confirm('Do you want to delete this?');
  if (!sure) return;

  await fetch('/api/internships/' + id, {
    method: 'DELETE',
    headers: getHeaders()
  });

  loadInternships();
}

function logout() {
  localStorage.removeItem('token');
  localStorage.removeItem('name');
  window.location.href = '/index.html';
}

document.getElementById('logoutBtn').addEventListener('click', logout);
filterStatus.addEventListener('change', showInternships);


loadInternships();
