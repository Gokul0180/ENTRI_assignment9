const API_URL = 'https://6890b70f944bf437b5970de7.mockapi.io/CONTACTS';

let isEditing = false;
let editingId = null;

document.addEventListener('DOMContentLoaded', () => {
  fetchContacts();

  document.getElementById('contact-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const name = document.getElementById('name').value.trim();
    const phone = document.getElementById('phone').value.trim();

    if (!name || !phone) return alert("Both fields are required");

    try {
      if (isEditing) {
        await fetch(`${API_URL}/${editingId}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ name, phone })
        });
        isEditing = false;
        editingId = null;
      } else {
        await fetch(API_URL, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ name, phone })
        });
      }
      document.getElementById('contact-form').reset();
      fetchContacts();
    } catch (err) {
      console.error("Error saving contact:", err);
    }
  });

  document.getElementById('search').addEventListener('input', searchContacts);
});

async function fetchContacts() {
  try {
    const res = await fetch(API_URL);
    const contacts = await res.json();
    displayContacts(contacts);
  } catch (err) {
    console.error("Failed to fetch contacts:", err);
  }
}

function displayContacts(contacts) {
  const list = document.getElementById('contact-list');
  list.innerHTML = '';
  contacts.forEach(({ id, name, phone }) => {
    const li = document.createElement('li');
    li.innerHTML = `
      ${name} - ${phone}
      <span>
        <button onclick="editContact('${id}', '${name}', '${phone}')">Edit</button>
        <button onclick="deleteContact('${id}')">Delete</button>
      </span>
    `;
    list.appendChild(li);
  });
}

function editContact(id, name, phone) {
  document.getElementById('name').value = name;
  document.getElementById('phone').value = phone;
  isEditing = true;
  editingId = id;
}

async function deleteContact(id) {
  try {
    await fetch(`${API_URL}/${id}`, { method: 'DELETE' });
    fetchContacts();
  } catch (err) {
    console.error("Error deleting contact:", err);
  }
}

async function searchContacts() {
  const query = document.getElementById('search').value.toLowerCase();
  try {
    const res = await fetch(API_URL);
    const contacts = await res.json();
    const filtered = contacts.filter(c =>
      c.name.toLowerCase().includes(query) || c.phone.includes(query)
    );
    displayContacts(filtered);
  } catch (err) {
    console.error("Search failed:", err);
  }
}
