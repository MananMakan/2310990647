# Stage 1: Notification System API Design

## 📌 Overview

The system is designed to provide real-time notifications to students for:

* Placements
* Events
* Results

It ensures scalability, real-time delivery, and efficient filtering of notifications.

---

## 🔹 Core Actions

The system supports the following actions:

1. Fetch all notifications for a student
2. Fetch unread notifications
3. Mark notification as read
4. Send notification (admin action)
5. Filter notifications by type
6. Real-time notification delivery

---

## 🔹 API Endpoints

### 1. Get All Notifications

**Endpoint:**
GET /api/notifications

**Headers:**
Authorization: Bearer <token>

**Query Params:**

* page (optional)
* limit (optional)
* notification_type (Event | Result | Placement)

**Response:**

```json
{
  "notifications": [
    {
      "id": "123",
      "type": "Placement",
      "message": "Company hiring",
      "isRead": false,
      "createdAt": "2026-05-05T10:00:00Z"
    }
  ]
}
```

---

### 2. Get Unread Notifications

**Endpoint:**
GET /api/notifications/unread

**Headers:**
Authorization: Bearer <token>

**Response:**

```json
{
  "notifications": [
    {
      "id": "123",
      "type": "Event",
      "message": "Hackathon",
      "isRead": false
    }
  ]
}
```

---

### 3. Mark Notification as Read

**Endpoint:**
PATCH /api/notifications/:id/read

**Headers:**
Authorization: Bearer <token>

**Response:**

```json
{
  "message": "Notification marked as read"
}
```

---

### 4. Send Notification (Admin)

**Endpoint:**
POST /api/notifications

**Headers:**
Authorization: Bearer <token>

**Request Body:**

```json
{
  "studentId": "1042",
  "type": "Placement",
  "message": "Amazon hiring"
}
```

**Response:**

```json
{
  "message": "Notification sent successfully"
}
```

---

## 🔹 Real-Time Notification Mechanism

To ensure real-time updates:

* Use WebSockets (e.g., Socket.IO)
* Server pushes notifications instantly to connected clients
* If WebSocket fails, fallback to polling every 10 seconds

---

## 🔹 High-Level Architecture

Frontend (React)
⬇
Backend API (Node.js)
⬇
Database (to be defined in Stage 2)
⬇
Real-time communication (WebSocket)

---

## 🔹 Notes

* All endpoints are protected using Bearer Token authentication
* Pagination is used to improve performance
* Filtering helps improve user experience
* System is designed to scale with increasing users

## Stage 2: Database Design and Scalability

### 📌 Database Choice

We choose a **Relational Database (PostgreSQL/MySQL)**.

### ✅ Why SQL?

* Structured data (students, notifications)
* Strong consistency
* Easy querying (filters, unread, sorting)
* Already assumed in later stages

---

### 🗄️ Database Schema

#### Table: Students

| Column | Type     |
| ------ | -------- |
| id     | INT (PK) |
| name   | VARCHAR  |
| email  | VARCHAR  |

---

#### Table: Notifications

| Column    | Type      |
| --------- | --------- |
| id        | UUID (PK) |
| studentID | INT (FK)  |
| type      | ENUM      |
| message   | TEXT      |
| isRead    | BOOLEAN   |
| createdAt | TIMESTAMP |

---

### ⚠️ Problems at Scale

As data grows (millions of notifications):

1. Queries become slow
2. Database load increases
3. Sorting + filtering becomes expensive
4. Frequent reads overwhelm DB

---

### 🚀 Solutions

1. **Indexing**

   * Index on `studentID`, `isRead`, `createdAt`

2. **Pagination**

   * Fetch limited records (limit, page)

3. **Caching (Redis)**

   * Store frequently accessed notifications

4. **Database Partitioning**

   * Split data by studentID or date

---

### 🧾 Sample Queries

#### 1. Fetch all notifications

```sql
SELECT * FROM notifications
WHERE studentID = 1042
ORDER BY createdAt DESC
LIMIT 10 OFFSET 0;
```

---

#### 2. Fetch unread notifications

```sql
SELECT * FROM notifications
WHERE studentID = 1042 AND isRead = false;
```

---

#### 3. Mark as read

```sql
UPDATE notifications
SET isRead = true
WHERE id = '123';
```

---

#### 4. Insert notification

```sql
INSERT INTO notifications (id, studentID, type, message, isRead, createdAt)
VALUES ('uuid', 1042, 'Placement', 'Amazon hiring', false, NOW());
```
## Stage 3: Query Optimization and Indexing

### 📌 Given Query

```sql
SELECT * FROM notifications
WHERE studentID = 1042 AND isRead = false
ORDER BY createdAt ASC;
```

---

### ✅ Is the query correct?

Yes, the query is logically correct. It fetches unread notifications of a student and sorts them by creation time.

---

### ⚠️ Why is it slow?

1. **Large Dataset**
   The table contains millions of records.

2. **No Proper Indexing**
   Filtering on `studentID` and `isRead` without indexes causes full table scan.

3. **Sorting Cost**
   `ORDER BY createdAt` requires sorting large data.

4. **SELECT ***
   Fetching all columns increases I/O cost.

---

### 🚀 Optimizations

1. **Add Composite Index**

```sql
CREATE INDEX idx_notifications_student_read_created
ON notifications (studentID, isRead, createdAt);
```

---

2. **Avoid SELECT ***

```sql
SELECT id, type, message, createdAt
FROM notifications
WHERE studentID = 1042 AND isRead = false
ORDER BY createdAt ASC;
```

---

3. **Add Pagination**

```sql
LIMIT 20 OFFSET 0;
```

---

### ❌ Should we index every column?

No, this is not effective.

* Indexes increase storage cost
* Slow down INSERT/UPDATE operations
* Only frequently queried columns should be indexed

---

### 🧾 Query: Placement Notifications in Last 7 Days

```sql
SELECT DISTINCT studentID
FROM notifications
WHERE notificationType = 'Placement'
AND createdAt >= NOW() - INTERVAL 7 DAY;
```

---

### ⚡ Computation Cost

* Without index → O(n) (full table scan)
* With index → O(log n) (efficient lookup)


## Stage 4: Performance Optimization and Scaling

### 📌 Problem

Currently, notifications are fetched from the database on every page load.
With a large number of users, this results in high database load and slow response times.

---

### 🚀 Solutions

#### 1. Caching (Redis)

* Store frequently accessed notifications in cache
* Reduce repeated database queries

**Advantages:**

* Faster response time
* Reduces DB load

**Trade-offs:**

* Cache invalidation complexity
* Slight memory overhead

---

#### 2. Pagination

* Load notifications in chunks (e.g., 10–20 at a time)

**Advantages:**

* Reduces data transfer
* Improves UI performance

**Trade-offs:**

* Requires multiple API calls for full data

---

#### 3. Lazy Loading / Infinite Scroll

* Load data only when user scrolls

**Advantages:**

* Better user experience
* Lower initial load time

**Trade-offs:**

* Slightly complex frontend logic

---

#### 4. Real-Time Updates (WebSockets)

* Push notifications instead of fetching repeatedly

**Advantages:**

* No repeated polling
* Real-time user experience

**Trade-offs:**

* Requires persistent connections
* More complex implementation

---

#### 5. Background Sync / Polling Optimization

* Fetch updates every few seconds instead of every load

**Advantages:**

* Controlled API usage

**Trade-offs:**

* Slight delay in updates

---

### ✅ Final Approach

A combination of:

* Caching (Redis)
* Pagination
* WebSockets for real-time updates

This ensures scalability, performance, and good user experience.
