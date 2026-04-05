# Life OS — API Reference & Example Requests
# Base URL: http://localhost:3000
# All request bodies use JSON. All responses use JSON.

# ─────────────────────────────────────────────────────────────
# HEALTH CHECK
# ─────────────────────────────────────────────────────────────

GET /health

# Response
{
  "status": "ok",
  "ts": "2025-01-15T10:30:00.000Z"
}


# ─────────────────────────────────────────────────────────────
# 1. CREATE TASK
#    POST /tasks
# ─────────────────────────────────────────────────────────────

curl -X POST http://localhost:3000/tasks \
  -H "Content-Type: application/json" \
  -d '{
    "pillar_id": "<uuid-of-health-pillar>",
    "title": "Run 5km",
    "details": "Morning run at the park",
    "deadline": "2025-01-20T07:00:00.000Z"
  }'

# Minimal (no deadline)
curl -X POST http://localhost:3000/tasks \
  -H "Content-Type: application/json" \
  -d '{
    "pillar_id": "<uuid-of-finance-pillar>",
    "title": "Review monthly budget"
  }'

# Response (201)
{
  "success": true,
  "data": {
    "id": "3f7b1a2c-...",
    "pillar_id": "...",
    "user_id": null,
    "title": "Run 5km",
    "details": "Morning run at the park",
    "deadline": "2025-01-20T07:00:00.000Z",
    "completed": false,
    "created_at": "2025-01-15T10:30:00.000Z",
    "updated_at": "2025-01-15T10:30:00.000Z",
    "deadline_status": "normal"
  }
}


# ─────────────────────────────────────────────────────────────
# 2. GET TASKS BY PILLAR
#    GET /tasks/:pillarId
# ─────────────────────────────────────────────────────────────

curl http://localhost:3000/tasks/<pillar-uuid>

# Response (200)
{
  "success": true,
  "data": [
    {
      "id": "3f7b1a2c-...",
      "pillar_id": "...",
      "title": "Run 5km",
      "details": "Morning run at the park",
      "deadline": "2025-01-20T07:00:00.000Z",
      "completed": false,
      "created_at": "...",
      "updated_at": "...",
      "deadline_status": "normal"
    },
    {
      "id": "9a2c4e6f-...",
      "title": "Review monthly budget",
      "deadline": null,
      "completed": false,
      "deadline_status": "missing_deadline"
    }
  ]
}


# ─────────────────────────────────────────────────────────────
# 3. UPDATE TASK
#    PATCH /tasks/:id
# ─────────────────────────────────────────────────────────────

# Mark complete
curl -X PATCH http://localhost:3000/tasks/<task-uuid> \
  -H "Content-Type: application/json" \
  -d '{ "completed": true }'

# Edit title and deadline
curl -X PATCH http://localhost:3000/tasks/<task-uuid> \
  -H "Content-Type: application/json" \
  -d '{
    "title": "Run 10km",
    "deadline": "2025-01-21T06:00:00.000Z"
  }'

# Remove deadline (set to null)
curl -X PATCH http://localhost:3000/tasks/<task-uuid> \
  -H "Content-Type: application/json" \
  -d '{ "deadline": null }'

# Response (200)
{
  "success": true,
  "data": {
    "id": "3f7b1a2c-...",
    "title": "Run 10km",
    "completed": false,
    "deadline": "2025-01-21T06:00:00.000Z",
    "deadline_status": "normal",
    "updated_at": "2025-01-15T11:00:00.000Z"
  }
}


# ─────────────────────────────────────────────────────────────
# 4. DELETE TASK
#    DELETE /tasks/:id
# ─────────────────────────────────────────────────────────────

curl -X DELETE http://localhost:3000/tasks/<task-uuid>

# Response (200)
{
  "success": true,
  "data": { "deleted": true }
}


# ─────────────────────────────────────────────────────────────
# 5. DASHBOARD
#    GET /dashboard
# ─────────────────────────────────────────────────────────────

curl http://localhost:3000/dashboard

# Response (200)
{
  "success": true,
  "data": [
    {
      "pillar_id": "uuid-spirit",
      "pillar_name": "Spirit",
      "pillar_color": "#A78BFA",
      "order_index": 1,
      "total_tasks": 4,
      "completed_tasks": 2,
      "progress": 0.5,
      "nearest_deadline": "2025-01-15T18:00:00.000Z",
      "deadline_status": "deadline_soon"
    },
    {
      "pillar_id": "uuid-finance",
      "pillar_name": "Finance",
      "pillar_color": "#34D399",
      "order_index": 2,
      "total_tasks": 3,
      "completed_tasks": 3,
      "progress": 1.0,
      "nearest_deadline": null,
      "deadline_status": "missing_deadline"
    },
    {
      "pillar_id": "uuid-family",
      "pillar_name": "Family",
      "pillar_color": "#F472B6",
      "order_index": 3,
      "total_tasks": 0,
      "completed_tasks": 0,
      "progress": 0,
      "nearest_deadline": null,
      "deadline_status": "missing_deadline"
    },
    {
      "pillar_id": "uuid-career",
      "pillar_name": "Career",
      "pillar_color": "#60A5FA",
      "order_index": 4,
      "total_tasks": 5,
      "completed_tasks": 1,
      "progress": 0.2,
      "nearest_deadline": "2025-01-10T09:00:00.000Z",
      "deadline_status": "deadline_missed"
    },
    {
      "pillar_id": "uuid-health",
      "pillar_name": "Health",
      "pillar_color": "#FB923C",
      "order_index": 5,
      "total_tasks": 6,
      "completed_tasks": 4,
      "progress": 0.6667,
      "nearest_deadline": "2025-01-25T00:00:00.000Z",
      "deadline_status": "normal"
    }
  ]
}


# ─────────────────────────────────────────────────────────────
# DEADLINE STATUS VALUES (computed, never stored)
# ─────────────────────────────────────────────────────────────
#
#   "missing_deadline"  — task has no deadline
#   "deadline_missed"   — deadline < now
#   "deadline_soon"     — deadline within next 6 hours
#   "normal"            — deadline is in the future (> 6h away)
#
# ─────────────────────────────────────────────────────────────


# ─────────────────────────────────────────────────────────────
# FETCH EXAMPLES (JavaScript)
# ─────────────────────────────────────────────────────────────

const BASE = 'http://localhost:3000';

// Create task
const res = await fetch(`${BASE}/tasks`, {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    pillar_id: '<pillar-uuid>',
    title: 'Run 5km',
    deadline: '2025-01-20T07:00:00.000Z',
  }),
});
const { data: task } = await res.json();

// Dashboard
const dash = await fetch(`${BASE}/dashboard`).then(r => r.json());

// Mark complete
await fetch(`${BASE}/tasks/${task.id}`, {
  method: 'PATCH',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ completed: true }),
});

// Delete
await fetch(`${BASE}/tasks/${task.id}`, { method: 'DELETE' });
