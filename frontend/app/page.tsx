'use client';

import { useState, useEffect, useRef } from 'react';
import { Socket } from 'socket.io-client';
import { initSocket } from './socket';

interface ChatMessage {
  room: string;
  sender: string;
  message: string;
  timestamp: string;
}

export default function Home() {
  // Auth State
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [username, setUsername] = useState('');
  const [token, setToken] = useState<string | null>(null);
  const [isRegistering, setIsRegistering] = useState(false);

  // Chat State
  const [room, setRoom] = useState('General');
  const [currentRoom, setCurrentRoom] = useState('');
  const [message, setMessage] = useState('');
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  
  const socketRef = useRef<Socket | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Auto-scroll chat history window
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  // Clean up socket on component unmount
  useEffect(() => {
    return () => {
      if (socketRef.current) socketRef.current.disconnect();
    };
  }, []);

  // Handle User Registration
  const authBaseUrl = process.env.NEXT_PUBLIC_AUTH_URL || 'http://localhost:5001';

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch(`${authBaseUrl}/api/auth/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, email, password }),
      });
      const data = await res.json();
      if (res.ok) {
        alert('Registration successful! Please login.');
        setIsRegistering(false);
      } else {
        alert(data.error || 'Registration failed');
      }
    } catch (err) {
      alert('Error connecting to Auth Service');
    }
  };

  // Handle User Login
  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch(`${authBaseUrl}/api/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (res.ok) {
        setToken(data.token);
        setUsername(data.username);
        setupSocket(data.token);
      } else {
        alert(data.error || 'Login failed');
      }
    } catch (err) {
      alert('Error connecting to Auth Service');
    }
  };

  // Connect to Real-time Messaging Service via Socket.IO
  const setupSocket = (authToken: string) => {
    if (socketRef.current) {
      socketRef.current.disconnect();
    }
    const socket = initSocket(authToken);
    socketRef.current = socket;

    socket.connect();

    socket.on('connect', () => {
      console.log('Connected to Messaging Microservice');
    });

    // Listen for live historic batch messages
    socket.on('chat_history', (history: ChatMessage[]) => {
      setMessages(history);
    });

    // Listen for incoming live text broadcasts
    socket.on('receive_message', (newMessage: ChatMessage) => {
      setMessages((prev) => [...prev, newMessage]);
    });

    socket.on('connect_error', (err) => {
      alert(`Connection error: ${err.message}`);
    });
  };

  const handleLogout = () => {
    if (socketRef.current) {
      socketRef.current.disconnect();
      socketRef.current = null;
    }
    setToken(null);
    setCurrentRoom('');
    setMessages([]);
  };

  // Join a messaging chat channel room
  const handleJoinRoom = (e: React.FormEvent) => {
    e.preventDefault();
    if (!room.trim() || !socketRef.current) return;
    
    socketRef.current.emit('join_room', room);
    setCurrentRoom(room);
  };

  // Fire live broadcast event
  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!message.trim() || !socketRef.current || !currentRoom) return;

    socketRef.current.emit('send_message', {
      room: currentRoom,
      message: message
    });
    setMessage('');
  };

  // RENDER SCREEN 1: Authentication Portal (Login / Sign Up)
  if (!token) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-gray-900 text-white p-4">
        <div className="w-full max-w-md bg-gray-800 p-8 rounded-lg shadow-xl border border-gray-700">
          <h2 className="text-3xl font-bold text-center text-teal-400 mb-6 font-sans tracking-wide">NovaChat Platform</h2>
          <form onSubmit={isRegistering ? handleRegister : handleLogin} className="space-y-4">
            {isRegistering && (
              <div>
                <label className="block text-sm font-medium mb-1">Username</label>
                <input type="text" value={username} onChange={(e) => setUsername(e.target.value)} className="w-full p-2.5 rounded bg-gray-700 border border-gray-600 focus:outline-none focus:border-teal-400 text-white" required />
              </div>
            )}
            <div>
              <label className="block text-sm font-medium mb-1">Email Address</label>
              <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} className="w-full p-2.5 rounded bg-gray-700 border border-gray-600 focus:outline-none focus:border-teal-400 text-white" required />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Password</label>
              <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} className="w-full p-2.5 rounded bg-gray-700 border border-gray-600 focus:outline-none focus:border-teal-400 text-white" required />
            </div>
            <button type="submit" className="w-full py-2.5 bg-teal-500 hover:bg-teal-600 transition font-bold rounded text-gray-900 mt-2">
              {isRegistering ? 'Sign Up' : 'Sign In'}
            </button>
          </form>
          <p className="text-center text-sm text-gray-400 mt-4">
            {isRegistering ? 'Already have an account?' : 'New to NovaChat?'} {' '}
            <button onClick={() => setIsRegistering(!isRegistering)} className="text-teal-400 hover:underline focus:outline-none font-medium">
              {isRegistering ? 'Login here' : 'Create an account'}
            </button>
          </p>
        </div>
      </div>
    );
  }

  // RENDER SCREEN 2: Live Room & Real-time Chat View Container
  return (
    <div className="flex flex-col h-screen bg-gray-900 text-white font-sans">
      {/* Upper Navigation Banner */}
      <header className="flex items-center justify-between px-6 py-4 bg-gray-800 border-b border-gray-700">
        <div className="flex items-center space-x-3">
          <span className="text-2xl font-black text-teal-400 tracking-wider">NovaChat</span>
          <span className="text-xs px-2 py-0.5 bg-gray-700 text-gray-300 rounded font-mono">v1.0-Local</span>
        </div>
        <div className="flex items-center space-x-4 text-sm text-gray-300">
          <span>Logged in as: <span className="font-bold text-teal-400">{username}</span></span>
          <button
            type="button"
            onClick={handleLogout}
            className="px-3 py-1 bg-gray-700 hover:bg-red-600 text-xs font-semibold rounded transition"
          >
            Sign Out
          </button>
        </div>
      </header>

      <div className="flex flex-1 overflow-hidden">
        {/* Left Side Menu Pane */}
        <aside className="w-64 bg-gray-800/50 border-r border-gray-700 p-4 flex flex-col space-y-4">
          <form onSubmit={handleJoinRoom} className="space-y-2">
            <label className="block text-xs uppercase tracking-wider font-bold text-gray-400">Join Channels</label>
            <input type="text" value={room} onChange={(e) => setRoom(e.target.value)} placeholder="Room Name (e.g., Devs)" className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded text-sm focus:outline-none focus:border-teal-400" />
            <button type="submit" className="w-full py-2 bg-gray-700 hover:bg-teal-500 hover:text-gray-900 transition rounded font-semibold text-sm">
              Connect to Room
            </button>
          </form>

          <div className="flex-1">
            <h3 className="text-xs uppercase tracking-wider font-bold text-gray-400 mb-2">Active Target</h3>
            {currentRoom ? (
              <div className="flex items-center space-x-2 px-3 py-2 bg-teal-500/10 border border-teal-500/30 rounded text-teal-400 font-medium text-sm">
                <span>#</span> <span>{currentRoom}</span>
              </div>
            ) : (
              <span className="text-xs text-gray-500 italic block px-3">No active room channel joined.</span>
            )}
          </div>
        </aside>

        {/* Core Live Stream Component Canvas */}
        <main className="flex-1 flex flex-col bg-gray-900">
          {currentRoom ? (
            <>
              {/* Message Feed Stream */}
              <div className="flex-1 overflow-y-auto p-6 space-y-4">
                {messages.length === 0 ? (
                  <p className="text-center text-sm text-gray-500 my-4 italic">No messages sent here yet. Start the conversation!</p>
                ) : (
                  messages.map((msg, i) => (
                    <div key={i} className={`flex flex-col max-w-xl p-3 rounded-lg border ${msg.sender === username ? 'bg-teal-900/20 border-teal-500/30 ml-auto' : 'bg-gray-800 border-gray-700'}`}>
                      <div className="flex items-baseline justify-between space-x-4 mb-1">
                        <span className="text-xs font-black text-teal-400 tracking-wide">{msg.sender}</span>
                        <span className="text-[10px] text-gray-500 font-mono">{new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                      </div>
                      <p className="text-sm leading-relaxed whitespace-pre-wrap">{msg.message}</p>
                    </div>
                  ))
                )}
                <div ref={messagesEndRef} />
              </div>

              {/* Message Input Form Tray */}
              <form onSubmit={handleSendMessage} className="p-4 bg-gray-800 border-t border-gray-700 flex space-x-3">
                <input type="text" value={message} onChange={(e) => setMessage(e.target.value)} placeholder={`Message #${currentRoom}...`} className="flex-1 px-4 py-2.5 bg-gray-700 border border-gray-600 rounded-lg focus:outline-none focus:border-teal-400 text-sm" />
                <button type="submit" className="px-5 py-2.5 bg-teal-500 hover:bg-teal-600 transition text-gray-900 font-bold rounded-lg text-sm">
                  Send
                </button>
              </form>
            </>
          ) : (
            <div className="flex flex-1 flex-col items-center justify-center text-gray-500 space-y-2 p-6">
              <span className="text-4xl">💬</span>
              <p className="text-sm font-medium tracking-wide">Enter a channel room name in the sidebar navigation menu to start messaging.</p>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}