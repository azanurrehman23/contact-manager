import { useEffect, useMemo, useState } from "react";
import { onAuthStateChanged, createUserWithEmailAndPassword, signInWithEmailAndPassword, signOut } from "firebase/auth";
import { addDoc, collection, deleteDoc, doc, onSnapshot, orderBy, query, serverTimestamp, updateDoc } from "firebase/firestore";
import { auth, db, firebaseReady } from "./firebase";

export default function App() {
  const [user, setUser] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [mode, setMode] = useState("signin");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [contacts, setContacts] = useState([]);
  const [search, setSearch] = useState("");
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [contactEmail, setContactEmail] = useState("");
  const [notes, setNotes] = useState("");
  const [editing, setEditing] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  useEffect(() => {
    if (!firebaseReady) { setAuthLoading(false); return; }
    return onAuthStateChanged(auth, u => { setUser(u); setAuthLoading(false); });
  }, []);

  useEffect(() => {
    if (!user) { setContacts([]); return; }
    const ref = collection(db, "users", user.uid, "contacts");
    const q = query(ref, orderBy("name"));
    return onSnapshot(q, snap => {
      setContacts(snap.docs.map(d => ({ id: d.id, ...d.data() })));
      setError("");
    }, err => setError(`Could not load contacts: ${err.message}`));
  }, [user]);

  const visible = useMemo(() => {
    const s = search.trim().toLowerCase();
    if (!s) return contacts;
    return contacts.filter(c => [c.name, c.phone, c.email, c.notes].some(v => (v || "").toLowerCase().includes(s)));
  }, [contacts, search]);

  async function authenticate(e) {
    e.preventDefault(); setBusy(true); setError("");
    try {
      if (mode === "signup") await createUserWithEmailAndPassword(auth, email.trim(), password);
      else await signInWithEmailAndPassword(auth, email.trim(), password);
    } catch (e) { setError(e.message); }
    finally { setBusy(false); }
  }

  function clearForm() {
    setName(""); setPhone(""); setContactEmail(""); setNotes(""); setEditing(null);
  }

  async function saveContact(e) {
    e.preventDefault();
    if (!name.trim() || !phone.trim()) { setError("Name and phone number are required."); return; }
    setBusy(true); setError(""); setMessage("");
    const ref = collection(db, "users", user.uid, "contacts");
    const data = { name: name.trim(), phone: phone.trim(), email: contactEmail.trim(), notes: notes.trim(), updatedAt: serverTimestamp() };
    try {
      if (editing) await updateDoc(doc(db, "users", user.uid, "contacts", editing), data);
      else await addDoc(ref, { ...data, createdAt: serverTimestamp() });
      clearForm(); setMessage(editing ? "Contact updated." : "Contact saved.");
    } catch (e) { setError(`Save failed: ${e.message}`); }
    finally { setBusy(false); }
  }

  async function removeContact(id) {
    if (!confirm("Delete this contact?")) return;
    setError(""); setMessage("");
    try { await deleteDoc(doc(db, "users", user.uid, "contacts", id)); setMessage("Contact deleted."); }
    catch (e) { setError(`Delete failed: ${e.message}`); }
  }

  function startEdit(c) {
    setEditing(c.id); setName(c.name || ""); setPhone(c.phone || "");
    setContactEmail(c.email || ""); setNotes(c.notes || "");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  if (!firebaseReady) return <main className="auth-wrap"><section className="panel"><h1>Contact Manager</h1><p className="muted">Firebase configuration is missing.</p><p>In Vercel, add all six variables from <code>.env.example</code> using the values from Firebase Console → Project settings → Your apps → SDK setup and configuration. Redeploy after saving.</p></section></main>;
  if (authLoading) return <main className="auth-wrap"><p>Loading...</p></main>;

  if (!user) return <main className="auth-wrap"><section className="panel auth-panel">
    <div className="brand-mark">CM</div><p className="eyebrow">PERSONAL ADDRESS BOOK</p><h1>{mode === "signin" ? "Welcome back" : "Create your account"}</h1>
    <p className="muted">Securely manage your personal contacts.</p>
    <form onSubmit={authenticate}>
      <label>Email address<input type="email" value={email} onChange={e => setEmail(e.target.value)} required autoComplete="email"/></label>
      <label>Password<input type="password" value={password} onChange={e => setPassword(e.target.value)} minLength="6" required autoComplete={mode === "signin" ? "current-password" : "new-password"}/></label>
      {error && <p className="error">{error}</p>}
      <button disabled={busy}>{busy ? "Please wait..." : mode === "signin" ? "Sign in" : "Create account"}</button>
    </form>
    <p className="switch">{mode === "signin" ? "New here?" : "Already registered?"} <button className="link" onClick={() => {setMode(mode === "signin" ? "signup" : "signin"); setError("");}}>{mode === "signin" ? "Create an account" : "Sign in"}</button></p>
  </section></main>;

  return <main className="app-shell">
    <header className="topbar"><div className="brand"><span className="brand-mark small">CM</span><span>Contact<span className="accent">ly</span></span></div><div className="user-area"><span>{user.email}</span><button className="secondary compact" onClick={() => signOut(auth)}>Sign out</button></div></header>
    <section className="welcome"><div><p className="eyebrow">YOUR PRIVATE ADDRESS BOOK</p><h1>All contacts</h1><p className="muted">Keep the people who matter, all in one place.</p></div><div className="count"><strong>{contacts.length}</strong><span>CONTACTS</span></div></section>
    <div className="content-grid">
      <section className="panel form-panel"><div className="panel-heading"><div><p className="eyebrow">{editing ? "UPDATE DETAILS" : "NEW ENTRY"}</p><h2>{editing ? "Edit contact" : "Add contact"}</h2></div></div>
        <form onSubmit={saveContact}>
          <label>Full name *<input value={name} onChange={e => setName(e.target.value)} placeholder="e.g. Ali Ahmad" required/></label>
          <label>Phone number *<input value={phone} onChange={e => setPhone(e.target.value)} placeholder="+92 300 1234567" required/></label>
          <label>Email address<input type="email" value={contactEmail} onChange={e => setContactEmail(e.target.value)} placeholder="name@example.com"/></label>
          <label>Notes<textarea value={notes} onChange={e => setNotes(e.target.value)} placeholder="Add a note (optional)" rows="3"/></label>
          {error && <p className="error">{error}</p>}{message && <p className="success">{message}</p>}
          <div className="actions"><button disabled={busy}>{busy ? "Saving..." : editing ? "Update contact" : "Save contact"}</button>{editing && <button type="button" className="secondary" onClick={clearForm}>Cancel</button>}</div>
        </form>
      </section>
      <section className="list-section"><div className="list-head"><div><p className="eyebrow">YOUR COLLECTION</p><h2>Contact list</h2></div><span className="pill">{visible.length} shown</span></div>
        <input className="search" value={search} onChange={e => setSearch(e.target.value)} placeholder="Search name, phone, email or notes..."/>
        {visible.length === 0 ? <div className="empty"><div className="empty-icon">⌕</div><h3>{search ? "No matching contacts" : "Your address book is empty"}</h3><p className="muted">{search ? "Try another search term." : "Add your first contact using the form."}</p></div> :
          <div className="contact-list">{visible.map(c => <article className="contact-card" key={c.id}><div className="avatar">{(c.name || "?").slice(0,1).toUpperCase()}</div><div className="contact-info"><h3>{c.name}</h3><p>{c.phone}</p>{c.email && <p className="muted">{c.email}</p>}{c.notes && <p className="note">{c.notes}</p>}</div><div className="contact-actions"><button className="secondary compact" onClick={() => startEdit(c)}>Edit</button><button className="danger compact" onClick={() => removeContact(c.id)}>Delete</button></div></article>)}</div>}
      </section>
    </div>
    <footer>Contactly · Private by design · Firebase Authentication + Cloud Firestore</footer>
  </main>;
}