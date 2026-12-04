import React, { useEffect, useMemo, useState } from 'react';
import { createRoot } from 'react-dom/client';
import {
  addDoc, collection, deleteDoc, doc, onSnapshot, orderBy, query,
  serverTimestamp, updateDoc, where
} from 'firebase/firestore';
import {
  onAuthStateChanged, signInWithEmailAndPassword, signOut
} from 'firebase/auth';
import {
  Search, MessageCircle, ShieldCheck, Plus, LogOut, X, ImagePlus,
  RefreshCw, Tag, Eye, EyeOff, Trash2, Pencil, Store, Menu
} from 'lucide-react';
import { auth, db, isFirebaseConfigured } from './firebase';
import './style.css';

const CLOUD_NAME = import.meta.env.VITE_CLOUDINARY_CLOUD_NAME || 'k7w8at5v';
const UPLOAD_PRESET = import.meta.env.VITE_CLOUDINARY_UPLOAD_PRESET || 'indais_catalog_upload';
const FACEBOOK_PAGE_URL = import.meta.env.VITE_FACEBOOK_PAGE_URL || '';
const CATEGORIES = [
  'All items', "Men's T-shirt", "Ladies T-shirt", 'Ladies Blouse', 'Ladies Dress',
  'Adult Mix Shorts', "Children's Shorts", "Kids T-shirt", 'Hoodies', 'Zipper Jacket', 'Other'
];

function App() {
  const [user, setUser] = useState(null);
  const [products, setProducts] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState('All items');
  const [search, setSearch] = useState('');
  const [showAdmin, setShowAdmin] = useState(false);
  const [showLogin, setShowLogin] = useState(false);
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [loginError, setLoginError] = useState('');
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState('');
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({ name: '', category: "Men's T-shirt", status: 'available', photoUrl: '' });
  const [photoFile, setPhotoFile] = useState(null);

  useEffect(() => {
    if (!auth) return;
    return onAuthStateChanged(auth, setUser);
  }, []);

  useEffect(() => {
    if (!db) return;
    const q = query(collection(db, 'products'), where('status', '==', 'available'), orderBy('createdAt', 'desc'));
    return onSnapshot(q, (snapshot) => {
      setProducts(snapshot.docs.map((d) => ({ id: d.id, ...d.data() })));
    }, (error) => setNotice('Could not load products. Check Firestore rules and indexes: ' + error.message));
  }, []);

  const filteredProducts = useMemo(() => products.filter((p) => {
    const categoryMatch = selectedCategory === 'All items' || p.category === selectedCategory;
    const text = (p.name || '').toLowerCase();
    return categoryMatch && text.includes(search.trim().toLowerCase());
  }), [products, selectedCategory, search]);

  function resetForm() {
    setForm({ name: '', category: "Men's T-shirt", status: 'available', photoUrl: '' });
    setPhotoFile(null);
    setEditing(null);
  }

  async function handleLogin(e) {
    e.preventDefault();
    setLoginError('');
    try {
      await signInWithEmailAndPassword(auth, loginEmail.trim(), loginPassword);
      setShowLogin(false);
      setLoginPassword('');
      setShowAdmin(true);
    } catch (error) {
      setLoginError('Login failed. Check your email and password.');
    }
  }

  async function uploadPhoto() {
    if (!photoFile) return form.photoUrl;
    const body = new FormData();
    body.append('file', photoFile);
    body.append('upload_preset', UPLOAD_PRESET);
    body.append('folder', 'indais_catalog');
    const response = await fetch(`https://api.cloudinary.com/v1_1/${CLOUD_NAME}/image/upload`, {
      method: 'POST',
      body
    });
    const result = await response.json();
    if (!response.ok) throw new Error(result.error?.message || 'Photo upload failed.');
    return result.secure_url;
  }

  async function saveProduct(e) {
    e.preventDefault();
    if (!user || !db) return;
    if (!form.name.trim()) return setNotice('Please enter an item name.');
    setBusy(true);
    setNotice('');
    try {
      const photoUrl = await uploadPhoto();
      const payload = {
        name: form.name.trim(),
        category: form.category,
        status: form.status,
        photoUrl,
        updatedAt: serverTimestamp(),
      };
      if (editing) {
        await updateDoc(doc(db, 'products', editing), payload);
        setNotice('Product updated.');
      } else {
        await addDoc(collection(db, 'products'), { ...payload, createdAt: serverTimestamp() });
        setNotice('Product added to the catalog.');
      }
      resetForm();
    } catch (error) {
      setNotice(error.message || 'Could not save product.');
    } finally {
      setBusy(false);
    }
  }

  function startEdit(product) {
    setEditing(product.id);
    setForm({
      name: product.name || '',
      category: product.category || 'Other',
      status: product.status || 'available',
      photoUrl: product.photoUrl || ''
    });
    setPhotoFile(null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  async function removeProduct(id) {
    if (!user || !db || !window.confirm('Delete this listing permanently?')) return;
    try {
      await deleteDoc(doc(db, 'products', id));
      setNotice('Product deleted.');
    } catch (error) {
      setNotice('Could not delete product: ' + error.message);
    }
  }

  async function markSold(product) {
    if (!user || !db) return;
    await updateDoc(doc(db, 'products', product.id), { status: 'sold', updatedAt: serverTimestamp() });
    setNotice('Item marked as sold.');
  }

  const inquiryLink = FACEBOOK_PAGE_URL || 'https://www.facebook.com/';
  const messageText = encodeURIComponent("Hi Indai's R.T.W.! I would like to ask about an item in your online catalog.");

  return (
    <div className="app-shell">
      <header className="topbar">
        <a className="brand" href="#" aria-label="Indai's R.T.W. home">
          <span className="brand-mark"><Store size={21} /></span>
          <span><strong>INDAI'S R.T.W.</strong><small>AND GENERAL MERCHANDISE</small></span>
        </a>
        <nav className="top-actions">
          {user ? (
            <button className="admin-link" onClick={() => setShowAdmin((v) => !v)}><ShieldCheck size={16} /> Admin</button>
          ) : (
            <button className="admin-link" onClick={() => setShowLogin(true)}><ShieldCheck size={16} /> Admin Login</button>
          )}
        </nav>
      </header>

      <main>
        <section className="hero">
          <div className="hero-copy">
            <span className="eyebrow">YOUR EVERYDAY CLOTHING FINDS</span>
            <h1>Find your next<br /><em>favorite piece.</em></h1>
            <p>Browse our latest clothing finds from the comfort of your phone. New finds are added as they arrive.</p>
            <a className="hero-cta" href="#catalog">Explore the catalog <span>↘</span></a>
          </div>
          <div className="hero-art">
            <div className="hero-sticker">FRESH<br />FINDS<br /><b>♥</b></div>
            <div className="hero-frame"><div className="hero-frame-inner"><span>STYLE<br />YOUR<br />DAY</span><Tag size={38} /></div></div>
          </div>
        </section>

        <section className="catalog-section" id="catalog">
          <div className="section-heading">
            <div><span className="eyebrow">THE INDAI'S COLLECTION</span><h2>Browse the rack</h2></div>
            <span className="item-count">{filteredProducts.length} {filteredProducts.length === 1 ? 'ITEM' : 'ITEMS'}</span>
          </div>
          <div className="search-wrap"><Search size={18} /><input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search clothing..." aria-label="Search clothing" /></div>
          <div className="category-row">
            {CATEGORIES.map((category) => <button key={category} className={selectedCategory === category ? 'category-chip active' : 'category-chip'} onClick={() => setSelectedCategory(category)}>{category}</button>)}
          </div>

          {notice && <div className="notice" role="status">{notice}<button onClick={() => setNotice('')} aria-label="Dismiss notice"><X size={15} /></button></div>}

          {!isFirebaseConfigured ? (
            <div className="empty-state"><Store size={34} /><h3>Catalog setup in progress</h3><p>Firebase configuration is not connected yet. The store layout is ready; we'll connect the live catalog in the next setup step.</p></div>
          ) : filteredProducts.length === 0 ? (
            <div className="empty-state"><ImagePlus size={34} /><h3>No items to show just yet</h3><p>We're preparing the rack. Please check back for new finds!</p></div>
          ) : (
            <div className="product-grid">
              {filteredProducts.map((product) => <article className="product-card" key={product.id}>
                <div className="product-image">
                  {product.photoUrl ? <img src={product.photoUrl} alt={product.name} loading="lazy" /> : <div className="photo-placeholder"><ImagePlus size={30} /><span>PHOTO COMING SOON</span></div>}
                  <span className="availability">AVAILABLE</span>
                </div>
                <div className="product-info"><span className="product-category">{product.category}</span><h3>{product.name}</h3><div className="product-bottom"><strong>Message us for price</strong><a href={inquiryLink} target="_blank" rel="noreferrer" aria-label="Message Indai's R.T.W."><MessageCircle size={17} /></a></div></div>
              </article>)}
            </div>
          )}
        </section>

        <section className="contact-strip">
          <div><span className="eyebrow">FOUND SOMETHING YOU LIKE?</span><h2>Let's talk about it.</h2><p>Send us a message to ask about an item.</p></div>
          <a className="message-button" href={inquiryLink} target="_blank" rel="noreferrer"><MessageCircle size={18} /> Message our page</a>
        </section>
      </main>

      <footer><strong>INDAI'S R.T.W.</strong><span>Online catalog · New finds, added often</span></footer>

      {showLogin && <div className="modal-backdrop" onMouseDown={(e) => e.target === e.currentTarget && setShowLogin(false)}><form className="login-modal" onSubmit={handleLogin}>
        <button type="button" className="modal-close" onClick={() => setShowLogin(false)}><X /></button>
        <span className="eyebrow">PRIVATE STORE ACCESS</span><h2>Admin login</h2><p>Sign in to manage the catalog.</p>
        <label>Email address<input type="email" required value={loginEmail} onChange={(e) => setLoginEmail(e.target.value)} /></label>
        <label>Password<input type="password" required value={loginPassword} onChange={(e) => setLoginPassword(e.target.value)} /></label>
        {loginError && <p className="error-text">{loginError}</p>}
        <button className="primary-button" type="submit">Sign in</button>
      </form></div>}

      {user && showAdmin && <section className="admin-panel">
        <div className="admin-heading"><div><span className="eyebrow">STORE MANAGEMENT</span><h2>Catalog admin</h2></div><button className="ghost-button" onClick={() => signOut(auth)}><LogOut size={16} /> Sign out</button></div>
        <form className="product-form" onSubmit={saveProduct}>
          <h3>{editing ? 'Edit listing' : 'Add a clothing item'}</h3>
          <label>Item name<input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="e.g. Blue graphic tee" /></label>
          <label>Category<select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}>{CATEGORIES.filter((c) => c !== 'All items').map((c) => <option key={c}>{c}</option>)}</select></label>
          <label>Availability<select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })}><option value="available">Available</option><option value="sold">Sold</option></select></label>
          <label className="upload-label"><span><ImagePlus size={18} /> Product photo (JPG, PNG, WEBP)</span><input type="file" accept="image/jpeg,image/png,image/webp" onChange={(e) => setPhotoFile(e.target.files?.[0] || null)} /></label>
          {form.photoUrl && !photoFile && <img className="edit-preview" src={form.photoUrl} alt="Current product" />}
          {photoFile && <p className="file-picked">Selected: {photoFile.name}</p>}
          <div className="form-actions"><button className="primary-button" disabled={busy}>{busy ? 'Saving...' : editing ? 'Save changes' : 'Add item'}</button>{editing && <button type="button" className="ghost-button" onClick={resetForm}>Cancel</button>}</div>
        </form>
        <div className="admin-list"><h3>Current listings</h3>{products.map((p) => <div className="admin-row" key={p.id}><div className="admin-thumb">{p.photoUrl && <img src={p.photoUrl} alt="" />}</div><div className="admin-row-copy"><strong>{p.name}</strong><small>{p.category} · {p.status}</small></div><button title="Edit item" onClick={() => startEdit(p)}><Pencil size={16} /></button><button title="Mark sold" onClick={() => markSold(p)}><EyeOff size={16} /></button><button title="Delete item" onClick={() => removeProduct(p.id)}><Trash2 size={16} /></button></div>)}</div>
      </section>}
    </div>
  );
}

createRoot(document.getElementById('root')).render(<React.StrictMode><App /></React.StrictMode>);