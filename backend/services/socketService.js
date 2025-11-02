export default function setupSocket(io) {
  io.on('connection', (socket) => {
    console.log('A user connected:', socket.id);

    // allow clients to register their user id so server can emit user-specific events
    socket.on('register', (userId) => {
      try {
        if (userId) {
          socket.join(`user_${userId}`);
        }
      } catch (e) {
        console.error('socket register failed', e);
      }
    });

    socket.on('joinRoom', (roomId) => {
      socket.join(roomId); // e.g., a project or team room
    });

    socket.on('task_update', (data) => {
      // Broadcast to everyone in the room except the sender
      socket.to(data.roomId).emit('task_updated', data.task);
    });

    // Chat messages for group rooms
    socket.on('chat_message', (data) => {
      try {
        // Emit to everyone in the room including sender
        io.to(data.roomId).emit('chat_message', data);
      } catch (err) {
        console.error('socket: failed to broadcast chat_message', err);
      }
    });

    socket.on('disconnect', () => {
      console.log('User disconnected:', socket.id);
    });
  });
}