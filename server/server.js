import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';
import swaggerUi from 'swagger-ui-express';
import swaggerJsdoc from 'swagger-jsdoc';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;
const JWT_SECRET = process.env.JWT_SECRET || 'dev-secret';

app.use(cors());
app.use(express.json());

const users = [
  {
    id: 'u1',
    name: 'Alicia Reed',
    email: 'admin@taskie.com',
    password: bcrypt.hashSync('password123', 10),
    role: 'admin',
    phone: '+1 555 0110',
    designation: 'Product Lead',
    department: 'Engineering',
    groupId: 'g1',
    status: 'Active',
    joinedDate: '2023-02-01',
    profilePhoto: 'https://i.pravatar.cc/100?img=32',
  },
  {
    id: 'u2',
    name: 'Marcus Lee',
    email: 'marcus@taskie.com',
    password: bcrypt.hashSync('password123', 10),
    role: 'employee',
    phone: '+1 555 0111',
    designation: 'Frontend Developer',
    department: 'Engineering',
    groupId: 'g2',
    status: 'Active',
    joinedDate: '2024-03-15',
    profilePhoto: 'https://i.pravatar.cc/100?img=12',
  },
  {
    id: 'u3',
    name: 'Sara Kim',
    email: 'sara@taskie.com',
    password: bcrypt.hashSync('password123', 10),
    role: 'employee',
    phone: '+1 555 0112',
    designation: 'QA Engineer',
    department: 'Quality',
    groupId: 'g3',
    status: 'Active',
    joinedDate: '2023-09-20',
    profilePhoto: 'https://i.pravatar.cc/100?img=47',
  },
];

const tasks = [
  {
    id: 't1',
    title: 'API rate limits',
    description: 'Add throttling controls for public endpoints.',
    assignedTo: ['u2'],
    assignedBy: 'u1',
    groupId: 'g1',
    priority: 'High',
    status: 'In Progress',
    completionPercentage: 62,
    startDate: '2026-07-01',
    dueDate: '2026-07-16',
    tags: ['backend', 'security'],
    comments: ['Review PR by Tuesday'],
  },
  {
    id: 't2',
    title: 'Audit log export',
    description: 'Prepare CSV export and scheduled reporting.',
    assignedTo: ['u2', 'u1'],
    assignedBy: 'u1',
    groupId: 'g1',
    priority: 'Medium',
    status: 'Completed',
    completionPercentage: 100,
    startDate: '2026-06-18',
    dueDate: '2026-07-10',
    completedDate: '2026-07-09',
    tags: ['reporting'],
    comments: ['Delivered'],
  },
];

const groups = [
  { id: 'g1', name: 'Backend Team', description: 'Core platform services', members: ['u1', 'u2'], groupLead: 'u1', color: '#ef4444', tasks: ['t1', 't2'] },
  { id: 'g2', name: 'Frontend Team', description: 'Customer experience surfaces', members: ['u2'], groupLead: 'u2', color: '#f59e0b', tasks: [] },
];

const notifications = [
  { id: 'n1', userId: 'u2', message: 'Task assigned: API rate limits', type: 'task_assigned', isRead: false, createdAt: '2026-07-13' },
  { id: 'n2', userId: 'u2', message: 'Deadline reminder for API rate limits', type: 'deadline_near', isRead: false, createdAt: '2026-07-12' },
];

const swaggerSpec = swaggerJsdoc({
  definition: {
    openapi: '3.0.0',
    info: { title: 'Taskie API', version: '1.0.0' },
  },
  apis: ['./server.js'],
});

app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec));

function authenticateToken(req, res, next) {
  const authHeader = req.headers.authorization;
  const token = authHeader && authHeader.split(' ')[1];
  if (!token) return res.status(401).json({ message: 'No token provided' });

  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    req.user = decoded;
    next();
  } catch (error) {
    return res.status(403).json({ message: 'Invalid token' });
  }
}

/**
 * @openapi
 * /api/auth/login:
 *   post:
 *     summary: Login user
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               email:
 *                 type: string
 *               password:
 *                 type: string
 *     responses:
 *       200:
 *         description: Logged in successfully
 */
app.post('/api/auth/login', (req, res) => {
  const { email, password } = req.body;
  const user = users.find((entry) => entry.email === email);
  if (!user || !bcrypt.compareSync(password, user.password)) {
    return res.status(401).json({ message: 'Invalid credentials' });
  }

  const token = jwt.sign({ id: user.id, role: user.role, email: user.email }, JWT_SECRET, { expiresIn: '8h' });
  const { password: _password, ...safeUser } = user;
  return res.json({ token, user: safeUser });
});

/**
 * @openapi
 * /api/auth/me:
 *   get:
 *     summary: Get current user
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Current user profile
 */
app.get('/api/auth/me', authenticateToken, (req, res) => {
  const user = users.find((entry) => entry.id === req.user.id);
  if (!user) return res.status(404).json({ message: 'User not found' });
  const { password: _password, ...safeUser } = user;
  return res.json({ user: safeUser });
});

/**
 * @openapi
 * /api/tasks:
 *   get:
 *     summary: List tasks
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Task list
 */
app.get('/api/tasks', authenticateToken, (req, res) => {
  res.json({ tasks });
});

/**
 * @openapi
 * /api/tasks/{id}:
 *   patch:
 *     summary: Update task
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - name: id
 *         in: path
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Updated task
 */
app.patch('/api/tasks/:id', authenticateToken, (req, res) => {
  const task = tasks.find((entry) => entry.id === req.params.id);
  if (!task) return res.status(404).json({ message: 'Task not found' });
  Object.assign(task, req.body);
  res.json({ task });
});

app.get('/api/groups', authenticateToken, (req, res) => {
  res.json({ groups });
});

app.get('/api/notifications', authenticateToken, (req, res) => {
  res.json({ notifications });
});

app.get('/api/users', authenticateToken, (req, res) => {
  res.json({ users: users.map(({ password, ...rest }) => rest) });
});

app.get('/health', (req, res) => {
  res.json({ status: 'ok' });
});

app.listen(PORT, () => {
  console.log(`Taskie API running on http://localhost:${PORT}`);
  console.log(`Swagger docs on http://localhost:${PORT}/api-docs`);
});
