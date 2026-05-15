const express = require('express');
const { auth } = require('../middleware/auth');
const Message = require('../models/Message');
const RentalRequest = require('../models/RentalRequest');

const router = express.Router();

// Get messages for a chat room
router.get('/:roomId', auth, async (req, res) => {
  try {
    const { roomId } = req.params;
    const { page = 1, limit = 50 } = req.query;

    // Verify user has access to this room
    const request = await RentalRequest.findOne({
      chatRoomId: roomId,
      $or: [{ tenant: req.user._id }, { owner: req.user._id }]
    });
    if (!request) return res.status(403).json({ message: 'Access denied' });

    const skip = (parseInt(page) - 1) * parseInt(limit);
    const messages = await Message.find({ roomId })
      .populate('sender', 'name avatar')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit));

    res.json(messages.reverse());
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Send message via REST (fallback if socket fails)
router.post('/:roomId', auth, async (req, res) => {
  try {
    const { roomId } = req.params;
    const { content, type = 'text' } = req.body;

    const request = await RentalRequest.findOne({
      chatRoomId: roomId,
      $or: [{ tenant: req.user._id }, { owner: req.user._id }]
    });
    if (!request) return res.status(403).json({ message: 'Access denied' });

    const message = new Message({
      roomId, sender: req.user._id, content, type, readBy: [req.user._id]
    });
    await message.save();

    const populated = await message.populate('sender', 'name avatar');
    res.status(201).json(populated);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Get user's active chat rooms
router.get('/rooms/list', auth, async (req, res) => {
  try {
    const requests = await RentalRequest.find({
      $or: [{ tenant: req.user._id }, { owner: req.user._id }],
      status: 'accepted',
      chatRoomId: { $exists: true, $ne: null }
    })
      .populate('tenant', 'name avatar')
      .populate('owner', 'name avatar')
      .populate('property', 'title photos location');

    const rooms = await Promise.all(requests.map(async (r) => {
      const lastMessage = await Message.findOne({ roomId: r.chatRoomId })
        .sort({ createdAt: -1 });
      const unread = await Message.countDocuments({
        roomId: r.chatRoomId,
        readBy: { $ne: req.user._id }
      });
      return {
        roomId: r.chatRoomId,
        request: r,
        otherUser: req.user.role === 'tenant' ? r.owner : r.tenant,
        property: r.property,
        lastMessage,
        unreadCount: unread
      };
    }));

    res.json(rooms);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

module.exports = router;
