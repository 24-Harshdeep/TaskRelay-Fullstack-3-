import React, { useEffect, useState, useContext } from 'react';
import { SocketContext } from '../../context/SocketContext';
import { useMode } from '../../context/ModeContext';
import { useAuth } from '../../context/AuthContext';
import { getGroupMessages, postGroupMessage, markMessageSeen, resolveMessage } from '../../api/groups';
import { useToast } from '../../context/ToastContext';

const GroupChat = () => {
  const socket = useContext(SocketContext);
  const { mode, currentGroupId } = useMode();
  const { user } = useAuth();
  const { addToast } = useToast();
  const [joined, setJoined] = useState(false);
  const [messages, setMessages] = useState([]);
  const [text, setText] = useState('');
  const [type, setType] = useState('message');

  // Join room whenever we switch to a group
  useEffect(() => {
    if (!socket) return;
    if (mode === 'group' && currentGroupId) {
      socket.emit('joinRoom', currentGroupId);
      setJoined(true);
    } else {
      setJoined(false);
    }
  }, [socket, mode, currentGroupId]);

  useEffect(() => {
    if (!socket) return;
    const handler = (data) => {
      setMessages((m) => [...m, data]);
      // If an incoming message is a 'query' from someone else, show a toast notification
      try {
        const senderId = data?.user?.id || data?.user?._id || data?.userId;
        const meId = user?._id || user?.id;
        if (data?.type === 'query' && senderId && meId && String(senderId) !== String(meId)) {
          const short = (data.text || data.message || '').slice(0, 120);
          addToast(`${data.user?.username || 'Someone'} asked: ${short}`, { duration: 7000 });
        }
      } catch (e) {
        // swallow toast errors
      }
    };
    socket.on('chat_message', handler);
    const seenHandler = (msg) => {
      setMessages((prev) => prev.map(m => (m._id === msg._id ? msg : m)));
    };
    const resolvedHandler = (msg) => {
      setMessages((prev) => prev.map(m => (m._id === msg._id ? msg : m)));
      try {
        // show a toast when a query is resolved
        if (msg.type === 'query') addToast(`A query was resolved: ${String(msg.text).slice(0,80)}`, { duration: 5000 });
      } catch (e) {}
    };
    socket.on('message_seen', seenHandler);
    socket.on('message_resolved', resolvedHandler);
    return () => {
      socket.off('chat_message', handler);
      socket.off('message_seen', seenHandler);
      socket.off('message_resolved', resolvedHandler);
    };
  }, [socket]);

  // load existing messages for the group
  useEffect(() => {
    let mounted = true;
    if (!currentGroupId) return;
    (async () => {
      try {
        const msgs = await getGroupMessages(currentGroupId);
        if (!mounted) return;
        setMessages(msgs || []);
        // mark any messages not yet seen by me as seen
        try {
          const myId = user?._id || user?.id;
          if (myId && Array.isArray(msgs)) {
            for (const m of msgs) {
              const seen = (m.seenBy || []).map(s => String(s)).includes(String(myId));
              if (!seen) {
                // fire-and-forget
                markMessageSeen(currentGroupId, m._id).catch(() => {});
              }
            }
          }
        } catch (e) { /* ignore */ }
      } catch (err) {
        console.error('GroupChat: failed to load messages', err);
      }
    })();
    return () => { mounted = false; };
  }, [currentGroupId]);

  const sendMessage = async () => {
    if (!text || !currentGroupId) return;
    // Don't optimistic-add or emit directly: rely on server-side post which saves and emits to the room.
    try {
      const saved = await postGroupMessage(currentGroupId, { text: text, type });
      // If socket is not connected, fallback to add returned message
      if (!socket) {
        setMessages((m) => [...m, saved]);
      }
      if (type === 'query') {
        try { addToast('Your query was posted to the group', { duration: 4000 }); } catch (e) { /* ignore */ }
      }
    } catch (err) {
      console.error('Failed to post message', err);
      addToast('Failed to send message', { duration: 4000 });
    }
    setText('');
  };

  const handleResolve = async (messageId) => {
    if (!currentGroupId) return;
    try {
      const updated = await resolveMessage(currentGroupId, messageId);
      setMessages((prev) => prev.map(m => (m._id === updated._id ? updated : m)));
    } catch (e) {
      console.error('Could not resolve message', e);
      addToast('Could not mark resolved', { duration: 3000 });
    }
  };

  if (mode !== 'group' || !currentGroupId) return null;

  return (
    <div className="mt-4 border-t pt-3">
      <h3 className="text-sm font-semibold mb-2">Group Chat</h3>
      <div className="h-56 overflow-y-auto p-2 bg-white rounded-md border">
        {messages.length === 0 && <div className="text-xs text-gray-500">No messages yet. Say hi 👋</div>}
        {messages.map((m, idx) => (
          <div key={m._id || idx} className="mb-2">
            <div className="text-xs text-gray-600">
              {m.username || m.user?.username || 'Anon'} <span className="text-gray-400">· {new Date(m.createdAt).toLocaleTimeString()}</span>
              <span className="ml-2 text-xs px-2 rounded bg-gray-100 text-gray-700">{(m.type || 'message').toUpperCase()}</span>
            </div>
            <div className="text-sm text-black">{m.text || m.message}</div>
            {m.type === 'query' && (
              <div className="mt-1 text-xs text-gray-500 flex items-center gap-2">
                {!m.resolved ? (
                  <button onClick={() => handleResolve(m._id)} className="px-2 py-1 bg-green-500 text-white rounded text-xs">Resolve</button>
                ) : (
                  <span className="px-2 py-1 bg-gray-100 text-gray-700 rounded">Resolved by {(m.resolvedBy && (m.resolvedBy.username || m.resolvedBy)) || 'someone'}</span>
                )}
                <span className="ml-auto">{(m.seenBy || []).length} seen</span>
              </div>
            )}
          </div>
        ))}
      </div>
      <div className="flex mt-2 gap-2">
        <select value={type} onChange={(e) => setType(e.target.value)} className="px-2 py-2 border rounded">
          <option value="message">Message</option>
          <option value="update">Update</option>
          <option value="query">Query</option>
        </select>
  <input className="flex-1 px-3 py-2 border rounded text-black" value={text} onChange={(e) => setText(e.target.value)} placeholder="Share an update or ask a question..." />
        <button onClick={sendMessage} className="bg-blue-600 text-white px-3 py-2 rounded">Send</button>
      </div>
    </div>
  );
};

export default GroupChat;
