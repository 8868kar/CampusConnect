// Initial Pro Demo Data
const defaultEvents = [
  {
    id: 1,
    title: 'Hackathon Summit 2026',
    date: '2026-04-15',
    startTime: '09:00',
    endTime: '18:00',
    description: 'Join the premier college hackathon. Build innovative solutions, network with industry professionals, and win exciting prizes!',
    location: 'Main College Auditorium',
    status: 'active',
    poster: 'https://images.unsplash.com/photo-1504384308090-c894fdcc538d?ixlib=rb-4.0.3&auto=format&fit=crop&w=600&q=80'
  },
  {
    id: 2,
    title: 'Cultural Fest: Vivid Nights',
    date: '2026-05-10',
    startTime: '16:00',
    endTime: '22:00',
    description: 'A stellar night celebrating music, dance, and art. Showcase your talent on the biggest stage of the semester.',
    location: 'Open Air Theater',
    status: 'active',
    poster: 'https://images.unsplash.com/photo-1492684223066-81342ee5ff30?ixlib=rb-4.0.3&auto=format&fit=crop&w=600&q=80'
  },
  {
    id: 3,
    title: 'Tech Talk: The Future of AI',
    date: '2026-03-25',
    startTime: '10:00',
    endTime: '12:00',
    description: 'Guest lecture by top industry experts on AI advancements, neural networks, and the future of automation.',
    location: 'Seminar Hall 1',
    status: 'canceled',
    poster: 'https://images.unsplash.com/photo-1485827404703-89b55fcc595e?ixlib=rb-4.0.3&auto=format&fit=crop&w=600&q=80'
  }
];

// Initialize DB schema update
if (!localStorage.getItem('events') || !JSON.parse(localStorage.getItem('events'))[0].startTime) {
  localStorage.setItem('events', JSON.stringify(defaultEvents));
}
if (!localStorage.getItem('registrations')) {
  localStorage.setItem('registrations', JSON.stringify([]));
}

// Common Utility functions
const getEvents = () => {
  let evts = JSON.parse(localStorage.getItem('events')) || [];
  evts = evts.map(e => ({ ...e, status: e.status || 'active' }));
  return evts;
};
const getRegistrations = () => {
  let regs = JSON.parse(localStorage.getItem('registrations')) || [];
  // Migrate missing attendance fields
  return regs.map(r => ({ ...r, attended: r.attended || false }));
};
const saveEvents = (data) => localStorage.setItem('events', JSON.stringify(data));
const saveRegistrations = (data) => localStorage.setItem('registrations', JSON.stringify(data));

function formatTime(timeStr) {
  if (!timeStr) return '';
  const [h, m] = timeStr.split(':');
  const date = new Date();
  date.setHours(h, m, 0);
  return date.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
}

// Generate Google Maps Embed Link from string
function generateMapEmbed(locationStr) {
  const encoded = encodeURIComponent(locationStr);
  return `https://maps.google.com/maps?q=${encoded}&hl=en&z=14&output=embed`;
}


// ================= PARTICIPANT APP ================= //
const app = {
  currentUser: null,

  init: function () {
    this.initTheme();
    this.showPage('home');
    this.updateLocationFilter();
    this.renderEvents();
  },

  initTheme: function () {
    const savedTheme = localStorage.getItem('theme') || 'dark';
    if (savedTheme === 'light') {
      document.body.classList.add('light-theme');
    } else {
      document.body.classList.remove('light-theme');
    }
  },

  toggleTheme: function () {
    const isLight = document.body.classList.toggle('light-theme');
    localStorage.setItem('theme', isLight ? 'light' : 'dark');

    // Update chart if on admin page
    if (typeof adminApp !== 'undefined' && adminApp.chartInstance) {
      adminApp.loadDashboard();
    }
  },

  showPage: function (pageId) {
    document.getElementById('page-home').classList.add('hidden');
    document.getElementById('page-dashboard').classList.add('hidden');
    document.getElementById(`page-${pageId}`).classList.remove('hidden');

    if (pageId === 'dashboard') {
      if (this.currentUser) {
        this.renderDashboard();
      } else {
        document.getElementById('dashboard-login').classList.remove('hidden');
        document.getElementById('dashboard-view').classList.add('hidden');
      }
    }
  },

  updateLocationFilter: function () {
    const locSelect = document.getElementById('filter-location');
    if (!locSelect) return;

    const events = getEvents();
    const locs = [...new Set(events.map(ev => ev.location).filter(Boolean))];
    const currentSelection = locSelect.value;

    locSelect.innerHTML = '<option value="">All Locations</option>' +
      locs.map(l => `<option value="${l}">${l}</option>`).join('');

    locSelect.value = currentSelection;
  },

  renderEvents: function () {
    const grid = document.getElementById('events-grid');
    if (!grid) return;

    // Read Filter Inputs
    let searchQuery = '';
    let dateFilter = '';
    let locationFilter = '';

    if (document.getElementById('search-events')) {
      searchQuery = document.getElementById('search-events').value.toLowerCase();
      dateFilter = document.getElementById('filter-date').value;
      locationFilter = document.getElementById('filter-location').value;
    }

    let events = getEvents();

    // Apply Filters (Only Active ones on User page)
    events = events.filter(ev => ev.status !== 'canceled');

    if (searchQuery) events = events.filter(ev => ev.title.toLowerCase().includes(searchQuery));
    if (dateFilter) events = events.filter(ev => ev.date === dateFilter);
    if (locationFilter) events = events.filter(ev => ev.location === locationFilter);

    if (events.length === 0) {
      grid.innerHTML = '<p style="color: var(--text-muted); grid-column: 1/-1;">No active events match your filters.</p>';
      return;
    }

    grid.innerHTML = events.map(ev => `
      <div class="card">
        ${ev.poster ? `<img src="${ev.poster}" class="event-poster" alt="${ev.title}">` : ''}
        <h3>${ev.title}</h3>
        
        <div class="event-meta" style="margin-top:0.5rem">
            <div><span style="font-size: 1.2rem; margin-right: 0.5rem">📅</span> <b>${new Date(ev.date).toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' })}</b></div>
            <div><span style="font-size: 1.2rem; margin-right: 0.5rem">⏰</span> ${formatTime(ev.startTime)} - ${formatTime(ev.endTime)}</div>
            <div><span style="font-size: 1.2rem; margin-right: 0.5rem">📍</span> ${ev.location}</div>
        </div>

        <p class="desc" style="margin-top: 1rem; border-top: 1px solid var(--border); padding-top: 1rem;">${ev.description}</p>
        
        <div class="map-container" style="margin-bottom: 1.5rem">
            <iframe src="${generateMapEmbed(ev.location)}" allowfullscreen="" loading="lazy"></iframe>
        </div>

        <button class="btn" style="width: 100%; padding: 1rem; font-size: 1.05rem;" onclick="app.prepareRegistration(${ev.id}, '${ev.title}')">
            Secure Your Spot
        </button>
      </div>
    `).join('');
  },

  prepareRegistration: function (id, title) {
    document.getElementById('reg-event-id').value = id;
    document.getElementById('modal-event-title').innerText = title;
    this.openModal('register-modal');
  },

  submitRegistration: function (e) {
    e.preventDefault();
    const eventId = parseInt(document.getElementById('reg-event-id').value);
    const name = document.getElementById('reg-name').value;
    const email = document.getElementById('reg-email').value;
    const phone = document.getElementById('reg-phone').value;
    const dept = document.getElementById('reg-dept').value;

    const events = getEvents();
    const ev = events.find(e => e.id === eventId);
    if (!ev) return;

    if (ev.status === 'canceled') {
      alert('Sorry, this event has been canceled by the organizers.');
      return;
    }

    const registrations = getRegistrations();

    // Check constraints
    if (registrations.find(r => r.eventId === eventId && r.email === email)) {
      alert('You have already registered for this event with this academic email.');
      return;
    }

    const newRegId = Date.now();
    registrations.push({
      id: newRegId,
      eventId,
      name,
      email,
      phone,
      dept,
      date: new Date().toISOString(),
      attended: false
    });
    saveRegistrations(registrations);

    alert('Registration Confirmed! Your QR Code Ticket is now available in your dashboard.\nPreparing to forward ticket details to your email...');

    // Email trigger using mailto instead of WhatsApp
    const qrWebLink = `https://api.qrserver.com/v1/create-qr-code/?size=250x250&data=RSVP-${newRegId}`;
    const mailSubject = encodeURIComponent(`Registration Confirmed: ${ev.title}`);
    const mailBody = encodeURIComponent(`Hello ${name},\n\nYour registration for "${ev.title}" is officially confirmed.\n\nDate: ${new Date(ev.date).toLocaleDateString()}\nTime: ${formatTime(ev.startTime)}\nLocation: ${ev.location}\n\nYou can access your QR Ticket from the My Dashboard portal or view it directly here:\n${qrWebLink}\n\nPlease present the QR Code Ticket at the event for attendance.\n\nBest,\nCampusConnect Admin Team`);

    setTimeout(() => {
      window.location.href = `mailto:${email}?subject=${mailSubject}&body=${mailBody}`;
    }, 500);

    this.closeModal('register-modal');
    document.getElementById('register-form').reset();
  },

  loginParticipant: function () {
    const email = document.getElementById('participate-email-login').value;
    if (!email) {
      alert('Please enter your email.');
      return;
    }
    this.currentUser = email;
    this.renderDashboard();
  },

  renderDashboard: function () {
    document.getElementById('dashboard-login').classList.add('hidden');
    document.getElementById('dashboard-view').classList.remove('hidden');
    document.getElementById('dash-user').innerText = this.currentUser;

    const registrations = getRegistrations().filter(r => r.email === this.currentUser);
    const events = getEvents();
    const grid = document.getElementById('registered-grid');

    if (registrations.length === 0) {
      grid.innerHTML = '<p style="color: var(--text-muted); font-size: 1.1rem; grid-column: 1/-1;">You have not registered for any events yet.</p>';
      return;
    }

    grid.innerHTML = registrations.map(reg => {
      const ev = events.find(e => e.id === reg.eventId);
      if (!ev) return '';

      const isCanceled = ev.status === 'canceled';
      let badgeHTML = '';
      if (isCanceled) {
        badgeHTML = `<span class="badge badge-danger" style="margin-bottom:1rem; display:inline-block">Canceled Event</span>`;
      } else if (reg.attended) {
        badgeHTML = `<span class="badge badge-success" style="margin-bottom:1rem; display:inline-block">Attendance Verified</span>`;
      } else {
        badgeHTML = `<span class="badge badge-primary" style="margin-bottom:1rem; display:inline-block">Confirmed Spot</span>`;
      }

      return `
        <div class="card ${isCanceled ? 'canceled' : ''}">
          <div style="display:flex; justify-content:space-between; align-items:flex-start;">
            ${badgeHTML}
            ${ev.poster ? `<img src="${ev.poster}" class="event-poster" alt="${ev.title}" style="height:60px; width:60px; border-radius:8px; margin:0;">` : ''}
          </div>
          
          <h3 style="margin-bottom: 0.5rem; font-size:1.25rem;">${ev.title}</h3>
          
          <div class="event-meta">
            <div><span style="margin-right:0.3rem">📅</span> <b>${new Date(ev.date).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}</b></div>
            <div><span style="margin-right:0.3rem">⏰</span> ${formatTime(ev.startTime)}</div>
            <div><span style="margin-right:0.3rem">📍</span> ${ev.location}</div>
          </div>
          
          ${!isCanceled ? `
          <div style="display: flex; flex-direction: column; align-items: center; justify-content: center; margin-top: 1.5rem; border-top: 1px solid var(--border); padding-top: 1rem;">
             <p style="font-size: 0.8rem; font-weight: bold; margin-bottom: 0.5rem; color: ${reg.attended ? 'var(--success)' : 'white'}">${reg.attended ? 'TICKET SCANNED' : 'YOUR QR TICKET'}</p>
             <div class="qr-container" style="${reg.attended ? 'opacity: 0.5;' : ''}">
                <img src="https://api.qrserver.com/v1/create-qr-code/?size=120x120&data=RSVP-${reg.id}" alt="QR Ticket" />
             </div>
             <p style="font-size: 0.75rem; color: var(--text-muted); margin-top: 0.5rem; letter-spacing:1px">ID: #${reg.id.toString().slice(-6)}</p>
          </div>
          ` : ''}

          <p style="font-size:0.85rem; color:var(--text-muted); border-top:1px solid var(--border); padding-top:1rem; margin-top:auto">
            Booked on: ${new Date(reg.date).toLocaleDateString()}
          </p>
        </div>
      `;
    }).join('');
  },

  openModal: function (id) {
    document.getElementById(id).classList.add('active');
    document.body.style.overflow = 'hidden';
  },

  closeModal: function (id) {
    document.getElementById(id).classList.remove('active');
    document.body.style.overflow = 'auto';
  },

  sendAiMessage: async function () {
    const input = document.getElementById('ai-input');
    const msg = input.value.trim();
    if (!msg) return;

    // Append user message
    const container = document.getElementById('ai-messages');
    const userDiv = document.createElement('div');
    userDiv.className = 'msg user';
    userDiv.innerText = msg;
    container.appendChild(userDiv);
    input.value = '';
    container.scrollTop = container.scrollHeight;

    // Show typing state
    const aiDiv = document.createElement('div');
    aiDiv.className = 'msg ai';
    aiDiv.innerText = 'Thinking...';
    container.appendChild(aiDiv);
    container.scrollTop = container.scrollHeight;

    // OpenAI API Configuration
    const OPENAI_API_KEY = process.env.OPENAI_API_KEY || '';

    try {
      const events = getEvents();
      const eventsContext = events.map(e => `- ${e.title}: ${e.description} on ${e.date} at ${e.location}`).join('\n');

      const response = await fetch('https://api.openai.com/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${OPENAI_API_KEY}`
        },
        body: JSON.stringify({
          model: "gpt-3.5-turbo",
          messages: [
            { role: "system", content: `You are "CampusConnect AI", a friendly assistant for our college events portal. \n\nEvents currently available:\n${eventsContext}\n\nRules:\n1. If a user asks for events, suggest the ones above.\n2. Help with registration steps (click 'Secure Spot').\n3. Suggest using the Dashboard to find tickets.\n4. Keep responses friendly, helpful, and concise.` },
            { role: "user", content: msg }
          ],
          temperature: 0.7
        })
      });

      const data = await response.json();

      if (!response.ok || data.error) {
        console.error("OpenAI API Error:", data);
        const errorMsg = data.error ? data.error.message : "Connect failed";
        aiDiv.innerText = `AI Error: ${errorMsg}. Please check if your API key has enough quota or if your organization allows this model.`;
      } else if (data.choices && data.choices[0]) {
        aiDiv.innerText = data.choices[0].message.content;
      } else {
        aiDiv.innerText = "Internal AI Error: Received an empty response. Try asking again.";
      }
      container.scrollTop = container.scrollHeight;
    } catch (error) {
      console.error("Network/System Error:", error);
      aiDiv.innerText = "Network Error: Could not connect to the AI server. If you are opening the file directly from your computer (file://), your browser might block this request. Try running it through a Live Server.";
    }
  }
};


// ================= ADMIN APP ================= //
const adminApp = {
  isEditing: false,
  currentEventId: null,
  chartInstance: null,
  scannerAPI: null,

  login: function (e) {
    e.preventDefault();
    const user = document.getElementById('admin-username').value;
    const pass = document.getElementById('admin-password').value;

    if (user === 'test' && pass === 'test') {
      document.getElementById('admin-login-modal').classList.remove('active');
      document.getElementById('admin-content').classList.remove('hidden');
      document.body.style.overflow = 'auto';
      this.loadDashboard();
    } else {
      alert('Invalid admin credentials.');
    }
  },

  loadDashboard: function () {
    let events = getEvents();
    const registrations = getRegistrations();

    // Graphic Chart rendering
    this.renderChart(events, registrations);

    // Apply Admin Filters
    let searchQuery = '';
    let statusFilter = 'all';

    if (document.getElementById('admin-search-events')) {
      searchQuery = document.getElementById('admin-search-events').value.toLowerCase();
      statusFilter = document.getElementById('admin-filter-status').value;
    }

    if (searchQuery) events = events.filter(ev => ev.title.toLowerCase().includes(searchQuery));
    if (statusFilter !== 'all') events = events.filter(ev => ev.status === statusFilter);

    document.getElementById('stat-events').innerText = events.length;
    document.getElementById('stat-users').innerText = registrations.length;

    const grid = document.getElementById('admin-events-grid');
    if (events.length === 0) {
      grid.innerHTML = '<p style="color: var(--text-muted); grid-column: 1/-1;">No events matching your search filters.</p>';
      return;
    }

    grid.innerHTML = events.map(ev => {
      const count = registrations.filter(r => r.eventId === ev.id).length;
      return `
        <div class="card ${ev.status === 'canceled' ? 'canceled' : ''}" style="padding: 1.2rem;">
          ${ev.poster ? `
          <div style="position: relative; cursor: pointer; border-radius: 12px; overflow: hidden; margin-bottom: 1rem;" onclick="adminApp.editEvent(${ev.id})" title="Click to edit event">
            <img src="${ev.poster}" class="event-poster" style="height: 140px; margin-bottom: 0; width: 100%; object-fit: cover; display: block;" alt="poster">
            <div style="position: absolute; top: 0; left: 0; right: 0; bottom: 0; background: rgba(0,0,0,0.4); display: flex; align-items: center; justify-content: center; opacity: 0; transition: opacity 0.2s; border-radius: 12px;" onmouseover="this.style.opacity=1" onmouseout="this.style.opacity=0">
              <span style="color: white; font-size: 2rem; filter: drop-shadow(0 2px 4px rgba(0,0,0,0.5));">✏️</span>
            </div>
          </div>
          ` : ''}
          <div style="display: flex; justify-content: space-between; align-items: start; margin-bottom:0.5rem;">
            <h3 style="font-size:1.2rem; margin:0; display:flex; align-items:center; gap:0.5rem;">
                ${ev.title}
                ${ev.status === 'canceled' ? '<span class="badge badge-danger">CANCELED</span>' : ''}
            </h3>
            <span class="badge" style="background:rgba(14, 165, 233, 0.2); color:var(--secondary);">${count} Users</span>
          </div>
          
          <div class="event-meta" style="font-size: 0.8rem; flex-direction:row; flex-wrap:wrap; gap:1rem;">
            <div>📅 ${ev.date}</div>
            <div>⏰ ${formatTime(ev.startTime)}</div>
            <div>📍 ${ev.location}</div>
          </div>

          <p class="desc" style="font-size: 0.85rem; line-height:1.4; margin-bottom:1rem">${ev.description.substring(0, 60)}...</p>
          
          <div style="display: flex; gap: 0.5rem; justify-content:space-between; border-top: 1px solid var(--border); padding-top: 1rem;">
            <button class="btn btn-secondary" style="flex: 1; padding: 0.5rem; font-size:0.85rem;" onclick="adminApp.viewParticipants(${ev.id}, '${ev.title}')">
              Users Insight
            </button>
            <div class="admin-actions">
              <button class="btn-icon" title="Edit/Cancel Event" onclick="adminApp.editEvent(${ev.id})">✎</button>
              <button class="btn-icon delete" title="Delete Event" onclick="adminApp.deleteEvent(${ev.id})">🗑</button>
            </div>
          </div>
        </div>
      `;
    }).join('');
  },

  renderChart: function (events, registrations) {
    if (!document.getElementById('registrationsChart')) return;

    const ctx = document.getElementById('registrationsChart').getContext('2d');
    const labels = events.map(e => e.title.length > 20 ? e.title.substring(0, 20) + '...' : e.title);
    // Data format: total vs attended
    const dataTotal = events.map(e => registrations.filter(r => r.eventId === e.id).length);
    const dataAttended = events.map(e => registrations.filter(r => r.eventId === e.id && r.attended).length);

    if (this.chartInstance) {
      this.chartInstance.destroy(); // clear previous
    }

    this.chartInstance = new Chart(ctx, {
      type: 'bar',
      data: {
        labels: labels,
        datasets: [{
          label: 'Registered',
          data: dataTotal,
          backgroundColor: 'rgba(139, 92, 246, 0.5)',
          borderColor: 'rgba(139, 92, 246, 1)',
          borderWidth: 1,
          borderRadius: 4
        }, {
          label: 'Attended (Scanned)',
          data: dataAttended,
          backgroundColor: 'rgba(16, 185, 129, 0.5)',
          borderColor: 'rgba(16, 185, 129, 1)',
          borderWidth: 1,
          borderRadius: 4
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        scales: {
          y: {
            beginAtZero: true,
            ticks: { color: document.body.classList.contains('light-theme') ? '#4b5563' : '#a1a1aa' },
            grid: { color: document.body.classList.contains('light-theme') ? 'rgba(0,0,0,0.1)' : 'rgba(255,255,255,0.05)' }
          },
          x: {
            ticks: { color: document.body.classList.contains('light-theme') ? '#4b5563' : '#a1a1aa' },
            grid: { display: false }
          }
        },
        plugins: {
          legend: {
            labels: { color: document.body.classList.contains('light-theme') ? '#111827' : '#f8fafc' }
          }
        }
      }
    });
  },

  // -------------- Scanner Features --------------
  openScanner: function () {
    this.openModal('scanner-modal');
    document.getElementById('scan-result').style.display = 'none';

    if (this.scannerAPI) {
      this.scannerAPI.clear();
    }

    // Initialize HTML5 QR Code Scanner
    this.scannerAPI = new Html5QrcodeScanner("reader", { fps: 10, qrbox: { width: 250, height: 250 } }, false);

    this.scannerAPI.render((decodedText, decodedResult) => {
      // Handle Success
      this.scannerAPI.clear(); // Stop scanning once found
      this.processScan(decodedText);
    }, (error) => {
      // Handle Error quietly
    });
  },

  closeScanner: function () {
    if (this.scannerAPI) {
      this.scannerAPI.clear();
      this.scannerAPI = null;
    }
    this.closeModal('scanner-modal');
  },

  processScan: function (text) {
    const resultDiv = document.getElementById('scan-result');
    resultDiv.style.display = 'block';

    if (text.startsWith("RSVP-")) {
      const regId = parseInt(text.split("-")[1]);
      let registrations = getRegistrations();
      const index = registrations.findIndex(r => r.id === regId);

      if (index > -1) {
        if (registrations[index].attended) {
          resultDiv.style.background = "rgba(239, 68, 68, 0.2)";
          resultDiv.style.color = "var(--danger)";
          resultDiv.innerHTML = `⚠️ VALID TICKET, BUT ALREADY SCANNED.<br>${registrations[index].name} is already marked present.`;
        } else {
          // Mark as attended
          registrations[index].attended = true;
          registrations[index].attendanceDate = new Date().toISOString();
          saveRegistrations(registrations);

          resultDiv.style.background = "rgba(16, 185, 129, 0.2)";
          resultDiv.style.color = "var(--success)";
          resultDiv.innerHTML = `✅ VERIFIED: ${registrations[index].name}<br>Attendance successfully marked!`;

          // Refresh tables and charts to show new data
          this.loadDashboard();
          if (this.currentEventId === registrations[index].eventId) {
            this.viewParticipants(this.currentEventId, getEvents().find(e => e.id === this.currentEventId).title);
          }
        }
      } else {
        resultDiv.style.background = "rgba(239, 68, 68, 0.2)";
        resultDiv.style.color = "var(--danger)";
        resultDiv.innerHTML = `❌ INVALID TICKET.<br>No registration found for ID: ${text}`;
      }
    } else {
      resultDiv.style.background = "rgba(239, 68, 68, 0.2)";
      resultDiv.style.color = "var(--danger)";
      resultDiv.innerHTML = `❌ INVALID QR FORMAT.<br>Please scan a CampusConnect ticket.`;
    }

    // Auto close/reset after 3 seconds
    setTimeout(() => {
      this.closeScanner();
    }, 4000);
  },

  saveEvent: function (e) {
    e.preventDefault();
    const title = document.getElementById('event-title').value;
    const status = document.getElementById('event-status').value;
    const date = document.getElementById('event-date').value;
    const startTime = document.getElementById('event-time').value;
    const endTime = document.getElementById('event-endtime').value;
    const desc = document.getElementById('event-desc').value;
    const location = document.getElementById('event-location').value;
    const posterFile = document.getElementById('event-poster').files[0];

    if (posterFile && posterFile.size > 2 * 1024 * 1024) {
      alert("Poster size exceeds 2MB limit.");
      return;
    }

    const processSave = (posterBase64) => {
      let events = getEvents();

      if (this.isEditing) {
        // UPDATE
        const index = events.findIndex(ev => ev.id === this.currentEventId);
        if (index > -1) {
          events[index] = {
            ...events[index],
            title, status, date, startTime, endTime, description: desc, location,
            poster: posterBase64 || events[index].poster
          };
        }
      } else {
        // CREATE
        const newId = events.length ? Math.max(...events.map(ev => ev.id)) + 1 : 1;
        events.push({
          id: newId, title, status, date, startTime, endTime, description: desc, location, poster: posterBase64
        });
      }

      saveEvents(events);
      if (app.updateLocationFilter) app.updateLocationFilter();
      alert(this.isEditing ? 'Event Updated Successfully!' : 'Event Published Successfully!');
      this.closeModal('event-modal');
      document.getElementById('create-event-form').reset();
      this.loadDashboard();
    };

    if (posterFile) {
      const reader = new FileReader();
      reader.onload = (event) => processSave(event.target.result);
      reader.readAsDataURL(posterFile);
    } else {
      processSave(null);
    }
  },

  editEvent: function (id) {
    this.isEditing = true;
    this.currentEventId = id;
    const ev = getEvents().find(e => e.id === id);
    if (!ev) return;

    document.getElementById('modal-title-action').innerText = "Edit Event Details";
    document.getElementById('event-id-hidden').value = ev.id;
    document.getElementById('event-title').value = ev.title;
    document.getElementById('event-status').value = ev.status || 'active';
    document.getElementById('event-date').value = ev.date;
    document.getElementById('event-time').value = ev.startTime || '';
    document.getElementById('event-endtime').value = ev.endTime || '';
    document.getElementById('event-desc').value = ev.description;
    document.getElementById('event-location').value = ev.location || '';
    document.getElementById('poster-hint').innerText = "Leave blank to keep existing poster";
    document.getElementById('event-poster').removeAttribute('required');

    this.openModal('event-modal');
  },

  deleteEvent: function (id) {
    if (!confirm("Are you sure you want to permanently delete this event and all its registrations?")) return;

    // Delete Event
    const events = getEvents().filter(e => e.id !== id);
    saveEvents(events);

    // Cascade Delete Registrations
    const registrations = getRegistrations().filter(r => r.eventId !== id);
    saveRegistrations(registrations);

    if (app.updateLocationFilter) app.updateLocationFilter();
    this.loadDashboard();
    this.hideParticipants(); // Hide in case deleting the currently viewed one
  },


  viewParticipants: function (eventId, title) {
    this.currentEventId = eventId;
    document.getElementById('participants-view').classList.remove('hidden');
    document.getElementById('participant-list-title').innerHTML = `Registrations: <span style="font-weight:400;">${title}</span>`;

    const registrations = getRegistrations().filter(r => r.eventId === eventId);
    const tbody = document.getElementById('participant-list-body');

    if (registrations.length === 0) {
      tbody.innerHTML = `<tr><td colspan="6" style="text-align:center; color:var(--text-muted); padding:3rem;">No participants have registered for this event yet.</td></tr>`;
      return;
    }

    tbody.innerHTML = registrations.map(reg => `
      <tr>
        <td>
            <div style="font-weight: 600; color:var(--text-main)">${reg.name}</div>
        </td>
        <td style="color: var(--text-muted);">
            <div>${reg.email}</div>
            <div style="font-size:0.8rem; margin-top:0.2rem;">📞 ${reg.phone || 'N/A'}</div>
        </td>
        <td><span class="badge" style="background:rgba(255,255,255,0.05); color:var(--text-muted)">${reg.dept}</span></td>
        <td>
            ${reg.attended ? `<span style="color:var(--success)">${new Date(reg.attendanceDate).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>` : `<span style="color:var(--text-muted)">-</span>`}
        </td>
        <td>
            ${reg.attended ? '<span class="badge badge-success">Present</span>' : '<span class="badge badge-primary" style="background:transparent; border:1px solid var(--border)">Pending</span>'}
        </td>
        <td>
            <div class="admin-actions">
                ${!reg.attended ? `<button class="btn-icon success" title="Manually Mark Present" onclick="adminApp.manualAttend(${reg.id}, ${eventId}, '${reg.name}')">✓</button>` : ''}
                <button class="btn-icon delete" title="Remove Participant" onclick="adminApp.removeParticipant(${reg.id}, ${eventId}, '${reg.name}')">🗑</button>
            </div>
        </td>
      </tr>
    `).join('');

    setTimeout(() => {
      document.getElementById('participants-view').scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 100);
  },

  manualAttend: function (regId, eventId, name) {
    if (!confirm(`Manually verify attendance for ${name}?`)) return;
    let registrations = getRegistrations();
    const index = registrations.findIndex(r => r.id === regId);
    if (index > -1) {
      registrations[index].attended = true;
      registrations[index].attendanceDate = new Date().toISOString();
      saveRegistrations(registrations);
      this.loadDashboard();
      this.viewParticipants(eventId, getEvents().find(e => e.id === eventId).title);
    }
  },

  removeParticipant: function (regId, eventId, name) {
    if (!confirm(`Remove registration for ${name} from this event?`)) return;

    const registrations = getRegistrations().filter(r => r.id !== regId);
    saveRegistrations(registrations);

    this.loadDashboard();
    const ev = getEvents().find(e => e.id === eventId);
    if (ev) this.viewParticipants(eventId, ev.title);
  },

  exportReport: function () {
    if (!this.currentEventId) return;
    const ev = getEvents().find(e => e.id === this.currentEventId);
    const registrations = getRegistrations().filter(r => r.eventId === this.currentEventId);

    if (registrations.length === 0) {
      alert("No participants to export for this event!");
      return;
    }

    const headers = ["Reg ID", "Name", "Email", "Phone", "Department", "Registration Date", "Attended", "Attendance Time"];
    const rows = registrations.map(r => [
      r.id,
      `"${r.name.replace(/"/g, '""')}"`,
      r.email,
      `"${r.phone}"`,
      `"${r.dept}"`,
      new Date(r.date).toLocaleString(),
      r.attended ? "Yes" : "No",
      r.attended ? new Date(r.attendanceDate).toLocaleString() : "N/A"
    ]);

    const csvContent = "data:text/csv;charset=utf-8," + [headers.join(","), ...rows.map(e => e.join(","))].join("\n");

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `Event_Report_${ev.title.replace(/\s+/g, '_')}_${ev.date}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  },

  hideParticipants: function () {
    document.getElementById('participants-view').classList.add('hidden');
    this.currentEventId = null;
  },

  openModal: function (id) {
    document.getElementById(id).classList.add('active');
    document.body.style.overflow = 'hidden';
  },

  closeModal: function (id) {
    document.getElementById(id).classList.remove('active');
    document.body.style.overflow = 'auto';
  }
};


// On page load Initializer
document.addEventListener("DOMContentLoaded", () => {
  app.initTheme(); // Ensure theme is applied immediately

  if (document.getElementById('page-home')) {
    app.init();
  }

  const loginModal = document.getElementById('admin-login-modal');
  if (loginModal && loginModal.classList.contains('active')) {
    document.body.style.overflow = 'hidden';
  } else if (document.getElementById('admin-content')) {
    adminApp.loadDashboard();
  }
});
