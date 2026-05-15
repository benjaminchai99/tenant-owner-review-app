import React, { useState, useEffect, useRef } from 'react';
import { io } from 'socket.io-client';
import { FiSend, FiMessageSquare } from 'react-icons/fi';
import { format } from 'date-fns';
import api from '../../utils/api';
import { useAuth } from '../../context/AuthContext';

const SOCKET_URL = process.env.REACT_APP_API_URL?.replace('/api', '') || 'http://localhost:5000';

export default function ChatPage() {
  const { user } = useAuth();
  const [rooms, setRooms] = useState([]);
  const [activeRoom, setActiveRoom] = useState(null);
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(true);
  const socketRef = useRef(null);
  const messagesEndRef = useRef(null);

  useEffect(() => {
    // Connect socket
    const token = localStorage.getItem('token');
    socketRef.current = io(SOCKET_URL, { auth: { token } });

    socketRef.current.on('receive_message', (msg) => {
      setMessages(prev => [...prev, msg]);
    });

    socketRef.current.on('user_online', ({ userId, isOnline }) => {
      // Could update online indicator
    });

    // Load chat rooms
    api.get('/chat/rooms/list')
      .then(res => { setRooms(res.data); setLoading(false); })
      .catch(() => setLoading(false));

    return () => socketRef.current?.disconnect();
  }, []);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const openRoom = async (room) => {
    if (activeRoom?.roomId) {
      socketRef.current?.emit('leave_room', activeRoom.roomId);
    }
    setActiveRoom(room);
    try {
      const res = await api.get(`/chat/${room.roomId}`);
      setMessages(res.data);
      socketRef.current?.emit('join_room', room.roomId);
    } catch { setMessages([]); }
  };

  const sendMessage = async (e) => {
    e.preventDefault();
    if (!input.trim() || !activeRoom) return;
    const content = input.trim();
    setInput('');

    const msg = {
      roomId: activeRoom.roomId,
      sender: { _id: user._id, name: user.name, avatar: user.avatar },
      content,
      createdAt: new Date().toISOString(),
    };

    // Optimistic update
    setMessages(prev => [...prev, msg]);

    socketRef.current?.emit('send_message', {
      roomId: activeRoom.roomId,
      content,
      senderId: user._id,
    });
  };

  const isMyMessage = (msg) => {
    const senderId = msg.sender?._id || msg.sender;
    return senderId === user._id || senderId?.toString() === user._id?.toString();
  };

  return (
    <div style={{ height: 'calc(100vh - 64px)', display: 'flex', overflow: 'hidden' }}>
      {/* Rooms sidebar */}
      <div style={{ width: 320, borderRight: '1px solid var(--border)', display: 'flex', flexDirection: 'column', background: 'white' }} className="chat-sidebar">
        <div style={{ padding: '16px 20px', borderBottom: '1px solid var(--border)' }}>
          <h2 style={{ fontSize: 18, fontWeight: 800 }}>Messages</h2>
        </div>
        <div style={{ flex: 1, overflowY: 'auto' }}>
          {loading ? (
            <div style={{ padding: 20 }}>{[1, 2, 3].map(i => <div key={i} className="skeleton" style={{ height: 60, borderRadius: 8, marginBottom: 10 }} />)}</div>
          ) : rooms.length === 0 ? (
            <div style={{ padding: 32, textAlign: 'center' }}>
              <FiMessageSquare size={32} color="var(--text-light)" />
              <p style={{ marginTop: 12, color: 'var(--text-secondary)', fontSize: 14 }}>No active chats yet. Accept a rental request to start chatting.</p>
            </div>
          ) : (
            rooms.map(room => (
              <button key={room.roomId} onClick={() => openRoom(room)}
                style={{
                  display: 'flex', alignItems: 'center', gap: 12, padding: '14px 20px', width: '100%',
                  border: 'none', textAlign: 'left', cursor: 'pointer', transition: 'background 0.15s',
                  background: activeRoom?.roomId === room.roomId ? 'rgba(37,99,235,0.06)' : 'transparent',
                  borderLeft: activeRoom?.roomId === room.roomId ? '3px solid var(--primary)' : '3px solid transparent',
                }}>
                <div style={{ width: 44, height: 44, borderRadius: '50%', background: 'var(--border-light)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 18, fontWeight: 700, color: 'var(--primary)', flexShrink: 0 }}>
                  {room.otherUser?.name?.[0]?.toUpperCase()}
                </div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 2 }}>
                    <span style={{ fontWeight: 600, fontSize: 14 }}>{room.otherUser?.name}</span>
                    {room.unreadCount > 0 && (
                      <span style={{ background: 'var(--primary)', color: 'white', borderRadius: 10, padding: '1px 7px', fontSize: 11, fontWeight: 700 }}>{room.unreadCount}</span>
                    )}
                  </div>
                  <div style={{ fontSize: 12, color: 'var(--text-secondary)', display: '-webkit-box', WebkitLineClamp: 1, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
                    {room.property?.title || 'Property'}
                  </div>
                  {room.lastMessage && (
                    <div style={{ fontSize: 12, color: 'var(--text-light)', display: '-webkit-box', WebkitLineClamp: 1, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
                      {room.lastMessage.content}
                    </div>
                  )}
                </div>
              </button>
            ))
          )}
        </div>
      </div>

      {/* Chat area */}
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', background: 'var(--bg)' }}>
        {!activeRoom ? (
          <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', flexDirection: 'column', gap: 12 }}>
            <FiMessageSquare size={48} color="var(--text-light)" />
            <h3 style={{ color: 'var(--text-secondary)', fontWeight: 600 }}>Select a conversation</h3>
          </div>
        ) : (
          <>
            {/* Chat header */}
            <div style={{ padding: '14px 20px', background: 'white', borderBottom: '1px solid var(--border)', display: 'flex', alignItems: 'center', gap: 12 }}>
              <div style={{ width: 40, height: 40, borderRadius: '50%', background: 'var(--border-light)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 16, fontWeight: 700, color: 'var(--primary)' }}>
                {activeRoom.otherUser?.name?.[0]?.toUpperCase()}
              </div>
              <div>
                <div style={{ fontWeight: 700, fontSize: 15 }}>{activeRoom.otherUser?.name}</div>
                <div style={{ fontSize: 12, color: 'var(--text-secondary)' }}>{activeRoom.property?.title}</div>
              </div>
            </div>

            {/* Messages */}
            <div style={{ flex: 1, overflowY: 'auto', padding: '20px' }}>
              {messages.map((msg, i) => {
                const mine = isMyMessage(msg);
                return (
                  <div key={i} style={{ display: 'flex', justifyContent: mine ? 'flex-end' : 'flex-start', marginBottom: 12 }}>
                    {!mine && (
                      <div style={{ width: 32, height: 32, borderRadius: '50%', background: 'var(--border-light)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 13, fontWeight: 700, color: 'var(--primary)', marginRight: 8, flexShrink: 0 }}>
                        {(msg.sender?.name || 'U')[0].toUpperCase()}
                      </div>
                    )}
                    <div style={{ maxWidth: '70%' }}>
                      <div style={{
                        padding: '10px 14px', borderRadius: mine ? '16px 16px 4px 16px' : '16px 16px 16px 4px',
                        background: mine ? 'var(--primary)' : 'white',
                        color: mine ? 'white' : 'var(--text)',
                        fontSize: 14, lineHeight: 1.5, boxShadow: 'var(--shadow-sm)',
                      }}>
                        {msg.content}
                      </div>
                      <div style={{ fontSize: 11, color: 'var(--text-light)', marginTop: 4, textAlign: mine ? 'right' : 'left' }}>
                        {msg.createdAt && format(new Date(msg.createdAt), 'HH:mm')}
                      </div>
                    </div>
                  </div>
                );
              })}
              <div ref={messagesEndRef} />
            </div>

            {/* Input */}
            <form onSubmit={sendMessage} style={{ padding: '12px 20px', background: 'white', borderTop: '1px solid var(--border)', display: 'flex', gap: 10, alignItems: 'center' }}>
              <input value={input} onChange={e => setInput(e.target.value)}
                placeholder="Type a message..."
                style={{ flex: 1, padding: '10px 16px', borderRadius: 100, border: '1.5px solid var(--border)', fontSize: 14, outline: 'none' }} />
              <button type="submit" disabled={!input.trim()}
                style={{ width: 44, height: 44, borderRadius: '50%', background: input.trim() ? 'var(--primary)' : 'var(--border-light)', border: 'none', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: input.trim() ? 'pointer' : 'default', transition: 'background 0.2s' }}>
                <FiSend size={18} color={input.trim() ? 'white' : 'var(--text-light)'} />
              </button>
            </form>
          </>
        )}
      </div>

      <style>{`
        @media (max-width: 640px) {
          .chat-sidebar { width: 100% !important; }
        }
      `}</style>
    </div>
  );
}
