/* A fresh worker owns a single, disposable SQLite database. */
importScripts('sql-wasm-inline.js');

self.onmessage = async ({ data }) => {
  try {
    const SQL = await initSqlJs();
    const db = new SQL.Database();
    db.run('PRAGMA foreign_keys = ON;');
    if (data.seed) db.run(data.seed);
    const results = [];
    let count = 0;
    for (const stmt of db.iterateStatements(data.sql)) {
      if (++count > 30) throw Error('一次最多执行 30 条语句。');
      const columns = stmt.getColumnNames();
      if (columns.length > 12) throw Error('请把结果限制在 12 列以内。');
      const rows = [];
      while (stmt.step()) {
        if (rows.length >= 50) throw Error('结果超过 50 行，请缩小范围或加 LIMIT 50。');
        rows.push(stmt.get().map(v => {
          if (v instanceof Uint8Array) return '[' + v.length + ' 字节]';
          return typeof v === 'string' && v.length > 500 ? v.slice(0, 500) + '…' : v;
        }));
      }
      if (columns.length) results.push({ columns, rows });
    }
    db.close();
    self.postMessage({ results, count });
  } catch (error) {
    self.postMessage({ error: error.message || String(error) });
  }
};
