const JSONdb = require("simple-json-db");
const db = new JSONdb("./users.json");

function registerPlayer(uuid, username) {
  db.set(uuid, username);
}

function checkPlayer(uuid) {
  return db.has(uuid);
}

function getUsername(uuid) {
  return db.get(uuid);
}

function getAll() {
  return db.JSON();
}

module.exports = { registerPlayer, getUsername, getAll, checkPlayer };
