# MT2-LABEXAM: Neighbourhood Grocery Store Application

**Full Stack Development: Web Designing Workshop-3, Semester 3**  
**Technology:** Node.js (ES Modules), Express.js, MongoDB

---

## Project Structure

```text
MT2-LABEXAM/
|-- package.json
|-- .gitignore
|-- README.md
|-- expressApp.js
|-- grocery.mongodb.js
|-- screenshots/
```

---

## Setup & Installation

1. Clone the repository and enter the project folder:
   ```bash
   git clone https://github.com/pranavrastogi95-maker/MT2-LABEXAM.git
   cd MT2-LABEXAM
   ```
2. Install dependencies:
   ```bash
   npm install
   ```

---

## Part A: Express.js REST API (`expressApp.js`)

### Run Steps

Start the Express server on port `4000`:

```bash
node expressApp.js
```

Expected console output:

```text
Express Server running at http://localhost:4000
```

### Endpoints

#### HTML Routes
| Method | Endpoint | Description | Status |
| --- | --- | --- | --- |
| `GET` | `/` | Store welcome HTML page | `200` |
| `GET` | `/timings` | Store name and opening hours HTML page | `200` |

#### JSON Item Routes
| Method | Endpoint | Description | Status Codes |
| --- | --- | --- | --- |
| `GET` | `/items` | Get all grocery items | `200` |
| `GET` | `/items/low-stock` | Get items with `stock < 10` | `200` |
| `GET` | `/items/:id` | Get a single item by `id` | `200`, `404` |
| `POST` | `/items` | Add a new item (validates required fields, positive `price`, unique `id`) | `201`, `400`, `409` |
| `PUT` | `/items/:id` | Update item details without changing `id` | `200`, `400`, `404` |
| `DELETE` | `/items/:id` | Delete an item by `id` | `200`, `404` |

#### Error Handling
- Unknown routes return `404` with `{ "message": "Route not found" }`.
- Malformed JSON in request body returns `400` with `{ "message": "Invalid JSON in request body" }`.
- Unexpected server errors return `500` with `{ "message": "Internal server error" }`.

#### Sample `POST /items` Request & Response

Request (`Body -> raw -> JSON`):
```json
{
  "id": 4,
  "name": "Mustard Oil",
  "category": "Staples",
  "unit": "1 litre",
  "price": 150,
  "stock": 20
}
```

Response (`201 Created`):
```json
{
  "message": "Item added successfully",
  "item": {
    "id": 4,
    "name": "Mustard Oil",
    "category": "Staples",
    "unit": "1 litre",
    "price": 150,
    "stock": 20
  }
}
```

---

## Part B: MongoDB Queries (`grocery.mongodb.js`)

### Run Steps

Ensure MongoDB is running locally on `mongodb://localhost:27017`, then run:

```bash
mongosh grocery.mongodb.js
```

### Queries Included
- **Setup**: Switches to `groceryDB`, resets `items`, and inserts the 6 initial grocery records.
- **Q5 (New item)**: Inserts Dairy item `id: 7` (`"Paneer"`, `200 g`, price `85`, stock `20`) and displays all `Dairy` items.
- **Q6 (Price search)**: Displays only `name` and `price` of items priced between `50` and `130` (inclusive).
- **Q7 (Available groceries)**: Lists `Grains` and `Staples` items with `stock >= 1`, sorted by `price` ascending.
- **Q8 (Price revision)**: Increases `price` of all `Dairy` items by `3` (`$inc`) and adds tag `"fresh"` to item `id: 4` without duplicates (`$addToSet`).
- **Q9 (End-of-day stock update)**: Executes a single ordered `bulkWrite()` to insert `id: 8`, decrement `id: 1` stock by `5`, upsert `id: 50` with `price: 99`, and delete all items with `stock: 0`.

---

## Verification Screenshots

Screenshots of the running server, HTML responses, API GET/POST/PUT/DELETE requests, error response, and MongoDB query outputs are stored in the [`screenshots/`](./screenshots) directory.
