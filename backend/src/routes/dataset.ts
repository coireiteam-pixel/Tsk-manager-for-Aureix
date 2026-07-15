import { Router } from 'express';

const router = Router();

const DATASET_ROWS_URL = 'https://datasets-server.huggingface.co/rows';
const DATASET_NAME = 'SakanaAI/AI-CUDA-Engineer-Archive';
const DATASET_SOURCE = process.env.REALTIME_DATASET_SOURCE || 'local';

type DatasetRow = {
  row?: {
    problem_statement?: string;
    description?: string;
    difficulty?: string;
    category?: string;
  };
};

async function fetchJson<T>(url: string) {
  const response = await fetch(url, {
    signal: AbortSignal.timeout(10000),
  });

  if (!response.ok) {
    throw new Error(`Dataset request failed with ${response.status}`);
  }

  return (await response.json()) as T;
}

function toTask(row: DatasetRow, id: string, rowIndex: number) {
  const item = row.row ?? {};
  const difficulty = item.difficulty?.toLowerCase();

  return {
    id,
    title: item.problem_statement || `Dataset task ${rowIndex + 1}`,
    description: item.problem_statement || item.description || 'No description',
    priority: difficulty === 'hard' ? 'HIGH' : difficulty === 'medium' ? 'MEDIUM' : 'LOW',
    status: 'NOT_STARTED',
    completionPercentage: 0,
    dueDate: null,
    completedAt: null,
    groupId: null,
    createdBy: 'dataset',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    metadata: {
      difficulty: item.difficulty,
      category: item.category,
      source: DATASET_NAME,
      rowIndex,
    },
  };
}

function localRows(page: number, limit: number): DatasetRow[] {
  const now = new Date();
  const teams = ['Backend', 'Frontend', 'QA', 'Design', 'DevOps'];
  const difficulties = ['easy', 'medium', 'hard'];

  return Array.from({ length: limit }, (_, index) => {
    const rowIndex = page * limit + index;
    const team = teams[rowIndex % teams.length];
    const difficulty = difficulties[rowIndex % difficulties.length];

    return {
      row: {
        problem_statement: `${team} realtime dataset task #${rowIndex + 1} generated at ${now.toISOString()}`,
        description: `Live Taskie sample for ${team.toLowerCase()} workflow validation.`,
        difficulty,
        category: team,
      },
    };
  });
}

router.get('/tasks', async (req, res) => {
  try {
    const page = Number(req.query.page ?? 0);
    const limit = Number(req.query.limit ?? 20);
    const normalizedPage = Math.max(page, 0);
    const normalizedLimit = Math.max(limit, 1);
    let rows = localRows(normalizedPage, normalizedLimit);
    let total = 1000;

    if (DATASET_SOURCE === 'huggingface') {
      const params = new URLSearchParams({
        dataset: DATASET_NAME,
        config: 'default',
        split: 'train',
        offset: String(normalizedPage * normalizedLimit),
        length: String(normalizedLimit),
      });
      const data = await fetchJson<{ rows: DatasetRow[]; num_rows_total?: number }>(`${DATASET_ROWS_URL}?${params}`);
      rows = data.rows;
      total = data.num_rows_total ?? rows.length;
    }

    const tasks = rows.map((row, index) => toTask(row, `task-${normalizedPage}-${index}`, index));

    res.json({
      tasks,
      pagination: {
        page: normalizedPage,
        limit: normalizedLimit,
        total,
      },
    });
  } catch (error) {
    res.status(502).json({
      message: 'Failed to fetch realtime dataset tasks',
      error: error instanceof Error ? error.message : 'Unknown error',
    });
  }
});

router.get('/tasks/:id', async (req, res) => {
  try {
    const id = String(req.params.id);
    const [page = '0', index = '0'] = id.split('-').slice(1);
    let row = localRows(Number(page), 20)[Number(index)];

    if (DATASET_SOURCE === 'huggingface') {
      const params = new URLSearchParams({
        dataset: DATASET_NAME,
        config: 'default',
        split: 'train',
        offset: String(Number(page) * 20 + Number(index)),
        length: '1',
      });
      const data = await fetchJson<{ rows: DatasetRow[] }>(`${DATASET_ROWS_URL}?${params}`);
      row = data.rows[0];
    }

    if (!row) {
      return res.status(404).json({ message: 'Dataset task not found' });
    }

    res.json({ task: toTask(row, id, Number(index)) });
  } catch (error) {
    res.status(502).json({
      message: 'Failed to fetch realtime dataset task',
      error: error instanceof Error ? error.message : 'Unknown error',
    });
  }
});

router.get('/info', async (_req, res) => {
  try {
    if (DATASET_SOURCE !== 'huggingface') {
      return res.json({
        name: 'Taskie Local Realtime Dataset',
        description: 'Generated realtime Taskie tasks for login/backend validation.',
        tags: ['taskie', 'realtime', 'local'],
        size: 'dynamic',
        lastModified: new Date().toISOString(),
      });
    }

    const data = await fetchJson<{
      description?: string;
      tags?: string[];
      cardData?: { size?: string };
      lastModified?: string;
    }>(`https://huggingface.co/api/datasets/${DATASET_NAME}`);

    res.json({
      name: DATASET_NAME,
      description: data.description || 'AI CUDA Engineer Archive',
      tags: data.tags || [],
      size: data.cardData?.size || 'Unknown',
      lastModified: data.lastModified,
    });
  } catch (error) {
    res.status(502).json({
      message: 'Failed to fetch realtime dataset info',
      error: error instanceof Error ? error.message : 'Unknown error',
    });
  }
});

export default router;
