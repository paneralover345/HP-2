-- db_init.sql
-- 1) Create tables: houses, characters (two related tables)
PRAGMA foreign_keys = ON;

CREATE TABLE IF NOT EXISTS houses (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL UNIQUE,
  founder TEXT,
  common_room_location TEXT
);

CREATE TABLE IF NOT EXISTS characters (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  role TEXT,
  house_id INTEGER,
  born_year INTEGER,
  FOREIGN KEY (house_id) REFERENCES houses(id) ON DELETE SET NULL
);

-- 2) Insert statements: at least 5 per table

-- Houses (5)
INSERT INTO houses (name, founder, common_room_location) VALUES ('Gryffindor', 'Godric Gryffindor', 'Gryffindor Tower');
INSERT INTO houses (name, founder, common_room_location) VALUES ('Slytherin', 'Salazar Slytherin', 'Slytherin Dungeon');
INSERT INTO houses (name, founder, common_room_location) VALUES ('Hufflepuff', 'Helga Hufflepuff', 'Hufflepuff Basement');
INSERT INTO houses (name, founder, common_room_location) VALUES ('Ravenclaw', 'Rowena Ravenclaw', 'Ravenclaw Tower');
INSERT INTO houses (name, founder, common_room_location) VALUES ('Beauxbatons', 'Unknown', 'Beauxbatons Academy');

-- Characters (5+)
INSERT INTO characters (name, role, house_id, born_year) VALUES ('Harry Potter', 'Student', (SELECT id FROM houses WHERE name='Gryffindor'), 1980);
INSERT INTO characters (name, role, house_id, born_year) VALUES ('Hermione Granger', 'Student', (SELECT id FROM houses WHERE name='Gryffindor'), 1979);
INSERT INTO characters (name, role, house_id, born_year) VALUES ('Draco Malfoy', 'Student', (SELECT id FROM houses WHERE name='Slytherin'), 1980);
INSERT INTO characters (name, role, house_id, born_year) VALUES ('Luna Lovegood', 'Student', (SELECT id FROM houses WHERE name='Ravenclaw'), 1981);
INSERT INTO characters (name, role, house_id, born_year) VALUES ('Cedric Diggory', 'Student', (SELECT id FROM houses WHERE name='Hufflepuff'), 1977);
INSERT INTO characters (name, role, house_id, born_year) VALUES ('Albus Dumbledore', 'Headmaster', NULL, 1881);
INSERT INTO characters (name, role, house_id, born_year) VALUES ('Severus Snape', 'Professor', (SELECT id FROM houses WHERE name='Slytherin'), 1960);

-- 3) Three SELECT queries
-- 3.1 Basic SELECT (list all houses)
SELECT id, name, founder FROM houses ORDER BY name;

-- 3.2 JOIN query (characters with their house names)
SELECT c.name AS character, c.role, h.name AS house
FROM characters c
LEFT JOIN houses h ON c.house_id = h.id
ORDER BY c.name;

-- 3.3 Filtered / Aggregated query (count characters per house)
SELECT h.name AS house, COUNT(c.id) AS members
FROM houses h
LEFT JOIN characters c ON c.house_id = h.id
GROUP BY h.id
ORDER BY members DESC;
