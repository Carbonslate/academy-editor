
const $ = (s, root = document) => root.querySelector(s);

const state = {
  user: JSON.parse(sessionStorage.getItem('classroom_user') || 'null'),
  view: 'home',
  classes: JSON.parse(localStorage.getItem('classroom_classes') || '[]'),
  demoUsers: [],
  editor: null,
  currentClass: null
};

const main = $('#main');
const nav = $('#top-nav');
const actions = $('#top-actions');

function save() {
  localStorage.setItem('classroom_classes', JSON.stringify(state.classes));
}

function toast(message) {
  const el = $('#toast');
  el.textContent = message;
  el.classList.add('show');
  setTimeout(() => el.classList.remove('show'), 2600);
}

function go(view) {
  state.view = view;
  render();
}

function esc(value) {
  return String(value).replace(/[&<>"']/g, c => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;',
    '"': '&quot;', "'": '&#39;'
  }[c]));
}

function header() {
  nav.innerHTML = state.user
    ? `<a href="#" data-view="dashboard"
        class="${state.view === 'dashboard' ? 'active' : ''}">
        Dashboard
      </a>`
    : `<a href="#features" data-view="home">Features</a>`;

  actions.innerHTML = state.user
    ? `<span class="role-pill">${esc(state.user.role)}</span>
       <button class="btn btn-ghost" id="logout">Log out</button>`
    : `<button class="btn btn-ghost" data-view="login">Log in</button>
       <button class="btn btn-primary" data-view="signup">Get started</button>`;
}

function home() {
  return `
    <div class="main-wrap">
      <section class="hero">
        <div>
          <div class="eyebrow">A better way to learn programming</div>
          <h1>Build things.<br>Learn together.</h1>
          <p>
            A collaborative coding space where teachers create classes,
            students write real code, and everyone learns by building.
          </p>
          <div class="hero-actions">
            <button class="btn btn-primary" data-view="signup">
              Create an account →
            </button>
            <button class="btn btn-secondary" data-view="login">
              I already have an account
            </button>
          </div>
        </div>

        <div class="editor-preview">
          <div class="preview-head">
            <i class="dot"></i>
            <i class="dot"></i>
            <i class="dot"></i>
            <span class="preview-label">welcome.py</span>
          </div>
          <div class="preview-code">
            <div><span class="code-purple">def</span>
              <span class="code-blue">welcome</span>(name):
            </div>
            <div>&nbsp;&nbsp;&nbsp;&nbsp;message =
              <span class="code-green">f"Hello, {name}!"</span>
            </div>
            <div>&nbsp;&nbsp;&nbsp;&nbsp;
              <span class="code-purple">return</span> message
            </div>
            <br>
            <div><span class="code-blue">print</span>(
              welcome(<span class="code-green">"future developer"</span>))
            </div>
          </div>
        </div>
      </section>

      <section id="features">
        <div class="eyebrow">Made for classrooms</div>
        <h2 style="font-size:27px;letter-spacing:-.8px;margin:9px 0">
          Everything in one coding space.
        </h2>

        <div class="feature-grid">
          <article class="feature">
            <div class="feature-icon">01</div>
            <h3>Teacher-led classes</h3>
            <p>Create a class, invite students with a code,
              and organize coding sessions.</p>
          </article>

          <article class="feature">
            <div class="feature-icon">02</div>
            <h3>A real code editor</h3>
            <p>Write code in a Monaco-powered editor
              with familiar developer tools.</p>
          </article>

          <article class="feature">
            <div class="feature-icon">03</div>
            <h3>Learn together</h3>
            <p>A foundation for shared projects,
              live collaboration, and teacher guidance.</p>
          </article>
        </div>
      </section>
    </div>
  `;
}

function auth(mode) {
  const signup = mode === 'signup';

  return `
    <div class="auth-wrap">
      <form class="auth-card" id="auth-form">
        <div class="eyebrow">${signup ? 'Get started' : 'Welcome back'}</div>

        <h1>${signup ? 'Create your account' : 'Sign in'}</h1>

        <p>${signup
          ? 'Join your coding classroom.'
          : 'Continue to your coding classroom.'}
        </p>

        ${signup ? `
          <div class="field">
            <label for="name">Full name</label>
            <input id="name" name="name"
              placeholder="Your name" required maxlength="60">
          </div>
        ` : ''}

        <div class="field">
          <label for="email">Email address</label>
          <input id="email" name="email" type="email"
            placeholder="you@example.com" required>
        </div>

        <div class="field">
          <label for="password">Password</label>
          <input id="password" name="password" type="password"
            placeholder="At least 8 characters" minlength="8" required>
        </div>

        ${signup ? `
          <div class="field">
            <label for="role">I am a</label>
            <select id="role" name="role">
              <option value="student">Student</option>
              <option value="teacher">Teacher</option>
            </select>
          </div>
        ` : ''}

        <button class="btn btn-primary" type="submit">
          ${signup ? 'Create account' : 'Log in'}
        </button>

        <div class="auth-switch">
          ${signup ? 'Already have an account?' : 'New to Classroom?'}
          <span class="link" data-view="${signup ? 'login' : 'signup'}">
            ${signup ? 'Log in' : 'Create an account'}
          </span>
        </div>

        <div class="notice">
          Prototype authentication only. A secure backend is required
          before real student accounts can be used.
        </div>
      </form>
    </div>
  `;
}

function dashboard() {
  const mine = state.classes.filter(c =>
    state.user.role === 'teacher'
      ? c.owner === state.user.email
      : c.students.includes(state.user.email)
  );

  return `
    <div class="main-wrap">
      <div class="page-heading">
        <div>
          <div class="eyebrow">${esc(state.user.role)} workspace</div>
          <h1>Hello, ${esc(state.user.name.split(' ')[0])}</h1>
          <p>Here's what's happening in your coding classroom.</p>
        </div>

        <div>
          ${state.user.role === 'teacher'
            ? '<button class="btn btn-primary" id="create-class">+ Create class</button>'
            : '<button class="btn btn-primary" id="join-class">Join a class</button>'}
        </div>
      </div>

      <div class="stats-grid">
        <div class="stat">
          <div class="stat-label">Your classes</div>
          <div class="stat-value">${mine.length}</div>
        </div>

        <div class="stat">
          <div class="stat-label">Workspace</div>
          <div class="stat-value" style="font-size:20px">Monaco</div>
        </div>

        <div class="stat">
          <div class="stat-label">Account type</div>
          <div class="stat-value"
            style="font-size:20px;text-transform:capitalize">
            ${esc(state.user.role)}
          </div>
        </div>
      </div>

      <h2 class="section-title">
        ${state.user.role === 'teacher' ? 'Your classes' : 'Joined classes'}
      </h2>

      ${mine.length ? `
        <div class="class-grid">
          ${mine.map(c => `
            <article class="class-card">
              <h3>${esc(c.name)}</h3>

              <div class="class-meta">
                Created by ${esc(c.ownerName)} · ${c.students.length} students
              </div>

              ${state.user.role === 'teacher' ? `
                <div class="class-code">
                  JOIN CODE: ${esc(c.code)}
                </div>
              ` : ''}

              <div class="class-actions">
                <button class="btn btn-primary"
                  data-open-class="${esc(c.id)}">
                  Open workspace
                </button>
              </div>
            </article>
          `).join('')}
        </div>
      ` : `
        <div class="empty">
          <strong>No classes yet</strong>
          <p>
            ${state.user.role === 'teacher'
              ? 'Create your first class to invite students.'
              : 'Ask your teacher for a class joining code.'}
          </p>
        </div>
      `}
    </div>
  `;
}

function workspace() {
  const c = state.classes.find(x => x.id === state.currentClass);

  return `
    <div class="workspace">
      <div class="workspace-toolbar">
        <div>
          <strong>${esc(c?.name || 'Coding workspace')}</strong>
          <div class="muted">Personal editor · collaboration not connected</div>
        </div>

        <div style="display:flex;gap:8px">
          <button class="btn btn-secondary" id="run-code">Run</button>
          <button class="btn btn-ghost" id="back-dashboard">Back</button>
        </div>
      </div>

      <div class="workspace-body">
        <aside class="file-sidebar">
          <h4>Explorer</h4>
          <div class="file-item active">◇ main.js</div>
          <div class="file-item">◇ README.md</div>
        </aside>

        <section class="editor-area">
          <div class="editor-tabs">
            <span class="editor-tab">main.js</span>
          </div>

          <div id="monaco"></div>

          <div class="output">
            <div class="output-head">Output</div>
            <div class="output-content" id="output">
              Ready. Press Run to execute your JavaScript.
            </div>
          </div>
        </section>
      </div>
    </div>
  `;
}

function render() {
  header();

  if (state.view === 'home') {
    main.innerHTML = home();
  } else if (state.view === 'login' || state.view === 'signup') {
    main.innerHTML = auth(state.view);
  } else if (state.view === 'dashboard') {
    if (!state.user) {
      state.view = 'login';
      main.innerHTML = auth('login');
    } else {
      main.innerHTML = dashboard();
    }
  } else if (state.view === 'workspace') {
    if (!state.user) {
      state.view = 'login';
      main.innerHTML = auth('login');
    } else {
      main.innerHTML = workspace();
      initEditor();
    }
  }
}

function initEditor() {
  if (typeof require !== 'function') {
    const out = $('#output');
    if (out) out.textContent = 'Monaco is loading. Check your internet connection.';
    return;
  }

  require.config({
    paths: {
      vs: 'https://cdnjs.cloudflare.com/ajax/libs/monaco-editor/0.52.2/min/vs'
    }
  });

  require(['vs/editor/editor.main'], () => {
    const host = $('#monaco');
    if (!host) return;

    state.editor = monaco.editor.create(host, {
      value: `// Welcome to your classroom workspace

function greet(name) {
  return \`Hello, \${name}!\`;
}

console.log(greet("world"));
`,
      language: 'javascript',
      theme: 'vs',
      automaticLayout: true,
      minimap: { enabled: false },
      fontSize: 14,
      fontFamily: 'JetBrains Mono, monospace',
      scrollBeyondLastLine: false
    });
  });
}

function modal(title, description, fields, submitText, callback) {
  const wrap = document.createElement('div');
  wrap.className = 'modal-backdrop';

  wrap.innerHTML = `
    <form class="modal" id="modal-form">
      <h2>${title}</h2>
      <p>${description}</p>
      ${fields}

      <div class="modal-actions">
        <button type="button" class="btn btn-secondary" id="cancel-modal">
          Cancel
        </button>
        <button class="btn btn-primary">${submitText}</button>
      </div>
    </form>
  `;

  document.body.append(wrap);

  $('#cancel-modal', wrap).onclick = () => wrap.remove();

  $('#modal-form', wrap).onsubmit = e => {
    e.preventDefault();
    const data = Object.fromEntries(new FormData(e.currentTarget));
    callback(data);
    wrap.remove();
  };
}

document.addEventListener('click', e => {
  const view = e.target.closest('[data-view]');

  if (view) {
    e.preventDefault();
    go(view.dataset.view);
    return;
  }

  if (e.target.id === 'logout') {
    state.user = null;
    sessionStorage.removeItem('classroom_user');
    go('home');
    toast('You have logged out.');
  }

  if (e.target.id === 'create-class') {
    modal(
      'Create a class',
      'Give your students a class to join.',
      `<div class="field">
        <label>Class name</label>
        <input name="name" placeholder="e.g. Intro to JavaScript"
          required maxlength="70">
      </div>`,
      'Create class',
      d => {
        const code = Math.random().toString(36).slice(2, 8).toUpperCase();

        state.classes.push({
          id: crypto.randomUUID(),
          name: d.name,
          code,
          owner: state.user.email,
          ownerName: state.user.name,
          students: []
        });

        save();
        render();
        toast(`Class created. Join code: ${code}`);
      }
    );
  }

  if (e.target.id === 'join-class') {
    modal(
      'Join a class',
      'Enter the code provided by your teacher.',
      `<div class="field">
        <label>Class code</label>
        <input name="code" placeholder="ABC123" required maxlength="8">
      </div>`,
      'Join class',
      d => {
        const c = state.classes.find(
          x => x.code === d.code.trim().toUpperCase()
        );

        if (!c) {
          toast('Class not found in this browser.');
          return;
        }

        if (!c.students.includes(state.user.email)) {
          c.students.push(state.user.email);
        }

        save();
        render();
        toast('You joined the class.');
      }
    );
  }

  const open = e.target.closest('[data-open-class]');

  if (open) {
    state.currentClass = open.dataset.openClass;
    go('workspace');
  }

  if (e.target.id === 'back-dashboard') {
    go('dashboard');
  }

  if (e.target.id === 'run-code') {
    const code = state.editor?.getValue() || '';
    const output = $('#output');

    output.textContent = 'Running…';

    // Execute JavaScript in a sandboxed iframe.
    const frame = document.createElement('iframe');
    frame.setAttribute('sandbox', 'allow-scripts');
    frame.style.display = 'none';

    const safeCode = JSON.stringify(code).replace(/</g, '\\u003c');

    frame.srcdoc = `<!doctype html>
      <script>
        const userCode = ${safeCode};
        const lines = [];

        const log = (...args) => lines.push(
          args.map(x => {
            try {
              return typeof x === 'string' ? x : JSON.stringify(x);
            } catch {
              return String(x);
            }
          }).join(' ')
        );

        try {
          new Function('console', userCode)({
            log,
            error: (...a) => log('Error:', ...a),
            warn: (...a) => log('Warning:', ...a)
          });

          parent.postMessage({
            type: 'classroom-output',
            lines
          }, '*');

        } catch (e) {
          parent.postMessage({
            type: 'classroom-output',
            error: e.name + ': ' + e.message
          }, '*');
        }
      </script>`;

    const receive = event => {
      if (
        event.source !== frame.contentWindow ||
        event.data?.type !== 'classroom-output'
      ) return;

      window.removeEventListener('message', receive);

      output.textContent =
        event.data.error ||
        event.data.lines.join('\n') ||
        'Program finished with no output.';

      frame.remove();
    };

    window.addEventListener('message', receive);
    document.body.append(frame);

    setTimeout(() => {
      if (frame.isConnected) {
        window.removeEventListener('message', receive);
        output.textContent = 'Execution timed out after 5 seconds.';
        frame.remove();
      }
    }, 5000);
  }
});

document.addEventListener('submit', e => {
  if (e.target.id !== 'auth-form') return;

  e.preventDefault();

  const d = Object.fromEntries(new FormData(e.target));

  if (state.view === 'signup') {
    if (state.demoUsers.some(u => u.email === d.email)) {
      toast('This email is already registered in this demo session.');
      return;
    }

    const user = {
      name: d.name,
      email: d.email,
      password: d.password,
      role: d.role
    };

    state.demoUsers.push(user);

    state.user = {
      name: user.name,
      email: user.email,
      role: user.role
    };

  } else {
    const user = state.demoUsers.find(
      u => u.email === d.email && u.password === d.password
    );

    if (!user) {
      toast('Incorrect email or password.');
      return;
    }

    state.user = {
      name: user.name,
      email: user.email,
      role: user.role
    };
  }

  sessionStorage.setItem(
    'classroom_user',
    JSON.stringify(state.user)
  );

  go('dashboard');
  toast('Welcome to Classroom.');
});

render();
