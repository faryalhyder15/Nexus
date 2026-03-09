import React, { useState, useRef, useEffect } from 'react';
import {
  Upload, FileText, Eye, PenTool, CheckCircle,
  Clock, AlertCircle, Download, Trash2, X,
  FilePlus, Shield, ChevronRight
} from 'lucide-react';

// ── Types ──────────────────────────────────────────────────────────────────────
type DocStatus = 'draft' | 'in-review' | 'signed';

interface Document {
  id: string;
  name: string;
  type: string;
  size: string;
  status: DocStatus;
  uploadedAt: string;
  parties: string[];
  signed?: boolean;
  signatureData?: string;
}

// ── Mock data ──────────────────────────────────────────────────────────────────
const INITIAL_DOCS: Document[] = [
  { id: '1', name: 'Term Sheet - Series A.pdf',       type: 'pdf', size: '245 KB', status: 'in-review', uploadedAt: '2025-07-10', parties: ['Ahmed Raza', 'You'], signed: false },
  { id: '2', name: 'NDA Agreement.pdf',               type: 'pdf', size: '128 KB', status: 'signed',    uploadedAt: '2025-07-08', parties: ['Sara Khan',  'You'], signed: true,  signatureData: 'mock' },
  { id: '3', name: 'Investment Contract Draft.docx',  type: 'doc', size: '89 KB',  status: 'draft',     uploadedAt: '2025-07-12', parties: ['You'],               signed: false },
  { id: '4', name: 'Shareholders Agreement.pdf',      type: 'pdf', size: '412 KB', status: 'in-review', uploadedAt: '2025-07-11', parties: ['Bilal Tariq','You'], signed: false },
];

// ── Status config ──────────────────────────────────────────────────────────────
const STATUS_CONFIG: Record<DocStatus, { label: string; color: string; bg: string; icon: React.ReactNode }> = {
  draft:     { label: 'Draft',     color: 'text-gray-600',  bg: 'bg-gray-100',   icon: <FileText  size={12} /> },
  'in-review':{ label: 'In Review', color: 'text-amber-700', bg: 'bg-amber-100',  icon: <Clock     size={12} /> },
  signed:    { label: 'Signed',    color: 'text-green-700', bg: 'bg-green-100',  icon: <CheckCircle size={12} /> },
};

// ── Signature Pad ──────────────────────────────────────────────────────────────
function SignaturePad({ onSave, onCancel }: { onSave: (data: string) => void; onCancel: () => void }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [drawing, setDrawing] = useState(false);
  const [isEmpty, setIsEmpty] = useState(true);
  const lastPos = useRef({ x: 0, y: 0 });

  const getPos = (e: React.MouseEvent | React.TouchEvent, canvas: HTMLCanvasElement) => {
    const rect = canvas.getBoundingClientRect();
    if ('touches' in e) {
      return { x: e.touches[0].clientX - rect.left, y: e.touches[0].clientY - rect.top };
    }
    return { x: (e as React.MouseEvent).clientX - rect.left, y: (e as React.MouseEvent).clientY - rect.top };
  };

  const startDraw = (e: React.MouseEvent | React.TouchEvent) => {
    const canvas = canvasRef.current; if (!canvas) return;
    setDrawing(true); setIsEmpty(false);
    lastPos.current = getPos(e, canvas);
  };

  const draw = (e: React.MouseEvent | React.TouchEvent) => {
    if (!drawing) return;
    const canvas = canvasRef.current; if (!canvas) return;
    const ctx = canvas.getContext('2d')!;
    const pos = getPos(e, canvas);
    ctx.beginPath();
    ctx.moveTo(lastPos.current.x, lastPos.current.y);
    ctx.lineTo(pos.x, pos.y);
    ctx.strokeStyle = '#1e40af';
    ctx.lineWidth = 2;
    ctx.lineCap = 'round';
    ctx.stroke();
    lastPos.current = pos;
  };

  const clear = () => {
    const canvas = canvasRef.current; if (!canvas) return;
    canvas.getContext('2d')!.clearRect(0, 0, canvas.width, canvas.height);
    setIsEmpty(true);
  };

  const save = () => {
    const canvas = canvasRef.current; if (!canvas || isEmpty) return;
    onSave(canvas.toDataURL());
  };

  return (
    <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4" onClick={onCancel}>
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg p-6" onClick={e => e.stopPropagation()}>
        <div className="flex justify-between items-center mb-4">
          <div>
            <h3 className="text-lg font-bold text-gray-900">E-Signature</h3>
            <p className="text-sm text-gray-500">Draw your signature in the box below</p>
          </div>
          <button onClick={onCancel} className="p-2 hover:bg-gray-100 rounded-lg text-gray-400">
            <X size={18} />
          </button>
        </div>

        {/* Canvas */}
        <div className="border-2 border-dashed border-indigo-300 rounded-xl bg-indigo-50/30 mb-4 relative">
          <canvas ref={canvasRef} width={460} height={160}
            className="w-full cursor-crosshair rounded-xl touch-none"
            onMouseDown={startDraw} onMouseMove={draw}
            onMouseUp={() => setDrawing(false)} onMouseLeave={() => setDrawing(false)}
            onTouchStart={startDraw} onTouchMove={draw} onTouchEnd={() => setDrawing(false)}
          />
          {isEmpty && (
            <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
              <p className="text-gray-300 text-sm">Sign here...</p>
            </div>
          )}
        </div>

        {/* Legal notice */}
        <div className="flex items-start gap-2 p-3 bg-blue-50 rounded-xl mb-4 text-xs text-blue-700">
          <Shield size={14} className="flex-shrink-0 mt-0.5" />
          <p>By signing, you agree this electronic signature is legally binding and equivalent to a handwritten signature.</p>
        </div>

        <div className="flex gap-2">
          <button onClick={clear} className="flex-1 py-2.5 border border-gray-300 text-gray-700 rounded-xl text-sm font-medium hover:bg-gray-50 transition-colors">
            Clear
          </button>
          <button onClick={save} disabled={isEmpty}
            className="flex-1 py-2.5 bg-indigo-600 text-white rounded-xl text-sm font-semibold hover:bg-indigo-700 disabled:opacity-40 disabled:cursor-not-allowed transition-colors flex items-center justify-center gap-2">
            <PenTool size={14} /> Apply Signature
          </button>
        </div>
      </div>
    </div>
  );
}

// ── Document Preview Modal ─────────────────────────────────────────────────────
function DocPreviewModal({ doc, onClose, onSign, onStatusChange }: {
  doc: Document;
  onClose: () => void;
  onSign: () => void;
  onStatusChange: (status: DocStatus) => void;
}) {
  const cfg = STATUS_CONFIG[doc.status];
  return (
    <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4" onClick={onClose}>
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl max-h-[90vh] flex flex-col" onClick={e => e.stopPropagation()}>
        {/* Header */}
        <div className="flex items-center justify-between p-5 border-b border-gray-100">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-red-100 rounded-xl flex items-center justify-center">
              <FileText size={20} className="text-red-600" />
            </div>
            <div>
              <h3 className="font-semibold text-gray-900 text-sm">{doc.name}</h3>
              <p className="text-xs text-gray-500">{doc.size} · Uploaded {doc.uploadedAt}</p>
            </div>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-gray-100 rounded-lg text-gray-400"><X size={18} /></button>
        </div>

        {/* Mock PDF preview */}
        <div className="flex-1 overflow-y-auto p-6 bg-gray-50">
          <div className="bg-white rounded-xl border border-gray-200 p-8 shadow-sm max-w-lg mx-auto">
            <div className="text-center mb-8">
              <h2 className="text-xl font-bold text-gray-900">{doc.name.replace(/\.(pdf|docx)$/, '')}</h2>
              <p className="text-gray-500 text-sm mt-1">Business Nexus Platform</p>
            </div>
            {['Introduction', 'Terms & Conditions', 'Investment Details', 'Signatures'].map((section, i) => (
              <div key={i} className="mb-6">
                <h4 className="font-semibold text-gray-800 mb-2 text-sm">{i + 1}. {section}</h4>
                <div className="space-y-1.5">
                  {[...Array(3)].map((_, j) => (
                    <div key={j} className={`h-2.5 bg-gray-200 rounded-full ${j === 2 ? 'w-3/4' : 'w-full'}`} />
                  ))}
                </div>
              </div>
            ))}
            {/* Signature area */}
            <div className="mt-8 pt-6 border-t border-gray-200">
              <div className="grid grid-cols-2 gap-6">
                {doc.parties.map((party, i) => (
                  <div key={i}>
                    <p className="text-xs text-gray-500 mb-2">{party}</p>
                    <div className="h-12 border-b-2 border-gray-300 flex items-end pb-1">
                      {doc.signed && doc.signatureData && party === 'You' ? (
                        <img src={doc.signatureData} alt="signature" className="h-10 object-contain" />
                      ) : (
                        <span className="text-gray-300 text-xs">Signature</span>
                      )}
                    </div>
                    <p className="text-xs text-gray-400 mt-1">{doc.uploadedAt}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Footer actions */}
        <div className="p-5 border-t border-gray-100 flex items-center justify-between gap-3">
          <div className="flex gap-2">
            {(['draft', 'in-review', 'signed'] as DocStatus[]).map(s => (
              <button key={s} onClick={() => onStatusChange(s)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                  doc.status === s
                    ? `${STATUS_CONFIG[s].bg} ${STATUS_CONFIG[s].color}`
                    : 'bg-gray-100 text-gray-500 hover:bg-gray-200'
                }`}>
                {STATUS_CONFIG[s].label}
              </button>
            ))}
          </div>
          <div className="flex gap-2">
            <button className="flex items-center gap-1.5 px-3 py-2 border border-gray-200 text-gray-600 rounded-xl text-sm hover:bg-gray-50 transition-colors">
              <Download size={14} /> Download
            </button>
            {!doc.signed && (
              <button onClick={onSign}
                className="flex items-center gap-1.5 px-4 py-2 bg-indigo-600 text-white rounded-xl text-sm font-semibold hover:bg-indigo-700 transition-colors">
                <PenTool size={14} /> Sign Document
              </button>
            )}
            {doc.signed && (
              <div className="flex items-center gap-1.5 px-4 py-2 bg-green-100 text-green-700 rounded-xl text-sm font-semibold">
                <CheckCircle size={14} /> Signed
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

// ── Main Component ─────────────────────────────────────────────────────────────
const DocumentChamber: React.FC = () => {
  const [docs, setDocs] = useState<Document[]>(INITIAL_DOCS);
  const [activeFilter, setActiveFilter] = useState<'all' | DocStatus>('all');
  const [previewDoc, setPreviewDoc] = useState<Document | null>(null);
  const [signingDoc, setSigningDoc] = useState<Document | null>(null);
  const [dragOver, setDragOver] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleUpload = (files: FileList | null) => {
    if (!files) return;
    Array.from(files).forEach(file => {
      const newDoc: Document = {
        id: `doc_${Date.now()}_${Math.random()}`,
        name: file.name,
        type: file.name.endsWith('.pdf') ? 'pdf' : 'doc',
        size: `${Math.round(file.size / 1024)} KB`,
        status: 'draft',
        uploadedAt: new Date().toISOString().split('T')[0],
        parties: ['You'],
        signed: false,
      };
      setDocs(prev => [newDoc, ...prev]);
    });
  };

  const handleSign = (signatureData: string) => {
    if (!signingDoc) return;
    setDocs(prev => prev.map(d =>
      d.id === signingDoc.id
        ? { ...d, signed: true, signatureData, status: 'signed' }
        : d
    ));
    setSigningDoc(null);
    setPreviewDoc(prev => prev ? { ...prev, signed: true, signatureData, status: 'signed' } : null);
  };

  const handleStatusChange = (docId: string, status: DocStatus) => {
    setDocs(prev => prev.map(d => d.id === docId ? { ...d, status } : d));
    setPreviewDoc(prev => prev ? { ...prev, status } : null);
  };

  const handleDelete = (docId: string) => {
    setDocs(prev => prev.filter(d => d.id !== docId));
  };

  const filtered = activeFilter === 'all' ? docs : docs.filter(d => d.status === activeFilter);
  const counts = {
    all: docs.length,
    draft: docs.filter(d => d.status === 'draft').length,
    'in-review': docs.filter(d => d.status === 'in-review').length,
    signed: docs.filter(d => d.status === 'signed').length,
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Document Chamber</h1>
          <p className="text-gray-600">Manage deals, contracts and agreements</p>
        </div>
        <button onClick={() => fileInputRef.current?.click()}
          className="flex items-center gap-2 px-4 py-2.5 bg-gradient-to-r from-indigo-600 to-purple-600 text-white font-semibold rounded-xl hover:opacity-90 transition-opacity">
          <FilePlus size={18} /> Upload Document
        </button>
        <input ref={fileInputRef} type="file" accept=".pdf,.doc,.docx" multiple className="hidden"
          onChange={e => handleUpload(e.target.files)} />
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { key: 'all',       label: 'Total Docs',  color: 'text-indigo-700', bg: 'bg-indigo-50 border-indigo-100' },
          { key: 'draft',     label: 'Draft',       color: 'text-gray-600',   bg: 'bg-gray-50 border-gray-200'     },
          { key: 'in-review', label: 'In Review',   color: 'text-amber-700',  bg: 'bg-amber-50 border-amber-100'   },
          { key: 'signed',    label: 'Signed',      color: 'text-green-700',  bg: 'bg-green-50 border-green-100'   },
        ].map(({ key, label, color, bg }) => (
          <button key={key} onClick={() => setActiveFilter(key as any)}
            className={`p-4 rounded-2xl border text-left transition-all ${bg} ${activeFilter === key ? 'ring-2 ring-indigo-400' : ''}`}>
            <p className={`text-2xl font-bold ${color}`}>{counts[key as keyof typeof counts]}</p>
            <p className={`text-sm font-medium ${color}`}>{label}</p>
          </button>
        ))}
      </div>

      {/* Upload drop zone */}
      <div
        onDragOver={e => { e.preventDefault(); setDragOver(true); }}
        onDragLeave={() => setDragOver(false)}
        onDrop={e => { e.preventDefault(); setDragOver(false); handleUpload(e.dataTransfer.files); }}
        onClick={() => fileInputRef.current?.click()}
        className={`border-2 border-dashed rounded-2xl p-8 text-center cursor-pointer transition-colors ${
          dragOver ? 'border-indigo-400 bg-indigo-50' : 'border-gray-300 hover:border-indigo-400 hover:bg-gray-50'
        }`}>
        <Upload size={32} className={`mx-auto mb-3 ${dragOver ? 'text-indigo-500' : 'text-gray-400'}`} />
        <p className="font-semibold text-gray-700">Drop files here or click to upload</p>
        <p className="text-sm text-gray-400 mt-1">Supports PDF, DOC, DOCX</p>
      </div>

      {/* Document list */}
      <div className="bg-white rounded-2xl border border-gray-200 overflow-hidden">
        <div className="px-5 py-4 border-b border-gray-100 flex items-center justify-between">
          <h2 className="font-semibold text-gray-900">
            {activeFilter === 'all' ? 'All Documents' : STATUS_CONFIG[activeFilter as DocStatus]?.label}
            <span className="ml-2 text-sm text-gray-400 font-normal">({filtered.length})</span>
          </h2>
        </div>

        {filtered.length === 0 ? (
          <div className="text-center py-12 text-gray-400">
            <FileText size={40} className="mx-auto mb-3 opacity-40" />
            <p>No documents found</p>
          </div>
        ) : (
          <div className="divide-y divide-gray-100">
            {filtered.map(doc => {
              const cfg = STATUS_CONFIG[doc.status];
              return (
                <div key={doc.id} className="flex items-center gap-4 px-5 py-4 hover:bg-gray-50 transition-colors group">
                  {/* Icon */}
                  <div className={`w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 ${doc.type === 'pdf' ? 'bg-red-100' : 'bg-blue-100'}`}>
                    <FileText size={18} className={doc.type === 'pdf' ? 'text-red-600' : 'text-blue-600'} />
                  </div>

                  {/* Info */}
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-gray-900 text-sm truncate">{doc.name}</p>
                    <p className="text-xs text-gray-400 mt-0.5">
                      {doc.size} · {doc.uploadedAt} · {doc.parties.join(', ')}
                    </p>
                  </div>

                  {/* Status badge */}
                  <span className={`flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold ${cfg.bg} ${cfg.color} flex-shrink-0`}>
                    {cfg.icon} {cfg.label}
                  </span>

                  {/* Actions */}
                  <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button onClick={() => setPreviewDoc(doc)}
                      className="p-2 hover:bg-gray-200 rounded-lg text-gray-500 transition-colors" title="Preview">
                      <Eye size={15} />
                    </button>
                    {!doc.signed && (
                      <button onClick={() => { setPreviewDoc(doc); setSigningDoc(doc); }}
                        className="p-2 hover:bg-indigo-100 rounded-lg text-indigo-500 transition-colors" title="Sign">
                        <PenTool size={15} />
                      </button>
                    )}
                    <button onClick={() => handleDelete(doc.id)}
                      className="p-2 hover:bg-red-100 rounded-lg text-red-400 transition-colors" title="Delete">
                      <Trash2 size={15} />
                    </button>
                  </div>

                  <ChevronRight size={16} className="text-gray-300 flex-shrink-0" />
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Modals */}
      {previewDoc && (
        <DocPreviewModal
          doc={previewDoc}
          onClose={() => { setPreviewDoc(null); setSigningDoc(null); }}
          onSign={() => setSigningDoc(previewDoc)}
          onStatusChange={(status) => handleStatusChange(previewDoc.id, status)}
        />
      )}

      {signingDoc && (
        <SignaturePad
          onSave={handleSign}
          onCancel={() => setSigningDoc(null)}
        />
      )}
    </div>
  );
};

export default DocumentChamber;