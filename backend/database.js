const initSqlJs = require('sql.js');
const fs = require('fs');
const path = require('path');

const DB_PATH = path.join(__dirname, 'data', 'pizzaria.db');

// Singleton da conexão
let db = null;

/**
 * Inicializa o banco de dados SQLite (via sql.js, sem necessidade de compilação nativa)
 */
async function getDb() {
  if (db) return db;

  const SQL = await initSqlJs();

  // Tenta carregar arquivo existente, ou cria um novo
  if (fs.existsSync(DB_PATH)) {
    const buffer = fs.readFileSync(DB_PATH);
    db = new SQL.Database(buffer);
  } else {
    db = new SQL.Database();
  }

  // Cria a tabela de pedidos se não existir
  db.run(`
    CREATE TABLE IF NOT EXISTS orders (
      id            INTEGER PRIMARY KEY AUTOINCREMENT,
      size          TEXT    NOT NULL,
      flavor        TEXT    NOT NULL,
      price         REAL    NOT NULL,
      customer_name TEXT    NOT NULL,
      customer_email TEXT   NOT NULL,
      status        TEXT    DEFAULT 'pending',
      preference_id TEXT,
      payment_id    TEXT,
      created_at    DATETIME DEFAULT (datetime('now', 'localtime')),
      updated_at    DATETIME DEFAULT (datetime('now', 'localtime'))
    )
  `);

  saveDb();
  return db;
}

/**
 * Salva o banco em disco
 */
function saveDb() {
  if (!db) return;
  const data = db.export();
  const buffer = Buffer.from(data);
  fs.writeFileSync(DB_PATH, buffer);
}

module.exports = {
  async createOrder({ size, flavor, price, customerName, customerEmail, status }) {
    const d = await getDb();
    d.run(
      'INSERT INTO orders (size, flavor, price, customer_name, customer_email, status) VALUES (?, ?, ?, ?, ?, ?)',
      [size, flavor, price, customerName, customerEmail, status],
    );
    saveDb();

    const id = d.exec('SELECT last_insert_rowid() as id')[0].values[0][0];
    return { id, size, flavor, price, customerName, customerEmail, status };
  },

  async updateOrderPreference(id, preferenceId) {
    const d = await getDb();
    d.run(
      "UPDATE orders SET preference_id = ?, updated_at = datetime('now', 'localtime') WHERE id = ?",
      [preferenceId, id],
    );
    saveDb();
  },

  async updateOrderPayment(id, paymentId, status) {
    const d = await getDb();
    d.run(
      "UPDATE orders SET payment_id = ?, status = ?, updated_at = datetime('now', 'localtime') WHERE id = ?",
      [paymentId, status, id],
    );
    saveDb();
  },

  async updateOrderStatus(id, status) {
    const d = await getDb();
    d.run(
      "UPDATE orders SET status = ?, updated_at = datetime('now', 'localtime') WHERE id = ?",
      [status, id],
    );
    saveDb();
  },

  async getOrder(id) {
    const d = await getDb();
    const res = d.exec('SELECT * FROM orders WHERE id = ?', [id]);
    if (!res.length || !res[0].values.length) return null;

    const cols = res[0].columns;
    const vals = res[0].values[0];
    const obj = {};
    cols.forEach((col, i) => { obj[col] = vals[i]; });
    return obj;
  },

  async getOrders() {
    const d = await getDb();
    const res = d.exec('SELECT * FROM orders ORDER BY created_at DESC');
    if (!res.length) return [];

    const cols = res[0].columns;
    return res[0].values.map((vals) => {
      const obj = {};
      cols.forEach((col, i) => { obj[col] = vals[i]; });
      return obj;
    });
  },
};
