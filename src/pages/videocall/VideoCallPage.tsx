import React, { useState, useRef, useEffect } from 'react';
import {
  Video, VideoOff, Mic, MicOff, Phone, PhoneOff,
  Monitor, MonitorOff, MessageSquare, Users,
  Maximize2, MoreVertical, Signal, Wifi
} from 'lucide-react';

// ── Types ─────────────────────────────────────────────────────────────────────
interface Participant {
  id: string;
  name: string;
  role: 'entrepreneur' | 'investor';
  videoOn: boolean;
  audioOn: boolean;
  avatar: string;
}

const MOCK_PARTICIPANTS: Participant[] = [
  { id: '1', name: 'Ahmed Raza', role: 'investor',     videoOn: true,  audioOn: true,  avatar: 'AR' },
  { id: '2', name: 'Sara Khan',  role: 'entrepreneur', videoOn: false, audioOn: true,  avatar: 'SK' },
  { id: '3', name: 'Bilal Tariq',role: 'investor',     videoOn: true,  audioOn: false, avatar: 'BT' },
];

// ── Helpers ────────────────────────────────────────────────────────────────────
function CallTimer({ running }: { running: boolean }) {
  const [seconds, setSeconds] = useState(0);
  useEffect(() => {
    if (!running) { setSeconds(0); return; }
    const id = setInterval(() => setSeconds(s => s + 1), 1000);
    return () => clearInterval(id);
  }, [running]);
  const m = String(Math.floor(seconds / 60)).padStart(2, '0');
  const s = String(seconds % 60).padStart(2, '0');
  return <span className="font-mono text-sm text-green-400">{m}:{s}</span>;
}

function Avatar({ initials, size = 'md', pulse = false }: { initials: string; size?: 'sm' | 'md' | 'lg'; pulse?: boolean }) {
  const sizes = { sm: 'w-10 h-10 text-sm', md: 'w-16 h-16 text-xl', lg: 'w-24 h-24 text-3xl' };
  return (
    <div className={`${sizes[size]} rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center font-bold text-white relative flex-shrink-0 ${pulse ? 'ring-2 ring-green-400 ring-offset-2 ring-offset-gray-900' : ''}`}>
      {initials}
      {pulse && <span className="absolute -bottom-0.5 -right-0.5 w-3 h-3 bg-green-400 rounded-full border-2 border-gray-900" />}
    </div>
  );
}

// ── Main Component ─────────────────────────────────────────────────────────────
const VideoCallPage: React.FC = () => {
  const [callState, setCallState] = useState<'idle' | 'connecting' | 'active'>('idle');
  const [videoOn, setVideoOn]     = useState(true);
  const [audioOn, setAudioOn]     = useState(true);
  const [screenShare, setScreenShare] = useState(false);
  const [showChat, setShowChat]   = useState(false);
  const [showParticipants, setShowParticipants] = useState(false);
  const [activeSpeaker, setActiveSpeaker] = useState<string>('1');
  const [chatMessages, setChatMessages] = useState([
    { id: 1, from: 'Ahmed Raza', text: 'Hello! Ready to discuss the funding round?', time: '10:01' },
    { id: 2, from: 'You',        text: 'Yes, let me share my deck.',                  time: '10:02' },
  ]);
  const [chatInput, setChatInput] = useState('');
  const localVideoRef = useRef<HTMLVideoElement>(null);

  // Start local camera
  const startCamera = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: true });
      if (localVideoRef.current) localVideoRef.current.srcObject = stream;
    } catch {
      // Camera not available in sandbox — that's fine, UI still works
    }
  };

  const handleStartCall = async () => {
    setCallState('connecting');
    await startCamera();
    setTimeout(() => setCallState('active'), 1500);
  };

  const handleEndCall = () => {
    if (localVideoRef.current?.srcObject) {
      (localVideoRef.current.srcObject as MediaStream).getTracks().forEach(t => t.stop());
      localVideoRef.current.srcObject = null;
    }
    setCallState('idle');
    setVideoOn(true); setAudioOn(true); setScreenShare(false);
    setShowChat(false); setShowParticipants(false);
  };

  const sendMessage = () => {
    if (!chatInput.trim()) return;
    setChatMessages(prev => [...prev, {
      id: Date.now(), from: 'You', text: chatInput,
      time: new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })
    }]);
    setChatInput('');
  };

  // ── IDLE: Pre-call lobby ──────────────────────────────────────────────────
  if (callState === 'idle') {
    return (
      <div className="space-y-6 animate-fade-in">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Video Calls</h1>
          <p className="text-gray-600">Connect face-to-face with investors and entrepreneurs</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Preview card */}
          <div className="bg-gray-900 rounded-2xl overflow-hidden aspect-video relative flex items-center justify-center">
            <div className="text-center">
              <Avatar initials="YO" size="lg" />
              <p className="text-white font-semibold mt-3">You</p>
              <p className="text-gray-400 text-sm">Camera preview will appear here</p>
            </div>
            <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex gap-3">
              <button onClick={() => setVideoOn(v => !v)}
                className={`p-3 rounded-full transition-colors ${videoOn ? 'bg-gray-700 text-white' : 'bg-red-600 text-white'}`}>
                {videoOn ? <Video size={18} /> : <VideoOff size={18} />}
              </button>
              <button onClick={() => setAudioOn(a => !a)}
                className={`p-3 rounded-full transition-colors ${audioOn ? 'bg-gray-700 text-white' : 'bg-red-600 text-white'}`}>
                {audioOn ? <Mic size={18} /> : <MicOff size={18} />}
              </button>
            </div>
          </div>

          {/* Scheduled calls */}
          <div className="space-y-4">
            <div className="bg-white rounded-2xl border border-gray-200 p-5">
              <h2 className="text-base font-semibold text-gray-900 mb-4">Scheduled Calls</h2>
              {MOCK_PARTICIPANTS.map(p => (
                <div key={p.id} className="flex items-center gap-3 py-3 border-b border-gray-100 last:border-0">
                  <Avatar initials={p.avatar} size="sm" />
                  <div className="flex-1">
                    <p className="text-sm font-semibold text-gray-900">{p.name}</p>
                    <p className="text-xs text-gray-500 capitalize">{p.role} · Today 3:00 PM</p>
                  </div>
                  <button onClick={handleStartCall}
                    className="flex items-center gap-1.5 px-3 py-1.5 bg-green-600 text-white text-xs font-semibold rounded-lg hover:bg-green-700 transition-colors">
                    <Phone size={12} /> Join
                  </button>
                </div>
              ))}
            </div>

            <button onClick={handleStartCall}
              className="w-full py-4 bg-gradient-to-r from-indigo-600 to-purple-600 text-white font-semibold rounded-2xl hover:opacity-90 transition-opacity flex items-center justify-center gap-2 text-lg">
              <Video size={22} /> Start New Call
            </button>
          </div>
        </div>
      </div>
    );
  }

  // ── CONNECTING ────────────────────────────────────────────────────────────
  if (callState === 'connecting') {
    return (
      <div className="flex items-center justify-center min-h-96">
        <div className="text-center">
          <div className="relative w-24 h-24 mx-auto mb-6">
            <div className="absolute inset-0 rounded-full bg-indigo-100 animate-ping" />
            <div className="relative w-24 h-24 rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center">
              <Phone size={36} className="text-white" />
            </div>
          </div>
          <h2 className="text-xl font-bold text-gray-900 mb-2">Connecting...</h2>
          <p className="text-gray-500">Establishing secure connection</p>
          <div className="flex justify-center gap-1.5 mt-4">
            {[0,1,2].map(i => (
              <div key={i} className="w-2 h-2 rounded-full bg-indigo-500 animate-bounce" style={{ animationDelay: `${i * 0.15}s` }} />
            ))}
          </div>
        </div>
      </div>
    );
  }

  // ── ACTIVE CALL ───────────────────────────────────────────────────────────
  const mainParticipant = MOCK_PARTICIPANTS.find(p => p.id === activeSpeaker) || MOCK_PARTICIPANTS[0];

  return (
    <div className="space-y-4 animate-fade-in">
      {/* Call header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1.5 px-3 py-1.5 bg-green-100 text-green-700 rounded-full text-sm font-semibold">
            <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
            Live · <CallTimer running={true} />
          </div>
          <div className="flex items-center gap-1.5 text-gray-500 text-sm">
            <Wifi size={14} /> <span>HD · Encrypted</span>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button onClick={() => { setShowParticipants(s => !s); setShowChat(false); }}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${showParticipants ? 'bg-indigo-100 text-indigo-700' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}>
            <Users size={14} /> {MOCK_PARTICIPANTS.length + 1}
          </button>
          <button onClick={() => { setShowChat(s => !s); setShowParticipants(false); }}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${showChat ? 'bg-indigo-100 text-indigo-700' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}>
            <MessageSquare size={14} /> Chat
          </button>
        </div>
      </div>

      <div className="grid gap-4" style={{ gridTemplateColumns: showChat || showParticipants ? '1fr 300px' : '1fr' }}>
        {/* Video area */}
        <div className="space-y-3">
          {/* Main speaker */}
          <div className="bg-gray-900 rounded-2xl overflow-hidden relative" style={{ aspectRatio: '16/9' }}>
            {mainParticipant.videoOn ? (
              <div className="w-full h-full bg-gradient-to-br from-gray-800 to-gray-900 flex items-center justify-center">
                <Avatar initials={mainParticipant.avatar} size="lg" pulse />
                <p className="absolute bottom-16 left-1/2 -translate-x-1/2 text-white/60 text-sm">Camera feed simulation</p>
              </div>
            ) : (
              <div className="w-full h-full flex flex-col items-center justify-center gap-3">
                <Avatar initials={mainParticipant.avatar} size="lg" />
                <p className="text-white font-medium">{mainParticipant.name}</p>
                <p className="text-gray-400 text-sm">Camera is off</p>
              </div>
            )}

            {/* Name tag */}
            <div className="absolute bottom-4 left-4 flex items-center gap-2">
              <span className="px-2 py-1 bg-black/60 text-white text-sm rounded-lg backdrop-blur-sm">
                {mainParticipant.name}
              </span>
              {!mainParticipant.audioOn && <MicOff size={14} className="text-red-400" />}
            </div>

            {/* Screen share indicator */}
            {screenShare && (
              <div className="absolute top-4 left-1/2 -translate-x-1/2 px-3 py-1.5 bg-blue-600/90 text-white text-xs font-semibold rounded-full backdrop-blur-sm flex items-center gap-1.5">
                <Monitor size={12} /> You are sharing your screen
              </div>
            )}

            {/* Local video (PiP) */}
            <div className="absolute bottom-4 right-4 w-32 bg-gray-800 rounded-xl overflow-hidden border-2 border-gray-600 aspect-video flex items-center justify-center">
              {videoOn ? (
                <video ref={localVideoRef} autoPlay muted playsInline className="w-full h-full object-cover" />
              ) : (
                <div className="flex flex-col items-center gap-1">
                  <Avatar initials="YO" size="sm" />
                  <span className="text-white text-xs">You</span>
                </div>
              )}
            </div>
          </div>

          {/* Other participants strip */}
          <div className="flex gap-3 overflow-x-auto pb-1">
            {MOCK_PARTICIPANTS.filter(p => p.id !== activeSpeaker).map(p => (
              <button key={p.id} onClick={() => setActiveSpeaker(p.id)}
                className="flex-shrink-0 bg-gray-800 rounded-xl p-3 flex flex-col items-center gap-2 w-24 hover:bg-gray-700 transition-colors border border-gray-700">
                <Avatar initials={p.avatar} size="sm" pulse={p.audioOn} />
                <span className="text-white text-xs truncate w-full text-center">{p.name.split(' ')[0]}</span>
                <div className="flex gap-1">
                  {!p.videoOn && <VideoOff size={10} className="text-red-400" />}
                  {!p.audioOn && <MicOff size={10} className="text-red-400" />}
                </div>
              </button>
            ))}
            {/* Local tile */}
            <div className="flex-shrink-0 bg-gray-800 rounded-xl p-3 flex flex-col items-center gap-2 w-24 border border-indigo-500">
              <Avatar initials="YO" size="sm" />
              <span className="text-white text-xs">You</span>
              <div className="flex gap-1">
                {!videoOn && <VideoOff size={10} className="text-red-400" />}
                {!audioOn && <MicOff size={10} className="text-red-400" />}
              </div>
            </div>
          </div>

          {/* Controls bar */}
          <div className="bg-gray-900 rounded-2xl p-4 flex items-center justify-center gap-3">
            {/* Audio */}
            <ControlBtn active={audioOn} onClick={() => setAudioOn(a => !a)}
              icon={audioOn ? <Mic size={20} /> : <MicOff size={20} />}
              label={audioOn ? 'Mute' : 'Unmute'} danger={!audioOn} />

            {/* Video */}
            <ControlBtn active={videoOn} onClick={() => setVideoOn(v => !v)}
              icon={videoOn ? <Video size={20} /> : <VideoOff size={20} />}
              label={videoOn ? 'Stop Video' : 'Start Video'} danger={!videoOn} />

            {/* Screen share */}
            <ControlBtn active={!screenShare} onClick={() => setScreenShare(s => !s)}
              icon={screenShare ? <MonitorOff size={20} /> : <Monitor size={20} />}
              label={screenShare ? 'Stop Share' : 'Share Screen'} danger={screenShare} />

            {/* Spacer */}
            <div className="w-px h-10 bg-gray-700 mx-2" />

            {/* End call */}
            <button onClick={handleEndCall}
              className="flex flex-col items-center gap-1 px-6 py-3 bg-red-600 hover:bg-red-700 text-white rounded-2xl transition-colors font-semibold">
              <PhoneOff size={20} />
              <span className="text-xs">End Call</span>
            </button>
          </div>
        </div>

        {/* Chat panel */}
        {showChat && (
          <div className="bg-white border border-gray-200 rounded-2xl flex flex-col overflow-hidden" style={{ height: '520px' }}>
            <div className="px-4 py-3 border-b border-gray-100 font-semibold text-gray-900 text-sm">In-call Chat</div>
            <div className="flex-1 overflow-y-auto p-4 space-y-3">
              {chatMessages.map(msg => (
                <div key={msg.id} className={`flex flex-col ${msg.from === 'You' ? 'items-end' : 'items-start'}`}>
                  <span className="text-xs text-gray-400 mb-1">{msg.from} · {msg.time}</span>
                  <div className={`px-3 py-2 rounded-xl text-sm max-w-xs ${msg.from === 'You' ? 'bg-indigo-600 text-white' : 'bg-gray-100 text-gray-900'}`}>
                    {msg.text}
                  </div>
                </div>
              ))}
            </div>
            <div className="p-3 border-t border-gray-100 flex gap-2">
              <input value={chatInput} onChange={e => setChatInput(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && sendMessage()}
                placeholder="Type a message..."
                className="flex-1 px-3 py-2 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500" />
              <button onClick={sendMessage}
                className="px-3 py-2 bg-indigo-600 text-white rounded-xl text-sm font-medium hover:bg-indigo-700 transition-colors">
                Send
              </button>
            </div>
          </div>
        )}

        {/* Participants panel */}
        {showParticipants && (
          <div className="bg-white border border-gray-200 rounded-2xl overflow-hidden" style={{ height: '520px' }}>
            <div className="px-4 py-3 border-b border-gray-100 font-semibold text-gray-900 text-sm">
              Participants ({MOCK_PARTICIPANTS.length + 1})
            </div>
            <div className="p-4 space-y-3">
              {/* You */}
              <ParticipantRow name="You (Host)" avatar="YO" videoOn={videoOn} audioOn={audioOn} isYou />
              {MOCK_PARTICIPANTS.map(p => (
                <ParticipantRow key={p.id} name={p.name} avatar={p.avatar} videoOn={p.videoOn} audioOn={p.audioOn} role={p.role} />
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

// ── Sub-components ─────────────────────────────────────────────────────────────
function ControlBtn({ active, onClick, icon, label, danger }: {
  active: boolean; onClick: () => void; icon: React.ReactNode;
  label: string; danger?: boolean;
}) {
  return (
    <button onClick={onClick}
      className={`flex flex-col items-center gap-1 px-4 py-3 rounded-2xl transition-colors ${
        danger ? 'bg-red-900/50 text-red-400 hover:bg-red-900' : 'bg-gray-800 text-white hover:bg-gray-700'
      }`}>
      {icon}
      <span className="text-xs whitespace-nowrap">{label}</span>
    </button>
  );
}

function ParticipantRow({ name, avatar, videoOn, audioOn, role, isYou }: {
  name: string; avatar: string; videoOn: boolean; audioOn: boolean;
  role?: string; isYou?: boolean;
}) {
  return (
    <div className="flex items-center gap-3">
      <div className="w-9 h-9 rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-white text-xs font-bold flex-shrink-0">
        {avatar}
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-sm font-medium text-gray-900 truncate">{name}</p>
        {role && <p className="text-xs text-gray-400 capitalize">{role}</p>}
        {isYou && <p className="text-xs text-indigo-500">Host</p>}
      </div>
      <div className="flex gap-1.5">
        {videoOn ? <Video size={14} className="text-gray-400" /> : <VideoOff size={14} className="text-red-400" />}
        {audioOn ? <Mic size={14} className="text-gray-400" /> : <MicOff size={14} className="text-red-400" />}
      </div>
    </div>
  );
}

export default VideoCallPage;