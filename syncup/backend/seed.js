const mongoose = require('mongoose');
const dotenv = require('dotenv');
const dns = require('dns');
const User = require('./models/User');
const Task = require('./models/Task');

dotenv.config();

dns.setServers(['1.1.1.1', '8.8.8.8']);

const DEMO_USER = {
  name: 'Aarav Demo',
  email: 'demo@syncup.app',
  password: 'Demo123!',
  energyPreference: 'afternoon',
};

const SLOTS = ['morning', 'afternoon', 'night'];

function assignEnergySlot(difficulty, userEnergyPref) {
  const peakIdx = SLOTS.indexOf(userEnergyPref);
  const neutralIdx = (peakIdx + 1) % SLOTS.length;
  const lowIdx = (peakIdx + 2) % SLOTS.length;

  switch (difficulty) {
    case 'high':
      return SLOTS[peakIdx];
    case 'medium':
      return SLOTS[neutralIdx];
    case 'low':
      return SLOTS[lowIdx];
    default:
      return SLOTS[peakIdx];
  }
}

function withTime(date, hours, minutes = 0) {
  const next = new Date(date);
  next.setHours(hours, minutes, 0, 0);
  return next;
}

function addDays(date, days) {
  const next = new Date(date);
  next.setDate(next.getDate() + days);
  return next;
}

function buildDemoTasks(userId, energyPreference) {
  const now = new Date();
  const today = withTime(now, 0, 0);

  const tasks = [
    {
      title: 'Finalize operating systems revision deck',
      subject: 'Operating Systems',
      deadline: withTime(addDays(today, -1), 20, 0),
      difficulty: 'high',
      estimatedTime: 3.5,
      status: 'inprogress',
      createdAt: withTime(addDays(today, -4), 18, 0),
      updatedAt: withTime(addDays(today, -1), 19, 15),
    },
    {
      title: 'Submit DBMS normalization worksheet',
      subject: 'DBMS',
      deadline: withTime(today, 10, 30),
      difficulty: 'medium',
      estimatedTime: 2,
      status: 'pending',
      createdAt: withTime(addDays(today, -2), 9, 0),
      updatedAt: withTime(addDays(today, -2), 9, 0),
    },
    {
      title: 'Practice aptitude set for internship test',
      subject: 'Placement Prep',
      deadline: withTime(today, 17, 0),
      difficulty: 'low',
      estimatedTime: 1,
      status: 'pending',
      createdAt: withTime(addDays(today, -1), 16, 0),
      updatedAt: withTime(addDays(today, -1), 16, 0),
    },
    {
      title: 'Record ML project demo walkthrough',
      subject: 'Machine Learning',
      deadline: withTime(addDays(today, 1), 15, 0),
      difficulty: 'high',
      estimatedTime: 4,
      status: 'pending',
      createdAt: withTime(addDays(today, -3), 13, 0),
      updatedAt: withTime(addDays(today, -3), 13, 0),
    },
    {
      title: 'Review computer networks quiz mistakes',
      subject: 'Computer Networks',
      deadline: withTime(addDays(today, 1), 21, 0),
      difficulty: 'medium',
      estimatedTime: 1.5,
      status: 'inprogress',
      createdAt: withTime(addDays(today, -2), 11, 30),
      updatedAt: withTime(today, 12, 45),
    },
    {
      title: 'Organize formula sheet for digital logic',
      subject: 'Digital Logic',
      deadline: withTime(addDays(today, 2), 9, 0),
      difficulty: 'low',
      estimatedTime: 0.5,
      status: 'pending',
      createdAt: withTime(addDays(today, -1), 14, 20),
      updatedAt: withTime(addDays(today, -1), 14, 20),
    },
    {
      title: 'Prepare viva answers for software engineering',
      subject: 'Software Engineering',
      deadline: withTime(addDays(today, 3), 14, 0),
      difficulty: 'high',
      estimatedTime: 2.5,
      status: 'pending',
      createdAt: withTime(today, 8, 0),
      updatedAt: withTime(today, 8, 0),
    },
    {
      title: 'Clean up notes and upload to drive',
      subject: 'Study Admin',
      deadline: withTime(addDays(today, 4), 18, 30),
      difficulty: 'low',
      estimatedTime: 1,
      status: 'pending',
      createdAt: withTime(today, 9, 30),
      updatedAt: withTime(today, 9, 30),
    },
    {
      title: 'Finish DSA greedy algorithms assignment',
      subject: 'DSA',
      deadline: withTime(addDays(today, -6), 18, 0),
      difficulty: 'high',
      estimatedTime: 3,
      status: 'completed',
      createdAt: withTime(addDays(today, -8), 15, 0),
      updatedAt: withTime(addDays(today, -6), 20, 10),
    },
    {
      title: 'Complete React hooks mini project',
      subject: 'Web Development',
      deadline: withTime(addDays(today, -5), 22, 0),
      difficulty: 'medium',
      estimatedTime: 2.5,
      status: 'completed',
      createdAt: withTime(addDays(today, -7), 17, 0),
      updatedAt: withTime(addDays(today, -5), 21, 25),
    },
    {
      title: 'Revise probability short notes',
      subject: 'Mathematics',
      deadline: withTime(addDays(today, -4), 8, 30),
      difficulty: 'low',
      estimatedTime: 1.5,
      status: 'completed',
      createdAt: withTime(addDays(today, -5), 10, 0),
      updatedAt: withTime(addDays(today, -4), 8, 10),
    },
    {
      title: 'Solve previous year compiler design paper',
      subject: 'Compiler Design',
      deadline: withTime(addDays(today, -3), 16, 0),
      difficulty: 'high',
      estimatedTime: 3,
      status: 'completed',
      createdAt: withTime(addDays(today, -4), 12, 0),
      updatedAt: withTime(addDays(today, -3), 18, 40),
    },
    {
      title: 'Polish resume bullets for hackathon applications',
      subject: 'Career',
      deadline: withTime(addDays(today, -2), 19, 0),
      difficulty: 'medium',
      estimatedTime: 1,
      status: 'completed',
      createdAt: withTime(addDays(today, -3), 18, 0),
      updatedAt: withTime(addDays(today, -2), 19, 5),
    },
    {
      title: 'Watch discrete math lecture recap',
      subject: 'Discrete Mathematics',
      deadline: withTime(addDays(today, -1), 13, 0),
      difficulty: 'low',
      estimatedTime: 1,
      status: 'completed',
      createdAt: withTime(addDays(today, -2), 8, 30),
      updatedAt: withTime(addDays(today, -1), 13, 20),
    },
    {
      title: 'Refactor backend auth middleware for mini project',
      subject: 'Backend Development',
      deadline: withTime(today, 22, 0),
      difficulty: 'high',
      estimatedTime: 2,
      status: 'completed',
      createdAt: withTime(addDays(today, -1), 20, 0),
      updatedAt: withTime(today, 11, 40),
    },
  ];

  return tasks.map((task) => ({
    userId,
    ...task,
    energySlot: assignEnergySlot(task.difficulty, energyPreference),
  }));
}

async function seed() {
  if (!process.env.MONGO_URI) {
    throw new Error('MONGO_URI is missing from the backend .env file');
  }

  await mongoose.connect(process.env.MONGO_URI);

  let user = await User.findOne({ email: DEMO_USER.email }).select('+password');

  if (!user) {
    user = new User(DEMO_USER);
  } else {
    user.name = DEMO_USER.name;
    user.email = DEMO_USER.email;
    user.password = DEMO_USER.password;
    user.energyPreference = DEMO_USER.energyPreference;
  }

  await user.save();

  await Task.deleteMany({ userId: user._id });
  const demoTasks = buildDemoTasks(user._id, user.energyPreference);
  await Task.collection.insertMany(demoTasks);

  console.log('Seed complete.');
  console.log(`Demo login email: ${DEMO_USER.email}`);
  console.log(`Demo login password: ${DEMO_USER.password}`);
  console.log(`Inserted ${demoTasks.length} tasks for ${user.name}.`);
}

seed()
  .catch((error) => {
    console.error('Seed failed:', error.message);
    process.exitCode = 1;
  })
  .finally(async () => {
    await mongoose.disconnect();
  });
