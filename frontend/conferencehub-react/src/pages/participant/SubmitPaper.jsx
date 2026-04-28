import { useEffect, useState, useRef } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { Papers, Conferences } from '../../api';
import { useToast } from '../../context/ToastContext';
import { Alert, FormGroup } from '../../components/UI';

export default function SubmitPaper() {
  const location              = useLocation();
  const [confs, setConfs]     = useState([]);
  const [form, setForm]       = useState({ title: '', conferenceId: location.state?.confId || '', abstractText: '', keywords: '' });
  const [file, setFile]       = useState(null);
  const [dragging, setDragging] = useState(false);
  const [error, setError]     = useState('');
  const [loading, setLoading] = useState(false);
  const fileRef               = useRef();
  const navigate              = useNavigate();
  const toast                 = useToast();

  useEffect(() => {
    Conferences.getActive().then(r => setConfs(r.data)).catch(() => {});
  }, []);

  const handle = e => setForm(f => ({ ...f, [e.target.name]: e.target.value }));

  const onFile = (f) => {
    if (!f) return;
    const allowed = ['application/pdf','image/jpeg','image/jpg'];
    if (!allowed.includes(f.type)) { setError('Only PDF or JPEG files are allowed.'); return; }
    if (f.size > 10 * 1024 * 1024) { setError('File size must be under 10 MB.'); return; }
    setFile(f); setError('');
  };

  const submit = async e => {
    e.preventDefault();
    if (!file) { setError('Please select a file.'); return; }
    setLoading(true); setError('');
    const fd = new FormData();
    fd.append('file', file);
    Object.entries(form).forEach(([k, v]) => fd.append(k, v));
    try {
      await Papers.submit(fd);
      toast('Paper submitted successfully! 📄');
      navigate('/my-papers');
    } catch (err) { setError(err.response?.data?.message || err.message); }
    finally { setLoading(false); }
  };

  return (
    <div className="container page" style={{ maxWidth: 760 }}>
      <div className="page-header">
        <button onClick={() => navigate('/my-papers')} style={{ background: 'none', border: 'none', color: 'var(--text-light)', fontSize: '.85rem', cursor: 'pointer' }}>← Back to My Papers</button>
        <h1 style={{ marginTop: 8 }}>Submit Research Paper</h1>
        <p>Upload your paper (PDF or JPEG, max 10 MB) for peer review</p>
      </div>

      <div className="card">
        <div className="card-body">
          {error && <Alert type="danger">{error}</Alert>}
          <form onSubmit={submit}>
            <FormGroup label="Paper Title *">
              <input className="form-control" name="title" value={form.title} onChange={handle} required placeholder="Full title of your research paper" />
            </FormGroup>

            <FormGroup label="Conference *">
              <select className="form-control" name="conferenceId" value={form.conferenceId} onChange={handle} required>
                <option value="">— Select Conference —</option>
                {confs.map(c => <option key={c.id} value={c.id}>{c.title}</option>)}
              </select>
            </FormGroup>

            <FormGroup label="Abstract *" hint="Recommended: 150–300 words">
              <textarea className="form-control" name="abstractText" value={form.abstractText} onChange={handle} rows={6} required placeholder="Provide a concise summary of your research…" />
            </FormGroup>

            <FormGroup label="Keywords *" hint="Separate with commas">
              <input className="form-control" name="keywords" value={form.keywords} onChange={handle} required placeholder="AI, Machine Learning, NLP" />
            </FormGroup>

            <FormGroup label="Upload Paper * (PDF or JPEG · Max 10 MB)">
              <div
                className={`file-drop ${dragging ? 'dragover' : ''}`}
                onClick={() => fileRef.current.click()}
                onDragOver={e => { e.preventDefault(); setDragging(true); }}
                onDragLeave={() => setDragging(false)}
                onDrop={e => { e.preventDefault(); setDragging(false); onFile(e.dataTransfer.files[0]); }}
              >
                <div className="icon">📎</div>
                <p><strong>Click to browse</strong> or drag & drop</p>
                <p className="text-sm text-muted mt-1">PDF (.pdf) or JPEG (.jpg, .jpeg) only</p>
                <input ref={fileRef} type="file" accept=".pdf,.jpg,.jpeg" style={{ display: 'none' }} onChange={e => onFile(e.target.files[0])} />
              </div>
              {file && <div className="text-sm mt-2"><span className="chip">📎 {file.name} ({(file.size/1024/1024).toFixed(2)} MB)</span></div>}
            </FormGroup>

            <div className="flex-between mt-3">
              <button type="button" className="btn btn-ghost" onClick={() => navigate('/my-papers')}>Cancel</button>
              <button type="submit" className="btn btn-primary btn-lg" disabled={loading}>
                {loading ? '⏳ Uploading…' : '📄 Submit Paper'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
