import { useEffect, useState } from "react";
import { supabase } from "../lib/supabaseClient";

function EditIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M17 3a2.85 2.85 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z" />
    </svg>
  );
}
function TrashIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M3 6h18" /><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" />
      <path d="M10 11v6" /><path d="M14 11v6" /><path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2" />
    </svg>
  );
}
function LogoutIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" /><path d="M16 17l5-5-5-5" /><path d="M21 12H9" />
    </svg>
  );
}
function EmptyIllustration() {
  return (
    <svg width="72" height="72" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <rect x="4" y="3" width="16" height="18" rx="2" transform="rotate(-4 12 12)" />
      <path d="M8 8h8M8 12h6M8 16h4" />
    </svg>
  );
}

export default function NotesBoard({ session }) {
  const [notes, setNotes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [error, setError] = useState(null);
  const [editingId, setEditingId] = useState(null);

  useEffect(() => {
    fetchNotes();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function fetchNotes() {
    setLoading(true);
    const { data, error: fetchError } = await supabase
      .from("notes")
      .select("*")
      .order("updated_at", { ascending: false });

    if (fetchError) setError(fetchError.message);
    else setNotes(data || []);
    setLoading(false);
  }

  async function handleAddOrUpdate(e) {
    e.preventDefault();
    if (!title.trim()) return;
    setError(null);

    if (editingId) {
      const { error: updateError } = await supabase
        .from("notes")
        .update({ title, content })
        .eq("id", editingId);
      if (updateError) setError(updateError.message);
    } else {
      const { error: insertError } = await supabase
        .from("notes")
        .insert({ title, content, user_id: session.user.id });
      if (insertError) setError(insertError.message);
    }

    setTitle("");
    setContent("");
    setEditingId(null);
    fetchNotes();
  }

  function startEdit(note) {
    setEditingId(note.id);
    setTitle(note.title);
    setContent(note.content || "");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function cancelEdit() {
    setEditingId(null);
    setTitle("");
    setContent("");
  }

  async function handleDelete(id) {
    if (!confirm("Hapus catatan ini?")) return;
    const { error: deleteError } = await supabase.from("notes").delete().eq("id", id);
    if (deleteError) setError(deleteError.message);
    fetchNotes();
  }

  async function handleLogout() {
    await supabase.auth.signOut();
  }

  return (
    <div className="board">
      <header className="board-header">
        <div>
          <h1 className="brand-title">Catatan<span>.</span></h1>
          <p className="brand-sub-small">{session.user.email}</p>
        </div>
        <button className="ghost-btn" onClick={handleLogout} type="button">
          <LogoutIcon /> Keluar
        </button>
      </header>

      <form className="note-form" onSubmit={handleAddOrUpdate}>
        <input
          type="text"
          placeholder="Judul catatan..."
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          required
        />
        <textarea
          placeholder="Tulis isi catatan di sini..."
          value={content}
          onChange={(e) => setContent(e.target.value)}
          rows={3}
        />
        <div className="form-actions">
          <button type="submit" className="primary-btn">
            {editingId ? "💾 Simpan perubahan" : "+ Tambah catatan"}
          </button>
          {editingId && (
            <button type="button" className="ghost-btn" onClick={cancelEdit}>
              Batal
            </button>
          )}
        </div>
      </form>

      {error && <div className="alert error" style={{ marginBottom: 16 }}>⚠️ {error}</div>}

      {loading ? (
        <p className="muted" style={{ color: "rgba(255,255,255,0.8)" }}>Memuat catatan...</p>
      ) : notes.length === 0 ? (
        <div className="empty-state">
          <EmptyIllustration />
          <div className="empty-title">Belum ada catatan</div>
          Tulis yang pertama di kolom atas ✍️
        </div>
      ) : (
        <div className="notes-grid">
          {notes.map((note, i) => (
            <div className="note-card" key={note.id} style={{ animationDelay: `${i * 0.04}s` }}>
              <div className="note-title">{note.title}</div>
              <div className="note-content">{note.content}</div>
              <div className="note-footer">
                <span className="note-date">
                  {new Date(note.updated_at).toLocaleDateString("id-ID", { day: "numeric", month: "short" })}
                </span>
                <div className="note-actions">
                  <button onClick={() => startEdit(note)} type="button" title="Ubah">
                    <EditIcon />
                  </button>
                  <button onClick={() => handleDelete(note.id)} type="button" className="danger" title="Hapus">
                    <TrashIcon />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
