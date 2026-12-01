// =====================================================================
// File 1: seatData.js  —  Member 1 (Data Layer)
// FR-G3-08: starting templates — Student Red Bus-01, Student Red Bus-02,
//           Student Blue Bus, Teacher Bus, Staff Bus
// =====================================================================

const CELL_TYPES = ["SEAT", "AISLE", "DRIVER", "DOOR", "EMPTY"];
const CATEGORIES = ["GENERAL", "STAFF", "WOMEN", "OUT_OF_SERVICE"];

let nextSeatMapId = 1;
let nextCellId = 1;

function buildCells(seatRows, pattern, categoryFn, rearDoor) {
  const rearDoorRow = rearDoor ? seatRows - 1 : -1;
  const aisleCol = pattern.indexOf("_");
  const cols = pattern.length;
  const cells = [];

  for (let c = 0; c < cols; c++) {
    let type = "EMPTY";
    if (c === 0) type = "DOOR";
    if (c === cols - 1) type = "DRIVER";
    cells.push({ id: nextCellId++, row: 0, col: c, type });
  }

  for (let r = 1; r <= seatRows; r++) {
    for (let c = 0; c < cols; c++) {
      if (pattern[c] === "_") {
        cells.push({ id: nextCellId++, row: r, col: c, type: "AISLE" });
      } else if (r === rearDoorRow && c < aisleCol) {
        cells.push({ id: nextCellId++, row: r, col: c, type: c === 0 ? "DOOR" : "EMPTY" });
      } else {
        const category = categoryFn ? categoryFn(r, c) : "GENERAL";
        cells.push({ id: nextCellId++, row: r, col: c, type: "SEAT", category });
      }
    }
  }
  return { rows: seatRows + 1, cols, cells };
}

function makeTemplate({ name, busColor, seatRows, pattern, categoryFn, rearDoor }) {
  const layout = buildCells(seatRows, pattern, categoryFn, rearDoor);
  return { id: nextSeatMapId++, name, busColor, isTemplate: true, ...layout };
}

const womenFront = (r, c) => (r <= 2 && c <= 1 ? "WOMEN" : "GENERAL");

const seatMaps = [
  makeTemplate({ name: "Student Red Bus-01", busColor: "RED", seatRows: 10, pattern: "SS_SS", categoryFn: womenFront }),
  makeTemplate({ name: "Student Red Bus-02", busColor: "RED", seatRows: 10, pattern: "SS_SSS", categoryFn: womenFront }),
  makeTemplate({ name: "Student Blue Bus", busColor: "BLUE", seatRows: 10, pattern: "SS_SS", categoryFn: womenFront, rearDoor: true }),
  makeTemplate({ name: "Teacher Bus", busColor: "OTHER", seatRows: 7, pattern: "SS_S" }),
  makeTemplate({ name: "Staff Bus", busColor: "OTHER", seatRows: 10, pattern: "SS_SS", categoryFn: () => "STAFF", rearDoor: true }),
];

// key = busId, value = seatMapId
const busSeatMaps = { 1: 1, 2: 2, 3: 3, 5: 4, 6: 5 };

const tripOverrides = [];

const sampleBuses = [
  { id: 1, name: "CoU Red-01" },
  { id: 2, name: "CoU Red-02" },
  { id: 3, name: "CoU Blue-01" },
  { id: 4, name: "CoU Blue-02" },
  { id: 5, name: "CoU Teacher-01" },
  { id: 6, name: "CoU Staff-01" },
];

const sampleTrips = [
  { id: 101, busId: 1, title: "Campus → Kandirpar · 8:00 AM" },
  { id: 102, busId: 3, title: "Kandirpar → Campus · 4:30 PM" },
  { id: 103, busId: 5, title: "Campus → Tomsom Bridge · 1:00 PM" },
];

function newSeatMapId() { return nextSeatMapId++; }
function newCellId() { return nextCellId++; }

module.exports = {
  CELL_TYPES, CATEGORIES,
  seatMaps, busSeatMaps, tripOverrides,
  sampleBuses, sampleTrips,
  newSeatMapId, newCellId,
};
