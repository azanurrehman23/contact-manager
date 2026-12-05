import { useEffect, useMemo, useState } from "react";
import {
  createUserWithEmailAndPassword, onAuthStateChanged, signInWithEmailAndPassword,
  signOut, updateProfile
} from "firebase/auth";
import {
  addDoc, collection, deleteDoc, doc, onSnapshot, orderBy, query,
  serverTimestamp, updateDoc
} from "firebase/firestore";
import {
  BookUser, Search, Plus, Pencil, Trash2, LogOut, Mail, Phone, UserRound,
  X, Users, ContactRound, ShieldCheck, Menu, ArrowUpRight
} from "lucide-react";
import { auth, db, firebaseReady } from "./firebase.js";

const emptyForm = { name: "", phone: "", email: "", notes: "" };

function friendlyError(error) {
  const messages = {
    "auth/invalid-credential": "Email or password is incorrect.",
    "auth/email-already-in-use": "An account with this email already exists.",
    "auth/weak-password": "Please choose a password with at least 6 characters.",
    "auth/invalid-email": "Please enter a valid email address.",
    "auth/too-many-requests": "Too many attempts. Please try again later."
  };
  return messages[error.code] || error.message || "Something went wrong.";
}

function initials(name = "") {
  return name.trim().split(/\s+/).slice(0, 2).map(part => part[0]?.toUpperCase()).join("") || "?";
}

function AuthScreen() {
  const [mode, setMode] = useState("login");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function submit(event) {
    event.preventDefault();
    setError("");
    setBusy(true);
    try {
      if (mode === "signup") {
        const result = await createUserWithEmailAndPassword(auth, email.trim(), password);
        if (name.trim()) await updateProfile(result.user, { displayName: name.trim() });
      } else {
        await signInWithEmailAndPassword(auth, email.trim(), password);
      }
    } catch (err) { setError(friendlyError(err)); }
    finally { setBusy(false); }
  }

  return <main className="auth-shell">
    <section className="auth-card">
      <div className="brand-mark"><BookUser size={25}/></div>
      <p className="eyebrow">YOUR PERSONAL ADDRESS BOOK</p>
      <h1>{mode === "login" ? "Welcome back" : "Create your account"}</h1>
      <p className="muted">Keep the people who matter, all in one place.</p>
      <form onSubmit={submit} className="auth-form">
        {mode === "signup" && <label>Full name<input value={name} onChange={e => setName(e.target.value)} placeholder="Your name" required maxLength={100}/></label>}
        <label>Email address<input type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="you@example.com" required autoComplete="email"/></label>
        <label>Password<input type="password" value={password} onChange={e => setPassword(e.target.value)} placeholder="At least 6 characters" required minLength={6} autoComplete={mode === "login" ? "current-password" : "new-password"}/></label>
        {error && <div className="alert">{error}</div>}
        <button className="primary-btn full" disabled={busy}>{busy ? "Please wait..." : mode === "login" ? "Sign in" : "Create account"}</button>
      </form>
      <p className="switch-auth">{mode === "login" ? "New here?" : "Already have an account?"} <button onClick={() => {setMode(mode === "login" ? "signup" : "login"); setError("");}}>{mode === "login" ? "Create an account" : "Sign in"}</button></p>
      <div className="secure-note"><ShieldCheck size={15}/> Your contacts are private to your account.</div>
    </section>
  </main>;
}

function ContactModal({ contact, onClose, onSave, busy }) {
  const [form, setForm] = useState(contact || emptyForm);
  const [error, setError] = useState("");
  function change(key, value) { setForm(current => ({ ...current, [key]: value })); }
  async function submit(event) {
    event.preventDefault();
    setError("");
    if (!form.name.trim()) return setError("Please enter a contact name.");
    if (!form.phone.trim() && !form.email.trim()) return setError("Add at least a phone number or email.");
    try { await onSave({ ...form, name: form.name.trim(), phone: form.phone.trim(), email: form.email.trim(), notes: form.notes.trim() }); }
    catch (err) { setError(friendlyError(err)); }
  }
  return <div className="modal-backdrop" onMouseDown={e => {if(e.target === e.currentTarget) onClose();}}>
    <section className="modal">
      <div className="modal-head"><div><p className="eyebrow">{contact ? "UPDATE DETAILS" : "NEW ENTRY"}</p><h2>{contact ? "Edit contact" : "Add a contact"}</h2></div><button className="icon-btn" onClick={onClose} aria-label="Close"><X/></button></div>
      <form onSubmit={submit} className="contact-form">
        <label>Full name *<input autoFocus value={form.name} onChange={e => change("name", e.target.value)} placeholder="e.g. Ayesha Khan" maxLength={100}/></label>
        <div className="two-col">
          <label>Phone number<input value={form.phone} onChange={e => change("phone", e.target.value)} placeholder="+92 300 1234567" maxLength={30}/></label>
          <label>Email address<input type="email" value={form.email} onChange={e => change("email", e.target.value)} placeholder="name@email.com" maxLength={120}/></label>
        </div>
        <label>Notes <span className="optional">(optional)</span><textarea value={form.notes} onChange={e => change("notes", e.target.value)} placeholder="Add a reminder or extra details..." rows={3} maxLength={500}/></label>
        {error && <div className="alert">{error}</div>}
        <div className="modal-actions"><button type="button" className="secondary-btn" onClick={onClose}>Cancel</button><button className="primary-btn" disabled={busy}>{busy ? "Saving..." : contact ? "Save changes" : "Save contact"}</button></div>
      </form>
    </section>
  </div>;
}

function ContactCard({ contact, onEdit, onDelete }) {
  return <article className="contact-card">
    <div className="avatar">{initials(contact.name)}</div>
    <div className="contact-main">
      <h3>{contact.name}</h3>
      {contact.phone && <p><Phone size={14}/>{contact.phone}</p>}
      {contact.email && <p><Mail size={14}/><span className="truncate">{contact.email}</span></p>}
      {contact.notes && <p className="contact-notes">{contact.notes}</p>}
    </div>
    <div className="card-actions">
      <button className="icon-btn" onClick={() => onEdit(contact)} aria-label={`Edit ${contact.name}`} title="Edit"><Pencil size={17}/></button>
      <button className="icon-btn danger-hover" onClick={() => onDelete(contact)} aria-label={`Delete ${contact.name}`} title="Delete"><Trash2 size={17}/></button>
    </div>
  </article>;
}

function Dashboard({ user }) {
  const [contacts, setContacts] = useState([]);
  const [search, setSearch] = useState("");
  const [modalContact, setModalContact] = useState(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [pageError, setPageError] = useState("");
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const contactsRef = collection(db, "users", user.uid, "contacts");
    const q = query(contactsRef, orderBy("name"));
    return onSnapshot(q, snapshot => {
      setContacts(snapshot.docs.map(item => ({ id: item.id, ...item.data() })));
      setPageError("");
    }, err => setPageError(err.code === "permission-denied" ? "Access denied. Check your Firestore Security Rules." : err.message));
  }, [user.uid]);

  const filtered = useMemo(() => {
    const term = search.toLowerCase().trim();
    if (!term) return contacts;
    return contacts.filter(c => [c.name, c.phone, c.email, c.notes].some(value => (value || "").toLowerCase().includes(term)));
  }, [contacts, search]);

  async function saveContact(data) {
    setBusy(true);
    try {
      const ref = collection(db, "users", user.uid, "contacts");
      const payload = { ...data, createdAt: modalContact?.createdAt || serverTimestamp(), updatedAt: serverTimestamp() };
      if (modalContact?.id) await updateDoc(doc(db, "users", user.uid, "contacts", modalContact.id), payload);
      else await addDoc(ref, payload);
      setModalOpen(false); setModalContact(null);
    } finally { setBusy(false); }
  }

  async function deleteContact(contact) {
    if (!window.confirm(`Delete ${contact.name} from your contacts?`)) return;
    try { await deleteDoc(doc(db, "users", user.uid, "contacts", contact.id)); }
    catch (err) { setPageError(friendlyError(err)); }
  }

  function openAdd() { setModalContact(null); setModalOpen(true); }
  function openEdit(contact) { setModalContact(contact); setModalOpen(true); }

  return <div className="app-shell">
    <aside className={`sidebar ${menuOpen ? "open" : ""}`}>
      <div className="side-brand"><div className="brand-mark small"><BookUser size={21}/></div><span>Contact<span className="brand-light">ly</span></span></div>
      <div className="side-label">WORKSPACE</div>
      <div className="nav-item active"><Users size={18}/> All contacts <span>{contacts.length}</span></div>
      <div className="sidebar-bottom"><div className="privacy-card"><ShieldCheck size={18}/><div><b>Private by design</b><small>Your data belongs to you.</small></div></div><div className="user-mini"><div className="avatar mini">{initials(user.displayName || user.email)}</div><div className="user-info"><b>{user.displayName || "My account"}</b><small>{user.email}</small></div><button className="icon-btn" onClick={() => signOut(auth)} title="Sign out"><LogOut size={17}/></button></div></div>
    </aside>
    <main className="main-area">
      <header className="topbar"><button className="mobile-menu icon-btn" onClick={() => setMenuOpen(!menuOpen)}><Menu/></button><div className="breadcrumb">Workspace <span>/</span> <b>All contacts</b></div><button className="profile-pill" onClick={() => signOut(auth)}><span className="avatar tiny">{initials(user.displayName || user.email)}</span><span>Sign out</span><LogOut size={15}/></button></header>
      <section className="content">
        <div className="page-heading"><div><p className="eyebrow">YOUR NETWORK</p><h1>All contacts</h1><p className="muted">A simple home for all your important connections.</p></div><button className="primary-btn add-btn" onClick={openAdd}><Plus size={18}/> Add contact</button></div>
        <div className="stats-row"><div className="stat-card"><div className="stat-icon"><ContactRound size={20}/></div><div><span>Total contacts</span><strong>{contacts.length}</strong></div></div><div className="stat-card"><div className="stat-icon soft-green"><UserRound size={20}/></div><div><span>Search results</span><strong>{filtered.length}</strong></div></div></div>
        <div className="list-toolbar"><div><h2>Contact list</h2><p className="muted">{contacts.length === 1 ? "1 saved contact" : `${contacts.length} saved contacts`}</p></div><div className="search-box"><Search size={18}/><input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search name, phone, email..."/>{search && <button onClick={() => setSearch("")} aria-label="Clear search"><X size={16}/></button>}</div></div>
        {pageError && <div className="alert page-alert">{pageError}</div>}
        {filtered.length ? <div className="contact-grid">{filtered.map(contact => <ContactCard key={contact.id} contact={contact} onEdit={openEdit} onDelete={deleteContact}/>)}</div> :
          <div className="empty-state"><div className="empty-icon"><BookUser size={30}/></div><h3>{search ? "No matching contacts" : "Your address book is empty"}</h3><p>{search ? "Try another name, phone number or email." : "Add your first contact to get started."}</p>{!search && <button className="primary-btn" onClick={openAdd}><Plus size={17}/> Add your first contact</button>}</div>}
        <footer className="footer-note"><ShieldCheck size={15}/> Your contacts are stored securely in your private Firebase account.</footer>
      </section>
    </main>
    {modalOpen && <ContactModal contact={modalContact} onClose={() => {setModalOpen(false); setModalContact(null);}} onSave={saveContact} busy={busy}/>}
  </div>;
}

export default function App() {
  const [user, setUser] = useState(undefined);
  const [configError, setConfigError] = useState(false);

  useEffect(() => {
    if (!firebaseReady) { setConfigError(true); return; }
    return onAuthStateChanged(auth, current => setUser(current));
  }, []);

  if (configError) return <main className="setup-screen"><div className="setup-card"><div className="brand-mark"><BookUser/></div><h1>Connect your Firebase project</h1><p>Copy <code>.env.example</code> to <code>.env</code>, then add your Firebase Web App configuration values. See the README for step-by-step instructions.</p><p className="muted">After adding the configuration, restart the development server.</p></div></main>;
  if (user === undefined) return <div className="loading-screen"><div className="brand-mark"><BookUser/></div><p>Loading your workspace...</p></div>;
  return user ? <Dashboard user={user}/> : <AuthScreen/>;
}
