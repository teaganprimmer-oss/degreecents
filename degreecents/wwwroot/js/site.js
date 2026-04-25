// Degree Cents – Global JavaScript (site.js)

// ═══ EARLY RESTORE — font + accent (runs before DOMContentLoaded) ═══
(function earlyRestore() {
    // Font — set CSS variable so all elements pick it up
    const fontStack = localStorage.getItem('dc_font_stack');
    if (fontStack) {
        document.documentElement.style.setProperty('--body-font', fontStack);
        if (document.body) document.body.style.fontFamily = fontStack;
    }

    // Accent colour
    const hex = localStorage.getItem('dc_accent_hex');
    if (hex && /^#[0-9A-Fa-f]{6}$/.test(hex)) {
        const r = parseInt(hex.slice(1,3),16);
        const g = parseInt(hex.slice(3,5),16);
        const b = parseInt(hex.slice(5,7),16);
        const darken = (v,a) => Math.max(0,Math.round(v*(1-a)));
        const dim = `rgb(${darken(r,0.3)},${darken(g,0.3)},${darken(b,0.3)})`;
        const s = document.documentElement.style;
        s.setProperty('--gold',        hex);
        s.setProperty('--gold-dim',    dim);
        s.setProperty('--gold-glow',   `rgba(${r},${g},${b},0.22)`);
        s.setProperty('--gold-subtle', `rgba(${r},${g},${b},0.09)`);
    }
})();

// ═══════════════════════════ UTILITIES ═══════════════════════════
function showToast(msg, type = 'info') {
    let t = document.getElementById('toast');
    if (!t) {
        t = document.createElement('div');
        t.id = 'toast';
        document.body.appendChild(t);
    }
    t.textContent = msg;
    t.className = 'show toast-' + type;
    clearTimeout(t._timer);
    t._timer = setTimeout(() => { t.className = ''; }, 3200);
}

function openModal(id) { document.getElementById(id)?.classList.add('open'); }
function closeModal(id) { document.getElementById(id)?.classList.remove('open'); }
function isValidEmail(e) { return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e); }


// ═══════════════════════════ STATE & STORAGE ═══════════════════════════
const STORAGE_KEY = 'dc_members';
const TX_KEY = 'dc_transactions';
const GOAL_KEY = 'dc_goals';

let currentUser = JSON.parse(localStorage.getItem('dc_currentUser')) || null;

const loadMembers = () => JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
const saveMembers = (m) => localStorage.setItem(STORAGE_KEY, JSON.stringify(m));
const loadTx = () => JSON.parse(localStorage.getItem(TX_KEY)) || {};
const saveTx = (tx) => localStorage.setItem(TX_KEY, JSON.stringify(tx));
const loadGoals = () => JSON.parse(localStorage.getItem(GOAL_KEY)) || {};
const saveGoals = (g) => localStorage.setItem(GOAL_KEY, JSON.stringify(g));

// Seed demo data
function seedAdmin() {
    let members = loadMembers();
    if (!members.find(m => m.email === 'admin@degreecents.co.za')) {
        const adminId = 'admin_1';
        members.push({
            id: adminId, name: 'Admin User', email: 'admin@degreecents.co.za',
            password: 'admin123', role: 'admin',
            bank: 'Standard Bank', funding: 'NSFAS Bursary', income: 6500, goal: 'Build Credit',
            joined: new Date().toISOString(), creditScore: 684
        });
        saveMembers(members);

        const allTx = loadTx();
        const today = new Date().toLocaleDateString('en-ZA', { day: '2-digit', month: 'short', year: 'numeric' });
        allTx[adminId] = [
            { id: 't1', desc: 'NSFAS Deposit', amt: 6500, type: 'income', cat: 'NSFAS / Bursary', date: today },
            { id: 't2', desc: 'Checkers Hatfield', amt: 312, type: 'expense', cat: 'Food & Groceries', date: today }
        ];
        saveTx(allTx);

        const allGoals = loadGoals();
        allGoals[adminId] = [
            { id: 'g1', name: "Driver's Licence", current: 1200, target: 3000 },
            { id: 'g2', name: "Laptop Upgrade", current: 4500, target: 8000 }
        ];
        saveGoals(allGoals);
    }
}
document.addEventListener('DOMContentLoaded', seedAdmin);

// ═══════════════════════════ GLOBAL FONT + ACCENT RESTORE ═══════════════════
// Reads from the same keys that Settings saves to.
(function(){
    // Font — set CSS variable so ALL elements pick it up via var(--body-font)
    var fontStack = localStorage.getItem('dc_font_stack');
    if (fontStack) {
        document.documentElement.style.setProperty('--body-font', fontStack);
        document.body.style.fontFamily = fontStack;
    }

    // Accent colour — read dc_accent_hex (the key Settings writes)
    var hex = localStorage.getItem('dc_accent_hex');
    if (hex && /^#[0-9A-Fa-f]{6}$/.test(hex)) {
        var ri = parseInt(hex.slice(1,3),16);
        var gi = parseInt(hex.slice(3,5),16);
        var bi = parseInt(hex.slice(5,7),16);
        var darkenC = function(v,a){ return Math.max(0,Math.round(v*(1-a))); };
        var dim = 'rgb('+darkenC(ri,.3)+','+darkenC(gi,.3)+','+darkenC(bi,.3)+')';
        var s = document.documentElement.style;
        s.setProperty('--gold',        hex);
        s.setProperty('--gold-dim',    dim);
        s.setProperty('--gold-glow',   'rgba('+ri+','+gi+','+bi+',0.22)');
        s.setProperty('--gold-subtle', 'rgba('+ri+','+gi+','+bi+',0.09)');
    }
})();

// ═══════════════════════════ AUTHENTICATION ═══════════════════════════
function doLogin() {
    const emailEl = document.getElementById('l_email');
    const passEl  = document.getElementById('l_pass');
    const ident   = emailEl ? emailEl.value.trim() : '';
    const pass    = passEl  ? passEl.value : '';
    const errEl   = document.getElementById('login-err');

    function showErr(msg) {
        if (errEl) { errEl.textContent = msg; errEl.style.display = 'block'; }
    }
    if (errEl) errEl.style.display = 'none';

    // Validate email format
    if (!ident) {
        showErr('Please enter your email address.');
        if (emailEl) emailEl.focus();
        return;
    }
    if (!isValidEmail(ident)) {
        showErr('Please enter a valid email address (e.g. john@gmail.com).');
        if (emailEl) { emailEl.classList.add('invalid'); emailEl.focus(); }
        return;
    } else {
        if (emailEl) emailEl.classList.remove('invalid');
    }

    if (!pass) {
        showErr('Please enter your password.');
        if (passEl) passEl.focus();
        return;
    }

    const members = loadMembers();
    const user = members.find(m => m.email.toLowerCase() === ident.toLowerCase() && m.password === pass);

    if (!user) {
        // Check if email exists to give a better hint
        const emailExists = members.find(m => m.email.toLowerCase() === ident.toLowerCase());
        if (emailExists) {
            showErr('Incorrect password. Please try again or use "Forgot password?" below.');
        } else {
            showErr('No account found with that email. Check the address or create a new account.');
        }
        return;
    }

    localStorage.setItem('dc_currentUser', JSON.stringify(user));
    window.location.href = '/Dashboard';
}

function doLogout() {
    localStorage.removeItem('dc_currentUser');
    window.location.href = '/Account/Login';
}

function doRegister() {
    const name      = document.getElementById('r_name')?.value.trim();
    const email     = document.getElementById('r_email')?.value.trim();
    const pass   = document.getElementById('r_pass')?.value;
    const pass2  = document.getElementById('r_pass2')?.value;
    const fund   = document.getElementById('r_fund')?.value;
    const income = Math.max(0, parseFloat(document.getElementById('r_income')?.value) || 0);
    const goal   = document.getElementById('r_goal')?.value;
    const errEl  = document.getElementById('reg-err');

    function showErr(msg) {
        if (errEl) { errEl.textContent = msg; errEl.style.display = 'block'; }
    }

    if (!name || !email || !pass || !pass2) { showErr('Please complete all required fields.'); return; }
    if (pass.length < 8) { showErr('Password must be at least 8 characters.'); return; }
    if (pass !== pass2)  { showErr('Passwords do not match.'); return; }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { showErr('Please enter a valid email address.'); return; }

    const members = loadMembers();
    if (members.find(m => m.email.toLowerCase() === email.toLowerCase())) {
        showErr('An account with that email already exists. Please sign in instead.');
        // Show sign-in link inside error
        if (errEl) errEl.innerHTML = 'An account with that email already exists. <a href="/Account/Login" style="color:var(--gold);font-weight:700;">Sign in instead →</a>';
        errEl.style.display = 'block';
        return;
    }

    const selBankEl = document.querySelector('.bank-btn.selected');
    const bank = selBankEl ? selBankEl.textContent.trim() : 'None';

    const newUser = {
        id: 'u_' + Date.now(),
        name, email,
        password: pass,
        role: 'user',
        bank, funding: fund, income, goal,
        joined: new Date().toISOString(),
        creditScore: 450
    };

    members.push(newUser);
    saveMembers(members);
    localStorage.setItem('dc_currentUser', JSON.stringify(newUser));
    showToast('Account created! Welcome to Degree Cents.', 'success');
    setTimeout(() => { window.location.href = '/Dashboard'; }, 800);
}

