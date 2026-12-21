# Coffee Rating

A full-stack coffee voting web application where users can browse six coffees and vote for their favourites as many times as they like, with votes stored safely in SQLite so concurrent clicks are never lost.

<!-- Take a screenshot of http://127.0.0.1:5000, save it as screenshot.png in this folder, and uncomment the line below: -->
<!-- ![Screenshot](screenshot.png) -->

## Built with
Python, Flask, SQLite, HTML, CSS, JavaScript (fetch)

## Run it on your computer
Requirements: Python 3.10 or newer.

Windows (PowerShell):
```
python -m venv .venv
.venv\Scripts\python -m pip install -r requirements.txt
.venv\Scripts\python app.py
```
macOS / Linux:
```
python3 -m venv .venv
.venv/bin/python -m pip install -r requirements.txt
.venv/bin/python app.py
```
Open http://127.0.0.1:5000

## API
| Method | Path | What it does |
|---|---|---|
| GET | `/items` | All coffees with their votes, sorted highest votes first |
| POST | `/items/<id>/vote` | Add one vote atomically; returns the updated item, or 404 if the id does not exist |

## How I tested it
Start the server, then run `python check_votes.py` in another terminal:
```
PASS  GET /items answers 200 with a list
PASS  there are 4 to 6 items
PASS  every item has id, name and votes
PASS  POST /items/<id>/vote answers 200
PASS  the vote reply holds the saved count
...sending 100 votes at the same moment
PASS  all 100 fast votes were answered with 200
PASS  all 100 fast votes were counted
PASS  voting for an item that does not exist answers 404

7 passed, 0 failed
```

Restart the server and run `python check_votes.py --after-restart`:
```
PASS  GET /items answers 200 with a list
PASS  the votes are the same after the restart

2 passed, 0 failed
```

## Project structure
```
app.py            Flask server and API routes
schema.sql        SQLite table schema and initial coffee seed data
requirements.txt  Python dependencies (Flask)
static/           index.html, app.js, style.css, icons/
```

## What I learned
- Why "read, add one, write" (`SELECT` then `UPDATE`) causes lost updates when multiple requests arrive at the same time.
- How a single atomic SQL statement (`UPDATE items SET votes = votes + 1 WHERE id = ?`) prevents race conditions in SQLite.
- How to use `cursor.rowcount == 0` to detect missing records and return HTTP `404`.
- How to keep the frontend synced with the server's saved count and prevent XSS by rendering text with `textContent`.

## Credits
Starter files and coffee-cup SVG icons (`static/icons/`) provided by VirtualWorks for internship practice.
