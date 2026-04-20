const express = require('express');
const Task = require('../models/Task');
const { protect } = require('../middleware/auth');

const router = express.Router();

// All task routes are protected
router.use(protect);

// ═══════════════════════════════════════════════════════════════════════════════
//  ENERGY-BASED SCHEDULING LOGIC  (Core USP)
// ═══════════════════════════════════════════════════════════════════════════════
//
//  Logic table:
//  ┌────────────────┬─────────────────────────────────────────────────────────┐
//  │ Difficulty     │ Assigned energy slot                                    │
//  ├────────────────┼─────────────────────────────────────────────────────────┤
//  │ high           │ user's peak energy time (energyPreference)              │
//  │ medium         │ "neutral" slot (the slot after peak)                    │
//  │ low            │ remaining "low energy" slot                             │
//  └────────────────┴─────────────────────────────────────────────────────────┘
//
//  Slot ordering:  morning → afternoon → night (circular)

const SLOTS = ['morning', 'afternoon', 'night'];

function assignEnergySlot(difficulty, userEnergyPref) {
  const peakIdx = SLOTS.indexOf(userEnergyPref);
  const neutralIdx = (peakIdx + 1) % SLOTS.length;
  const lowIdx = (peakIdx + 2) % SLOTS.length;

  switch (difficulty) {
    case 'high':   return SLOTS[peakIdx];
    case 'medium': return SLOTS[neutralIdx];
    case 'low':    return SLOTS[lowIdx];
    default:       return SLOTS[peakIdx];
  }
}

// ─── GET /api/tasks ───────────────────────────────────────────────────────────
// Returns all tasks for the authenticated user
router.get('/', async (req, res) => {
  try {
    const { status, difficulty, sort = '-createdAt' } = req.query;
    const filter = { userId: req.user._id };

    if (status) filter.status = status;
    if (difficulty) filter.difficulty = difficulty;

    const tasks = await Task.find(filter).sort(sort);
    res.json(tasks);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// ─── GET /api/tasks/suggestions ──────────────────────────────────────────────
// Returns today's suggested tasks sorted by energy alignment + deadline urgency
router.get('/suggestions', async (req, res) => {
  try {
    const userPeak = req.user.energyPreference;

    // Grab all non-completed tasks
    const tasks = await Task.find({
      userId: req.user._id,
      status: { $ne: 'completed' },
    }).sort({ deadline: 1 });

    // Enrich each task with its energy slot
    const enriched = tasks.map((t) => ({
      ...t.toObject(),
      energySlot: assignEnergySlot(t.difficulty, userPeak),
    }));

    // Prioritise: peak-energy tasks first, then medium, then low
    const PRIORITY = { [userPeak]: 0 };
    const SLOTS_ORDER = ['morning', 'afternoon', 'night'];
    const peakIdx = SLOTS_ORDER.indexOf(userPeak);
    PRIORITY[SLOTS_ORDER[(peakIdx + 1) % 3]] = 1;
    PRIORITY[SLOTS_ORDER[(peakIdx + 2) % 3]] = 2;

    enriched.sort((a, b) => PRIORITY[a.energySlot] - PRIORITY[b.energySlot]);

    res.json(enriched.slice(0, 6)); // Return top 6 suggestions
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// ─── GET /api/tasks/today ─────────────────────────────────────────────────────
// Returns tasks due today (or overdue)
router.get('/today', async (req, res) => {
  try {
    const todayStart = new Date();
    todayStart.setHours(0, 0, 0, 0);
    const todayEnd = new Date();
    todayEnd.setHours(23, 59, 59, 999);

    const tasks = await Task.find({
      userId: req.user._id,
      deadline: { $lte: todayEnd },
      status: { $ne: 'completed' },
    }).sort({ deadline: 1 });

    res.json(tasks);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// ─── GET /api/tasks/analytics ─────────────────────────────────────────────────
// Returns analytics data for the dashboard
router.get('/analytics', async (req, res) => {
  try {
    const userId = req.user._id;

    // Aggregate counts by status
    const statusCounts = await Task.aggregate([
      { $match: { userId } },
      { $group: { _id: '$status', count: { $sum: 1 } } },
    ]);

    const counts = { pending: 0, inprogress: 0, completed: 0 };
    statusCounts.forEach(({ _id, count }) => (counts[_id] = count));

    // Weekly progress: completed tasks per day for last 7 days
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 6);
    sevenDaysAgo.setHours(0, 0, 0, 0);

    const weeklyData = await Task.aggregate([
      {
        $match: {
          userId,
          status: 'completed',
          updatedAt: { $gte: sevenDaysAgo },
        },
      },
      {
        $group: {
          _id: {
            $dateToString: { format: '%Y-%m-%d', date: '$updatedAt' },
          },
          count: { $sum: 1 },
        },
      },
      { $sort: { _id: 1 } },
    ]);

    // Fill in missing days with 0
    const days = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const dateStr = d.toISOString().split('T')[0];
      const found = weeklyData.find((w) => w._id === dateStr);
      days.push({
        date: dateStr,
        day: d.toLocaleDateString('en', { weekday: 'short' }),
        count: found ? found.count : 0,
      });
    }

    // Difficulty breakdown
    const difficultyBreakdown = await Task.aggregate([
      { $match: { userId } },
      { $group: { _id: '$difficulty', count: { $sum: 1 } } },
    ]);

    res.json({
      counts,
      total: counts.pending + counts.inprogress + counts.completed,
      weeklyProgress: days,
      difficultyBreakdown,
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// ─── GET /api/tasks/:id ───────────────────────────────────────────────────────
router.get('/:id', async (req, res) => {
  try {
    const task = await Task.findOne({ _id: req.params.id, userId: req.user._id });
    if (!task) return res.status(404).json({ message: 'Task not found' });
    res.json(task);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// ─── POST /api/tasks ──────────────────────────────────────────────────────────
router.post('/', async (req, res) => {
  try {
    const { title, subject, deadline, difficulty, estimatedTime, status } = req.body;

    // Auto-assign energy slot based on user preference
    const energySlot = assignEnergySlot(difficulty, req.user.energyPreference);

    const task = await Task.create({
      userId: req.user._id,
      title,
      subject,
      deadline,
      difficulty,
      estimatedTime,
      status: status || 'pending',
      energySlot,
    });

    res.status(201).json(task);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// ─── PUT /api/tasks/:id ───────────────────────────────────────────────────────
router.put('/:id', async (req, res) => {
  try {
    const task = await Task.findOne({ _id: req.params.id, userId: req.user._id });
    if (!task) return res.status(404).json({ message: 'Task not found' });

    const { title, subject, deadline, difficulty, estimatedTime, status } = req.body;

    if (title !== undefined)         task.title = title;
    if (subject !== undefined)       task.subject = subject;
    if (deadline !== undefined)      task.deadline = deadline;
    if (estimatedTime !== undefined) task.estimatedTime = estimatedTime;
    if (status !== undefined)        task.status = status;

    // Re-calculate energy slot if difficulty changed
    if (difficulty !== undefined) {
      task.difficulty = difficulty;
      task.energySlot = assignEnergySlot(difficulty, req.user.energyPreference);
    }

    await task.save();
    res.json(task);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// ─── DELETE /api/tasks/:id ────────────────────────────────────────────────────
router.delete('/:id', async (req, res) => {
  try {
    const task = await Task.findOneAndDelete({ _id: req.params.id, userId: req.user._id });
    if (!task) return res.status(404).json({ message: 'Task not found' });
    res.json({ message: 'Task deleted successfully' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
