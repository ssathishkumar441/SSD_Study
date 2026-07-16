import { useState, useEffect, useRef } from 'react';

const API      = 'http://localhost:5000/api/uploads';
const FILE_URL = 'http://localhost:5000/uploads';

// safe fetch → always returns { ok, data, error }
async function safeFetch(url, options = {}) {
  try {
    const res  = await fetch(url, options);
    const text = await res.text();
    let data;
    try { data = JSON.parse(text); }
    catch { data = { message: text || `HTTP ${res.status}` }; }
    return { ok: res.ok, status: res.status, data };
  } catch (err) {
    return { ok: false, status: 0, data: { message: err.message } };
  }
}

// Live HH:MM:SS countdown
function useCountdown(expiresAt) {
  const [remaining, setRemaining] = useState('');
  useEffect(() => {
    const tick = () => {
      const diff = new Date(expiresAt) - Date.now();
      if (diff <= 0) { setRemaining('Expired'); return; }
      const h = Math.floor(diff / 3600000);
      const m = Math.floor((diff % 3600000) / 60000);
      const s = Math.floor((diff % 60000) / 1000);
      setRemaining(
        `${String(h).padStart(2,'0')}:${String(m).padStart(2,'0')}:${String(s).padStart(2,'0')}`
      );
    };
    tick();
    const t = setInterval(tick, 1000);
    return () => clearInterval(t);
  }, [expiresAt]);
  return remaining;
}

// Single upload card with delete button
function UploadCard({ item, onDelete }) {
  const countdown = useCountdown(item.expiresAt);
  const expired   = countdown === 'Expired';
  const fileUrl   = `${FILE_URL}/${item.filename}`;
  const isLow     = countdown.startsWith('00:');

  useEffect(() => {
    if (expired) onDelete(item._id);
  }, [expired]);

  return (
    <div className="relative flex-shrink-0 w-52 bg-white rounded-xl border border-gray-200 shadow-md overflow-hidden">

      {/* Preview */}
      {item.type === 'image' ? (
        <a href={fileUrl} target="_blank" rel="noreferrer">
          <img src={fileUrl} alt={item.name}
            className="w-full h-32 object-cover hover:opacity-90 transition-opacity" />
        </a>
      ) : (
        <a href={fileUrl} target="_blank" rel="noreferrer"
          className="flex flex-col items-center justify-center h-32 bg-red-50 hover:bg-red-100 transition-colors gap-1 no-underline">
          <span className="text-5xl">📄</span>
          <span className="text-xs text-red-600 font-semibold px-2 text-center line-clamp-2">{item.name}</span>
        </a>
      )}

      {/* Info */}
      <div className="px-3 py-2 flex flex-col gap-1.5">
        <p className="text-xs font-semibold text-gray-800 truncate">{item.name}</p>

        {/* Countdown */}
        <span className={`text-[11px] font-bold px-2 py-0.5 rounded-full w-fit ${
          isLow ? 'bg-red-100 text-red-600' : 'bg-amber-100 text-amber-700'
        }`}>
          ⏱ {countdown}
        </span>

        {/* Delete button */}
        <button
          onClick={() => onDelete(item._id)}
          className="w-full mt-1 py-1.5 rounded-lg bg-red-50 hover:bg-red-100 text-red-600 border border-red-200 text-xs font-bold cursor-pointer transition-colors flex items-center justify-center gap-1"
        >
          🗑 Delete
        </button>
      </div>
    </div>
  );
}

export default function UploadMedia() {
  const [uploads,   setUploads]   = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [errMsg,    setErrMsg]    = useState('');
  const [uploading, setUploading] = useState(false);
  const [preview,   setPreview]   = useState(null);
  const [file,      setFile]      = useState(null);
  const fileRef = useRef();

  const fetchUploads = async () => {
    const { ok, data } = await safeFetch(API);
    if (ok && Array.isArray(data)) setUploads(data);
  };

  useEffect(() => {
    fetchUploads();
    const t = setInterval(fetchUploads, 60000);
    return () => clearInterval(t);
  }, []);

  const handleDelete = async (id) => {
    await safeFetch(`${API}/${id}`, { method: 'DELETE' });
    setUploads((prev) => prev.filter((u) => u._id !== id));
  };

  const handleFileChange = (e) => {
    const f = e.target.files[0];
    if (!f) return;
    const isImage = f.type.startsWith('image/');
    const isPDF   = f.type === 'application/pdf';
    if (!isImage && !isPDF) {
      setErrMsg('Only image files (JPG, PNG, GIF, WEBP) or PDF are allowed.');
      return;
    }
    setErrMsg('');
    setFile(f);
    setPreview(isImage
      ? { name: f.name, url: URL.createObjectURL(f), type: 'image' }
      : { name: f.name, url: null, type: 'pdf' }
    );
  };

  const handleUpload = async () => {
    if (!file) { setErrMsg('Please select a file first.'); return; }
    setUploading(true); setErrMsg('');
    const fd = new FormData();
    fd.append('file', file);
    const { ok, data } = await safeFetch(API, { method: 'POST', body: fd });
    setUploading(false);
    if (!ok) {
      setErrMsg(data?.message || 'Upload failed. Please try again.');
      return;
    }
    setUploads((prev) => [data, ...prev]);
    closeModal();
    window.alert('✅ File uploaded! It will be automatically deleted after 24 hours.');
  };

  const closeModal = () => {
    setShowModal(false); setErrMsg(''); setFile(null); setPreview(null);
    if (fileRef.current) fileRef.current.value = '';
  };

  return (
    <>
      {/* ── Shared Files Banner ── */}
      {uploads.length > 0 && (
        <div className="w-full bg-white border-b border-gray-200 shadow-sm px-5 py-4 mb-3">
          <div className="flex items-center gap-2 mb-3">
            <span className="text-sm font-bold text-gray-600 uppercase tracking-wide">📎 Shared Files</span>
            <span className="text-[11px] bg-amber-100 text-amber-700 font-bold px-2.5 py-0.5 rounded-full">
              Auto-deleted after 24h
            </span>
          </div>
          <div className="flex gap-4 overflow-x-auto pb-2">
            {uploads.map((u) => (
              <UploadCard key={u._id} item={u} onDelete={handleDelete} />
            ))}
          </div>
        </div>
      )}

      {/* ── Floating Button top-right ── */}
      <button
        onClick={() => setShowModal(true)}
        className="fixed top-4 right-4 z-50 flex items-center gap-2 px-5 py-2.5 rounded-full bg-violet-600 hover:bg-violet-700 text-white font-bold text-sm shadow-lg shadow-violet-600/40 transition-colors cursor-pointer"
      >
        📎 Upload Image / PDF
      </button>

      {/* ── Modal ── */}
      {showModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4"
          onClick={closeModal}>
          <div className="bg-white rounded-2xl p-7 w-full max-w-sm shadow-2xl"
            onClick={(e) => e.stopPropagation()}>

            {/* Header */}
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-bold text-gray-900">📎 Upload File</h3>
              <button onClick={closeModal}
                className="text-gray-400 hover:text-gray-700 bg-transparent border-none text-xl cursor-pointer leading-none">✕</button>
            </div>

            {/* 24h warning */}
            <div className="bg-amber-50 border border-amber-200 rounded-lg px-4 py-3 mb-4 text-sm text-amber-800 leading-relaxed">
              ⚠️ This file will be <strong>visible to everyone</strong> and will be{' '}
              <strong>automatically deleted after 24 hours</strong>.
            </div>

            {/* Drop zone / preview */}
            <label className="flex flex-col items-center justify-center gap-2 border-2 border-dashed border-gray-300 hover:border-violet-400 rounded-xl p-6 cursor-pointer transition-colors bg-gray-50 hover:bg-violet-50 min-h-[140px]">
              {preview ? (
                preview.type === 'image' ? (
                  <img src={preview.url} alt="preview"
                    className="w-full h-32 object-contain rounded-lg" />
                ) : (
                  <div className="flex flex-col items-center gap-2">
                    <span className="text-5xl">📄</span>
                    <span className="text-sm font-semibold text-gray-700 text-center break-all">{preview.name}</span>
                  </div>
                )
              ) : (
                <>
                  <span className="text-4xl">📁</span>
                  <span className="text-sm font-semibold text-gray-600">Click to browse file</span>
                  <span className="text-xs text-gray-400">JPG · PNG · GIF · WEBP · PDF &nbsp;|&nbsp; Max 20MB</span>
                </>
              )}
              <input
                ref={fileRef}
                type="file"
                accept="image/jpeg,image/png,image/gif,image/webp,application/pdf"
                className="hidden"
                onChange={handleFileChange}
              />
            </label>

            {preview && (
              <p className="text-xs text-gray-400 mt-1.5 text-center truncate">{preview.name}</p>
            )}

            {/* Error */}
            {errMsg && (
              <div className="mt-3 bg-red-50 border border-red-200 rounded-lg px-3 py-2 text-sm text-red-600 font-medium text-center">
                ❌ {errMsg}
              </div>
            )}

            {/* Actions */}
            <div className="flex gap-3 mt-5">
              <button onClick={closeModal}
                className="flex-1 py-2.5 rounded-lg border border-gray-200 text-gray-600 font-semibold text-sm cursor-pointer hover:bg-gray-50 transition-colors">
                Cancel
              </button>
              <button onClick={handleUpload} disabled={!file || uploading}
                className="flex-1 py-2.5 rounded-lg bg-violet-600 hover:bg-violet-700 disabled:opacity-40 disabled:cursor-not-allowed text-white font-bold text-sm cursor-pointer transition-colors">
                {uploading ? '⏳ Uploading…' : '📤 Upload'}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
