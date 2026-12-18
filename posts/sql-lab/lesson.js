(() => {
  const seed = document.getElementById('seed').textContent;
  const workerURL = new URL('run.js', document.currentScript.src);
  const make = (tag, text) => {
    const el = document.createElement(tag);
    if (text !== undefined) el.textContent = text;
    return el;
  };
  function showTable(host, result, n) {
    const wrap = make('div');
    wrap.className = 'result-scroll';
    const table = make('table');
    table.createCaption().textContent = '结果 ' + n + '　·　' + result.rows.length + ' 行';
    const head = table.createTHead().insertRow();
    for (const name of result.columns) {
      const th = make('th', name);
      th.scope = 'col';
      head.append(th);
    }
    const body = table.createTBody();
    for (const values of result.rows) {
      const row = body.insertRow();
      for (const value of values) {
        const td = row.insertCell();
        td.textContent = value === null ? 'NULL' : String(value);
        if (value === null) td.className = 'unknown';
      }
    }
    wrap.append(table);
    host.append(wrap);
    if (wrap.scrollWidth > wrap.clientWidth) wrap.tabIndex = 0;
  }
  for (const block of document.querySelectorAll('[data-exercise]')) {
    const pre = block.querySelector('pre');
    const original = pre.textContent;
    const editor = make('textarea');
    const legend = block.querySelector('figcaption').textContent;
    editor.setAttribute('aria-label', '编辑 SQL　' + legend);
    editor.spellcheck = false;
    editor.autocomplete = 'off';
    editor.setAttribute('autocapitalize', 'off');
    editor.value = original;
    editor.rows = Math.min(14, original.split('\n').length);
    editor.hidden = true;
    pre.after(editor);
    const buttons = make('div');
    buttons.className = 'sql-tools';
    const run = make('button', '运行 SQL');
    const edit = make('button', '修改');
    const reset = make('button', '还原');
    for (const btn of [run, edit, reset]) btn.type = 'button';
    buttons.append(run, edit, reset);
    const output = make('div');
    output.className = 'sql-result';
    output.setAttribute('role', 'status');
    output.setAttribute('aria-live', 'polite');
    output.setAttribute('aria-atomic', 'true');
    block.append(buttons, output);
    let worker, timer;
    function stop() {
      clearTimeout(timer);
      if (worker) worker.terminate();
      worker = null;
      run.textContent = '运行 SQL';
      output.classList.remove('sql-error');
      output.replaceChildren();
    }
    function fail(message) {
      stop();
      output.classList.add('sql-error');
      output.textContent = message;
    }
    function toggleEditor(open) {
      pre.hidden = open;
      editor.hidden = !open;
      edit.textContent = open ? '收起编辑' : '修改';
      if (open) {
        editor.style.height = 'auto';
        editor.style.height = Math.min(editor.scrollHeight + 6, 440) + 'px';
        editor.focus({preventScroll:true});
      } else pre.querySelector('code').textContent = editor.value;
    }
    edit.onclick = () => toggleEditor(editor.hidden);
    reset.onclick = () => {
      stop();
      editor.value = original;
      toggleEditor(false);
    };
    editor.oninput = stop;
    editor.onkeydown = event => {
      if ((event.ctrlKey || event.metaKey) && event.key === 'Enter') {
        event.preventDefault();
        run.click();
      }
    };
    run.onclick = () => {
      if (worker) { stop(); output.textContent = '已停止。'; return; }
      stop();
      if (!editor.value.trim()) return fail('先写一条 SQL。');
      run.textContent = '停止';
      output.textContent = '正在打开临时数据库…';
      try {
        worker = new Worker(workerURL);
        worker.onmessage = ({data}) => {
          if (data.error) return fail(data.error);
          stop();
          if (data.results.length === 0) {
            output.textContent = '已执行 ' + data.count + ' 条语句。想看改动，请在同一框末尾补一条 SELECT。';
          }
          data.results.forEach((result, index) => showTable(output, result, index + 1));
        };
        worker.onerror = () => fail('无法启动 SQLite。请检查网络、浏览器的 WebAssembly 支持，或下载文首的练习包。');
        timer = setTimeout(() => fail('已等候 15 秒，练习已停止。请检查网络或简化语句再试。'), 15000);
        worker.postMessage({sql: editor.value, seed: block.dataset.exercise === 'empty' ? '' : seed});
      } catch (error) { fail(error.message); }
    };
  }
})();
