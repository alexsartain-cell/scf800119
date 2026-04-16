const Database = require("better-sqlite3");
const db = new Database("farm.db");

// Create tables
db.exec(`
  CREATE TABLE IF NOT EXISTS animals (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT, species TEXT NOT NULL, breed TEXT, sex TEXT,
    tag_number TEXT, unique_number TEXT, dob TEXT,
    status TEXT NOT NULL DEFAULT 'Active',
    current_location TEXT, moved_off TEXT, destination TEXT,
    mums_tag TEXT, image_url TEXT, notes TEXT,
    birth_record TEXT, medication TEXT, reason_for_tag TEXT
  );
  CREATE TABLE IF NOT EXISTS fields (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL, size_hectares REAL, notes TEXT
  );
  CREATE TABLE IF NOT EXISTS events (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    animal_id INTEGER NOT NULL, date TEXT NOT NULL,
    type TEXT NOT NULL, description TEXT NOT NULL
  );
`);

// Clear existing seed data
db.exec("DELETE FROM animals; DELETE FROM fields; DELETE FROM events;");

// ── Fields from PDF ──────────────────────────────────────
const insertField = db.prepare("INSERT INTO fields (name, size_hectares, notes) VALUES (?, ?, ?)");
[
  ["Lay By", 1.1, null],
  ["Clay Pits", 5.59, null],
  ["Dr F", 0.56, null],
  ["Felderland", 1.7, "Historic"],
  ["Judiths", 0.71, null],
].forEach(([name, size, notes]) => insertField.run(name, size, notes));

// ── Current / Named Animals from PDF page 1 ─────────────
const insertAnimal = db.prepare(`
  INSERT INTO animals (name, species, breed, sex, tag_number, unique_number, dob, status, current_location, moved_off, destination, mums_tag, image_url, notes, birth_record, reason_for_tag)
  VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
`);

const animals = [
  // Current active named animals
  {name:"Dolly", species:"Pig", breed:"Saddleback", sex:"Female", tag:"UKKJ4000", unique:"P2", dob:"17/10/2021", status:"Active", location:"Lay By", movedOff:null, dest:null, mums:null, img:null, notes:null, birth:"6F 2M 28/4/22 · 7F 1M 15/1/23", reason:"Bought"},
  {name:"Spotty", species:"Pig", breed:"Cross", sex:"Female", tag:"UKKJ4000", unique:"UKKJ4000/3", dob:"14/09/2023", status:"Active", location:"Lay By", movedOff:null, dest:null, mums:null, img:null, notes:null, birth:null, reason:"Born"},
  {name:"Simba", species:"Pig", breed:"Tamworth", sex:"Male", tag:"Untagged", unique:"UKKJ4000/4", dob:"30/01/2025", status:"Active", location:"Lay By", movedOff:null, dest:null, mums:null, img:null, notes:null, birth:null, reason:"Bought"},
  // Goats — current from movement sheet
  {name:"Milo", species:"Goat", breed:null, sex:"Male", tag:"UK267673", unique:null, dob:"20/05/2023", status:"Active", location:null, movedOff:null, dest:null, mums:null, img:null, notes:null, birth:null, reason:"Bought"},
  {name:"Teddy", species:"Goat", breed:null, sex:"Male", tag:"UK267673", unique:null, dob:"20/05/2023", status:"Active", location:null, movedOff:null, dest:null, mums:null, img:null, notes:null, birth:null, reason:"Bought"},
  {name:"Blacky", species:"Goat", breed:null, sex:null, tag:"UK267673", unique:null, dob:"20/05/2023", status:"Active", location:null, movedOff:null, dest:null, mums:null, img:null, notes:null, birth:null, reason:"Bought"},
  {name:"Flossy", species:"Goat", breed:null, sex:null, tag:"UK267673", unique:null, dob:"13/02/2024", status:"Active", location:null, movedOff:null, dest:null, mums:null, img:null, notes:null, birth:null, reason:"Bought"},
  {name:"Buddy", species:"Goat", breed:null, sex:null, tag:"UK267673", unique:null, dob:"13/02/2024", status:"Active", location:null, movedOff:null, dest:null, mums:null, img:null, notes:null, birth:null, reason:"Bought"},
  {name:"Candy", species:"Goat", breed:null, sex:null, tag:"UK267673", unique:null, dob:"13/02/2024", status:"Active", location:null, movedOff:null, dest:null, mums:null, img:null, notes:null, birth:null, reason:"Bought"},
  // Historic pigs (departed)
  {name:"Buttons", species:"Pig", breed:"Saddleback", sex:null, tag:"UKKJ4000", unique:null, dob:"17/10/2021", status:"Departed", location:null, movedOff:"03/07/2022", dest:"20/382/0023", mums:null, img:null, notes:null, birth:null, reason:"Bought"},
  // Historic pig offspring — Dolly's litter April 2022
  {name:null, species:"Pig", breed:"Saddleback", sex:"Female", tag:"UKKJ4000", unique:"UKKJ4000/1", dob:"28/04/2022", status:"Departed", location:null, movedOff:"03/07/2022", dest:"J R Farm Meats (via 20/382/0023)", mums:"UKKJ4000", img:null, notes:"Litter born 28/4/22", birth:null, reason:"Born"},
  {name:null, species:"Pig", breed:"Saddleback", sex:"Female", tag:"UKKJ4000", unique:"UKKJ4000/1", dob:"28/04/2022", status:"Departed", location:null, movedOff:"10/01/2023", dest:"J R Farm Meats", mums:"UKKJ4000", img:null, notes:"Dolly's 2022 litter", birth:null, reason:"Born"},
  {name:null, species:"Pig", breed:"Saddleback", sex:"Female", tag:"UKKJ4000", unique:"UKKJ4000/1", dob:"28/04/2022", status:"Departed", location:null, movedOff:"17/01/2023", dest:"J R Farm Meats", mums:"UKKJ4000", img:null, notes:"Dolly's 2022 litter", birth:null, reason:"Born"},
  {name:null, species:"Pig", breed:"Saddleback", sex:"Male", tag:"UKKJ4000", unique:"UKKJ4000/1", dob:"28/04/2022", status:"Departed", location:null, movedOff:"24/01/2023", dest:"J R Farm Meats", mums:"UKKJ4000", img:null, notes:"Dolly's 2022 litter", birth:null, reason:"Born"},
  // Dolly's Jan 2023 litter
  {name:null, species:"Pig", breed:"Saddleback", sex:"Female", tag:"UKKJ4000", unique:"UKKJ4000/1", dob:"15/01/2023", status:"Departed", location:null, movedOff:"12/12/2023", dest:"J R Farm Meats", mums:"UKKJ4000", img:null, notes:"Dolly's Jan 2023 litter", birth:null, reason:"Born"},
  {name:null, species:"Pig", breed:"Saddleback", sex:"Female", tag:"UKKJ4000", unique:"UKKJ4000/1", dob:"15/01/2023", status:"Departed", location:null, movedOff:"12/12/2023", dest:"J R Farm Meats", mums:"UKKJ4000", img:null, notes:"Dolly's Jan 2023 litter", birth:null, reason:"Born"},
  {name:null, species:"Pig", breed:"Saddleback", sex:"Female", tag:"UKKJ4000", unique:"UKKJ4000/1", dob:"15/01/2023", status:"Departed", location:null, movedOff:"19/12/2023", dest:"J R Farm Meats", mums:"UKKJ4000", img:null, notes:"Dolly's Jan 2023 litter", birth:null, reason:"Born"},
  {name:null, species:"Pig", breed:"Saddleback", sex:"Male", tag:"UKKJ4000", unique:"UKKJ4000/1", dob:"15/01/2023", status:"Departed", location:null, movedOff:"19/12/2023", dest:"J R Farm Meats", mums:"UKKJ4000", img:null, notes:"Dolly's Jan 2023 litter", birth:null, reason:"Born"},
  {name:"ALL BLACK", species:"Pig", breed:"Saddleback", sex:"Female", tag:"UKKJ4000", unique:"UKKJ4000/1", dob:"15/01/2023", status:"Departed", location:null, movedOff:"19/12/2023", dest:"J R Farm Meats", mums:"UKKJ4000", img:null, notes:"Dolly's Jan 2023 litter", birth:null, reason:"Born"},
  {name:"RUNTY", species:"Pig", breed:"Saddleback", sex:"Female", tag:"UKKJ4000", unique:"UKKJ4000/1", dob:"15/01/2023", status:"Departed", location:null, movedOff:"19/12/2023", dest:"J R Farm Meats", mums:"UKKJ4000", img:null, notes:"Dolly's Jan 2023 litter — runt", birth:null, reason:"Born"},
  // Spotty's litter Sep 2023
  {name:null, species:"Pig", breed:"Cross", sex:"Female", tag:"UKKJ4000", unique:null, dob:"14/09/2023", status:"Departed", location:null, movedOff:"20/02/2024", dest:"J R Farm Meats", mums:null, img:null, notes:"Spotty's 2023 litter", birth:null, reason:"Born"},
  {name:null, species:"Pig", breed:"Cross", sex:"Female", tag:"UKKJ4000", unique:null, dob:"14/09/2023", status:"Departed", location:null, movedOff:"19/03/2024", dest:"J R Farm Meats", mums:null, img:null, notes:"Spotty's 2023 litter", birth:null, reason:"Born"},
  {name:null, species:"Pig", breed:"Cross", sex:"Female", tag:"UKKJ4000", unique:"UKKJ4000/1", dob:"14/09/2023", status:"Departed", location:null, movedOff:"18/06/2024", dest:"Slaughter", mums:null, img:null, notes:"Spotty's 2023 litter", birth:null, reason:"Born"},
  // Pigs Dec 2023 litter (Saddleback, mums tag UKKJ4000)
  {name:null, species:"Pig", breed:"Saddleback", sex:"Female", tag:"UKKJ4000", unique:"UKKJ4000/1", dob:"05/12/2023", status:"Departed", location:null, movedOff:"18/06/2024", dest:"Slaughter", mums:"UKKJ4000", img:null, notes:"Litter Dec 2023", birth:null, reason:"Born"},
  {name:null, species:"Pig", breed:"Saddleback", sex:"Female", tag:"UKKJ4000", unique:"UKKJ4000/1", dob:"05/12/2023", status:"Departed", location:null, movedOff:"18/06/2024", dest:"Slaughter", mums:"UKKJ4000", img:null, notes:"Litter Dec 2023", birth:null, reason:"Born"},
  {name:null, species:"Pig", breed:"Saddleback", sex:"Male", tag:"UKKJ4000", unique:"UKKJ4000/1", dob:"05/12/2023", status:"Active", location:"CPH", movedOff:null, dest:null, mums:"UKKJ4000", img:null, notes:"Litter Dec 2023 — retained at CPH", birth:null, reason:"Born"},
  // Sheep (active shetlands — assumed retained from movement records)
  {name:null, species:"Sheep", breed:"Shetland", sex:"Female", tag:"UK274979", unique:null, dob:"05/08/2023", status:"Active", location:null, movedOff:null, dest:null, mums:null, img:null, notes:"Arrived 05/08/2023 from 20/329/0145", birth:null, reason:"Bought"},
  {name:null, species:"Sheep", breed:"Shetland", sex:"Female", tag:"UK274979", unique:null, dob:"05/08/2023", status:"Active", location:null, movedOff:null, dest:null, mums:null, img:null, notes:"Arrived 05/08/2023 from 20/329/0145", birth:null, reason:"Bought"},
  {name:null, species:"Sheep", breed:"Shetland", sex:"Female", tag:"UK274979", unique:null, dob:"05/08/2023", status:"Active", location:null, movedOff:null, dest:null, mums:null, img:null, notes:"Arrived 05/08/2023 from 20/329/0145", birth:null, reason:"Bought"},
  {name:null, species:"Sheep", breed:"Shetland", sex:"Female", tag:"UK274979", unique:null, dob:"05/08/2023", status:"Active", location:null, movedOff:null, dest:null, mums:null, img:null, notes:"Arrived 05/08/2023 from 20/329/0145", birth:null, reason:"Bought"},
  {name:null, species:"Sheep", breed:"Shetland", sex:"Female", tag:"UK274979", unique:null, dob:"05/08/2023", status:"Active", location:null, movedOff:null, dest:null, mums:null, img:null, notes:"Arrived 05/08/2023 from 20/329/0145", birth:null, reason:"Bought"},
  {name:null, species:"Sheep", breed:"Shetland", sex:"Female", tag:"UK274979", unique:null, dob:"05/08/2023", status:"Active", location:null, movedOff:null, dest:null, mums:null, img:null, notes:"Arrived 05/08/2023 from 20/329/0145", birth:null, reason:"Bought"},
  // Sheep lost
  {name:null, species:"Sheep", breed:null, sex:null, tag:null, unique:null, dob:null, status:"Lost", location:null, movedOff:"29/04/2023", dest:"LOST", mums:null, img:null, notes:"Lost 29/04/2023", birth:null, reason:null},
  {name:null, species:"Sheep", breed:null, sex:null, tag:null, unique:null, dob:null, status:"Lost", location:null, movedOff:"29/04/2023", dest:"LOST", mums:null, img:null, notes:"Lost 29/04/2023", birth:null, reason:null},
  {name:null, species:"Sheep", breed:null, sex:null, tag:null, unique:null, dob:null, status:"Lost", location:null, movedOff:"29/04/2023", dest:"LOST", mums:null, img:null, notes:"Lost 29/04/2023", birth:null, reason:null},
  {name:null, species:"Sheep", breed:null, sex:null, tag:null, unique:null, dob:null, status:"Lost", location:null, movedOff:"29/04/2023", dest:"LOST", mums:null, img:null, notes:"Lost 29/04/2023", birth:null, reason:null},
  {name:null, species:"Sheep", breed:null, sex:null, tag:null, unique:null, dob:null, status:"Lost", location:null, movedOff:"29/04/2023", dest:"LOST", mums:null, img:null, notes:"Lost 29/04/2023", birth:null, reason:null},
  {name:null, species:"Sheep", breed:null, sex:null, tag:null, unique:null, dob:null, status:"Lost", location:null, movedOff:"29/04/2023", dest:"LOST", mums:null, img:null, notes:"Lost 29/04/2023", birth:null, reason:null},
  {name:null, species:"Sheep", breed:null, sex:null, tag:null, unique:null, dob:null, status:"Lost", location:null, movedOff:"29/04/2023", dest:"LOST", mums:null, img:null, notes:"Lost 29/04/2023", birth:null, reason:null},
];

for (const a of animals) {
  insertAnimal.run(
    a.name, a.species, a.breed, a.sex, a.tag, a.unique, a.dob,
    a.status, a.location, a.movedOff, a.dest, a.mums, a.img, a.notes, a.birth, a.reason
  );
}

console.log(`Seeded ${animals.length} animals and 5 fields.`);
db.close();
