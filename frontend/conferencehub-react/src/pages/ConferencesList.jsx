import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Conferences } from '../api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import ConferenceCard from '../components/ConferenceCard';
import { Spinner, EmptyState, Modal, Alert, FormGroup } from '../components/UI';

const FILTERS = ['all','UPCOMING','ACTIVE','COMPLETED','CANCELLED'];

export default function ConferencesList() {
  const [confs, setConfs]         = useState([]);
  const [loading, setLoading]     = useState(true);
  const [filter, setFilter]       = useState('all');
  const [search, setSearch]       = useState('');
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing]     = useState(null);
  const [form, setForm]           = useState({});
  const [saving, setSaving]       = useState(false);
  const [modalErr, setModalErr]   = useState('');
  const { admin }                 = useAuth();
  const toast                     = useToast();
  const navigate                  = useNavigate();

  const load = async () => {
    try { const { data } = await Conferences.getAll(); setConfs(data); }
    catch (_) {} finally { setLoading(false); }
  };

  useEffect(() => { load(); }, []);

  const filtered = confs.filter(c => {
    const matchFilter = filter === 'all' || c.status === filter;
    const q = search.toLowerCase();
    const matchSearch = !q || c.title.toLowerCase().includes(q) || (c.topic||'').toLowerCase().includes(q) || (c.venue||'').toLowerCase().includes(q);
    return matchFilter && matchSearch;
  });

  const openCreate = () => { setEditing(null); setForm({ status: 'UPCOMING' }); setModalErr(''); setShowModal(true); };
  const openEdit   = (c)  => { setEditing(c);  setForm({ ...c });               setModalErr(''); setShowModal(true); };

  const handleDelete = async (id) => {
    if (!confirm('Delete this conference permanently?')) return;
    try { await Conferences.delete(id); toast('Conference deleted.'); load(); }
    catch (e) { toast(e.response?.data?.message || e.message, 'error'); }
  };

  const handleSave = async () => {
    setSaving(true); setModalErr('');
    const payload = { ...form };
    if (!payload.maxParticipants) delete payload.maxParticipants;
    try {
      editing ? await Conferences.update(editing.id, payload) : await Conferences.create(payload);
      toast(editing ? 'Conference updated!' : 'Conference created!');
      setShowModal(false); load();
    } catch (e) { setModalErr(e.response?.data?.message || e.message); }
    finally { setSaving(false); }
  };

  const fld = (name) => ({ name, className: 'form-control', value: form[name] || '', onChange: e => setForm(f => ({ ...f, [name]: e.target.value })) });

  return (
    <div className="container page">
      <div className="page-header">
        <div className="flex-between" style={{ flexWrap: 'wrap', gap: 12 }}>
          <div><h1>Conferences</h1><p>Browse and register for academic conferences worldwide</p></div>
          {admin && <button className="btn btn-primary" onClick={openCreate}>+ New Conference</button>}
        </div>
      </div>

      {/* Search + Tabs */}
      <div style={{ display: 'flex', gap: 12, marginBottom: 20, flexWrap: 'wrap', alignItems: 'center' }}>
        <input className="form-control" placeholder="🔍  Search by title, topic, venue…" style={{ maxWidth: 340 }}
          value={search} onChange={e => setSearch(e.target.value)} />
        <div className="tabs" style={{ border: 'none', margin: 0 }}>
          {FILTERS.map(f => (
            <button key={f} className={`tab-btn ${filter === f ? 'active' : ''}`} onClick={() => setFilter(f)}>
              {f === 'all' ? 'All' : f.charAt(0) + f.slice(1).toLowerCase()}
            </button>
          ))}
        </div>
      </div>

      {loading ? <Spinner /> : filtered.length
        ? <>
            <p className="text-sm text-muted mb-3">{filtered.length} conference{filtered.length !== 1 ? 's' : ''} found</p>
            <div className="grid-2">{filtered.map(c => <ConferenceCard key={c.id} conf={c} onEdit={openEdit} onDelete={handleDelete} onRefresh={load} />)}</div>
          </>
        : <EmptyState icon="🔍" message="No conferences match your search." />}

      {/* Create/Edit Modal */}
      {showModal && (
        <Modal title={editing ? 'Edit Conference' : 'New Conference'} onClose={() => setShowModal(false)}
          footer={<>
            <button className="btn btn-ghost" onClick={() => setShowModal(false)}>Cancel</button>
            <button className="btn btn-primary" onClick={handleSave} disabled={saving}>{saving ? 'Saving…' : (editing ? 'Save Changes' : 'Create')}</button>
          </>}>
          {modalErr && <Alert type="danger">{modalErr}</Alert>}
          <FormGroup label="Title *"><input {...fld('title')} required /></FormGroup>
          <FormGroup label="Description"><textarea {...fld('description')} className="form-control" /></FormGroup>
          <div className="form-row">
            <FormGroup label="Venue *"><input {...fld('venue')} required /></FormGroup>
            <FormGroup label="Topic"><input {...fld('topic')} /></FormGroup>
          </div>
          <div className="form-row">
            <FormGroup label="Start Date *"><input type="date" {...fld('startDate')} required /></FormGroup>
            <FormGroup label="End Date *"><input type="date" {...fld('endDate')} required /></FormGroup>
          </div>
          <div className="form-row">
            <FormGroup label="Submission Deadline"><input type="date" {...fld('submissionDeadline')} /></FormGroup>
            <FormGroup label="Max Participants"><input type="number" {...fld('maxParticipants')} /></FormGroup>
          </div>
          <div className="form-row">
            <FormGroup label="Website URL"><input type="url" {...fld('websiteUrl')} /></FormGroup>
            <FormGroup label="Status">
              <select {...fld('status')} className="form-control">
                {['UPCOMING','ACTIVE','COMPLETED','CANCELLED'].map(s => <option key={s}>{s}</option>)}
              </select>
            </FormGroup>
          </div>
        </Modal>
      )}
    </div>
  );
}
