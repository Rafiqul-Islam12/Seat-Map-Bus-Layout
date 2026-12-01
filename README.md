# Group 3 — Seat Map & Bus Layout Configuration
**CoU Bus Seat Allocation System**

এই module টা Transport Office কে প্রতিটা bus এর seat layout একবার বানিয়ে রাখার সুযোগ দেয়। সেই layout পরে একই রকম অন্য bus এ আর সব trip এ ব্যবহার করা যায়।
Group 4 (Booking) আর Group 10 (Live Occupancy) আমাদের বানানো seat map এর উপরেই কাজ করবে।

**Stack:** React (CDN) + Node.js (শুধু built-in module, কোনো `npm install` লাগবে না)

---

## আমরা যা করেছি (SRS অনুযায়ী)

| FR | Feature | কোথায় দেখা যাবে |
|---|---|---|
| FR-G3-01 | Rows × columns দিয়ে নতুন seat map তৈরি | Create / Edit |
| FR-G3-02 | Seat কে General / Staff / Women / Out of Service করা | Create / Edit |
| FR-G3-03 | Template save করে একসাথে অনেক bus এ apply | Apply Template |
| FR-G3-04 | Booking থাকলে seat map edit করা যাবে না | Edit → Save (Group 4 এর check) |
| FR-G3-05 | Trip এ ব্যবহার হলে seat map delete করা যাবে না | Seat Maps → Delete |
| FR-G3-06 | Aisle, driver আর door সহ bus এর layout দেখানো | সব page এ |
| FR-G3-07 | শুধু একটা trip এর জন্য একটা seat Out of Service | Trip Override |
| FR-G3-08 | শুরুতে ৫টা template: Student Red Bus-01, Student Red Bus-02, Student Blue Bus, Teacher Bus, Staff Bus | Bus Layouts |

> বাংলাদেশের bus এর মতো **সামনের door বাম পাশে আর driver ডান পাশে**। Blue Bus আর Staff Bus এ পেছনেও door আছে।

---

## Screenshots

### 1. Bus Layouts: সব bus এর seat layout
- **Student Red Bus-01:** 2x2, 40 seat (Red bus এ পেছনে door নেই)
- **Student Red Bus-02:** বামে 2, ডানে 3; 50 seat
- **Student Blue Bus:** 2x2, পেছনে door; 38 seat
- **Teacher Bus:** mini bus (2 + 1); 21 seat
- **Staff Bus:** 2x2, সব seat Staff, পেছনে door; 38 seat

সব bus এর সামনে বাম পাশে door আর ডান পাশে driver। Blue Bus আর Staff Bus এ শেষের আগের row এর বাম পাশের 2টা seat বাদ দিয়ে সেখানে পেছনের door রাখা হয়েছে।
![Bus Layouts](screenshots/1-bus-layouts.png)

### 2. Seat সাজানো (Create / Edit)
Tool বেছে নিয়ে seat এ click করলে সেটা Women, Staff বা Out of Service হয়ে যায় (FR-G3-01, FR-G3-02)।
![Editor](screenshots/4-editor.png)

### 3. Trip এর জন্য seat Out of Service
৮টার trip এ C5 (Seat damaged) আর A8 (Window damaged) Out of Service করা হয়েছে। মূল template বদলায়নি (FR-G3-07)।
![Trip Override](screenshots/6-trip-override.png)

---

## কীভাবে চালাবেন (VS Code)

```bash
cd grp3
node server.js
```
তারপর browser এ খুলুন **http://localhost:3003**

- Node.js 18 বা তার নতুন version লাগবে, আর page লোড হতে internet লাগবে (React CDN থেকে আসে)।
- Data memory তে থাকে। Server restart করলে আবার শুরুর ৫টা template এ ফিরে যায়।

---

## Folder structure: ৬টা file, ৬ জন member

```
grp3/
├── seatData.js          Member 1 · Data layer + ৫টা template
├── seatMapService.js    Member 2 · Business logic
├── server.js            Member 3 · REST API
├── SeatMapView.jsx      Member 4 · Bus layout component
├── SeatMapEditor.jsx    Member 5 · Create / Edit page
├── index.html           Member 6 · Main app (Layouts, List, Apply, Override)
├── README.md
└── screenshots/
```

| Member | File | দায়িত্ব |
|---|---|---|
| 1 | `seatData.js` | Seat map কীভাবে store হবে (grid of cells), ৫টা শুরুর template, sample bus/trip |
| 2 | `seatMapService.js` | Create, edit, delete, template apply, trip override, আর edit/delete এর আগের check |
| 3 | `server.js` | সব API route, error handling, CORS (যাতে অন্য group call করতে পারে) |
| 4 | `SeatMapView.jsx` | Bus এর ছবি: seat, aisle, door, driver, color, legend। অন্য group ও এটা ব্যবহার করবে |
| 5 | `SeatMapEditor.jsx` | নতুন seat map form আর click করে edit করার page |
| 6 | `index.html` | Main app: Bus Layouts, Seat Maps list, Apply Template, Trip Override |

**Data কীভাবে রাখা:** প্রতিটা seat map একটা grid। প্রতিটা cell এর একটা `type` থাকে (`SEAT`, `AISLE`, `DRIVER`, `DOOR`, `EMPTY`)। Seat হলে তার একটা `category` থাকে (`GENERAL`, `STAFF`, `WOMEN`, `OUT_OF_SERVICE`)।

---

## অন্য Group এর জন্য

### API (Base URL: `http://localhost:3003`)
| Method | URL | কাজ |
|---|---|---|
| GET | `/api/seat-maps` | সব seat map |
| GET | `/api/seat-maps/:id` | একটা seat map, সব cell সহ |
| POST | `/api/seat-maps` | Create `{name, rows, cols, aisleCol, isTemplate}` |
| PUT | `/api/seat-maps/:id` | Edit `{name, isTemplate, cells:[{id,type,category}]}` |
| DELETE | `/api/seat-maps/:id` | Delete |
| POST | `/api/seat-maps/:id/apply` | Template apply `{busIds:[1,2]}` |
| GET | `/api/buses/:id/seat-map` | একটা bus এর seat map |
| GET | **`/api/trips/:id/seat-map`** | ★ **Group 4 / 10:** trip এর final seat map (override সহ) |
| POST | `/api/trips/:id/overrides` | Seat Out of Service `{cellId, reason}` |
| DELETE | `/api/trips/:id/overrides/:cellId` | আবার available |

Response এর উদাহরণ (`GET /api/trips/101/seat-map`):
```json
{
  "tripId": 101, "seatMapId": 1, "rows": 11, "cols": 5, "totalSeats": 40,
  "cells": [
    { "id": 1,  "row": 0, "col": 0, "type": "DOOR" },
    { "id": 5,  "row": 0, "col": 4, "type": "DRIVER" },
    { "id": 6,  "row": 1, "col": 0, "type": "SEAT", "label": "A1", "category": "WOMEN" },
    { "id": 8,  "row": 1, "col": 2, "type": "AISLE" },
    { "id": 29, "row": 5, "col": 3, "type": "SEAT", "label": "C5", "category": "OUT_OF_SERVICE", "overridden": true, "reason": "Seat damaged" }
  ]
}
```
Booking করার সময় **`cell.id` কে `seatId`** হিসেবে ব্যবহার করবেন।

### Reusable component: `<SeatMapView>`
```jsx
<SeatMapView
  map={tripSeatMap}                                   // উপরের API এর response
  onCellClick={(cell) => selectSeat(cell)}            // seat select
  selectedId={selectedSeatId}
  statusColor={(cell) => booked.includes(cell.id) ? "#ef4444" : null}  // Booked = লাল
/>
```

### যে কাজগুলো অন্য group করবে
| Group | কাজ | কোথায় যুক্ত হবে |
|---|---|---|
| Group 4 (Booking) | `hasConfirmedBookings(seatMapId)`: booking থাকলে `true` return করবে | `seatMapService.js` এর stub (FR-G3-04) |
| Group 2 (Trip) | `isUsedByActiveTrip(seatMapId)`: আসল trip data থেকে | `seatMapService.js` এর stub (FR-G3-05) |
| Group 2 | আসল Bus / Trip data | এখন `seatData.js` এ sample data আছে |
| Group 1 (Auth) | শুধু Transport Admin যেন edit করতে পারে, সেই role check | `server.js` এর route |
| Group 4 / 10 | Booking / occupancy page এ `<SeatMapView>` আর trip seat-map API ব্যবহার | তাদের নিজের page |

**Scope এর বাইরে রাখা হয়েছে:** Android (batch শুধু React + Node নিয়েছে), আসল database connection (শুধু `seatData.js` বদলালেই হবে), login/role।

---

## GitHub এ push (প্রত্যেক member নিজের file)

```bash
git clone <common-repo-url>
cd <repo>
git checkout -b grp3-<your-name>
git add grp3/<your-file>
git commit -m "Group 3: add <your-file>"
git push origin grp3-<your-name>
# তারপর GitHub এ Pull Request খুলুন
```
Member 6 শেষে `README.md` আর `screenshots/` folder push করবে।
