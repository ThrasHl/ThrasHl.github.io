(() => {
  const percent = n => (100 * n).toFixed(2) + '%';
  const sum = values => values.reduce((a, b) => a + b, 0);
  const number = n => n.toLocaleString('en-US');
  const demos = {
    attention([score, mode]) {
      const e = Math.exp(score);
      const denom = 1 + e + (mode === 'show' ? 1 : 0);
      const p = 1 / denom;
      const q = e / denom;
      return ['第二项分数为 ' + score + '，三个权重依次为 ' + [p, q, mode === 'show' ? p : 0].map(percent).join('、') +
        '。输出向量约为 (' + p.toFixed(3) + ', ' + q.toFixed(3) + ')。', q];
    },
    cache([tokens, heads]) {
      const kib = 2 * 32 * (+heads) * 128 * 2 / 1024;
      const mib = kib * tokens / 1024;
      return [number(+tokens) + ' 个位置，每个位置 ' + kib + ' KiB。缓存共 ' + number(mib) + ' MiB，约 ' + (mib/1024).toFixed(3) + ' GiB。', heads/32];
    },
    clip([temperature]) {
      const tau = temperature / 100;
      const rows = [[0.8, 0.6, 0.1], [0.5, 0.7, 0], [0, 0.1, 0.9]];
      const cols = rows[0].map((_, i) => rows.map(row => row[i]));
      const match = (row, i) => 1 / sum(row.map(s => Math.exp((s - row[i]) / tau)));
      const probs = [...rows.map(match), ...cols.map(match)];
      const loss = -sum(probs.map(Math.log)) / probs.length;
      return ['τ = ' + tau.toFixed(2) + '　图 A 选甲 ' + percent(probs[0]) +
        '，文甲选 A ' + percent(probs[3]) + '。整批双向平均损失为 ' + loss.toFixed(4) + '。', probs[0]];
    },
    mask([task], figure) {
      const allowed = (i, j) => {
        if (task === 'ITM') return true;
        if (task === 'ITC') return (i < 2) === (j < 2);
        return i < 2 ? j < 2 : j <= i;
      };
      const cells = figure.querySelectorAll('td');
      cells.forEach((cell, idx) => {
        const open = allowed(Math.floor(idx / 5), idx % 5);
        cell.textContent = open ? '●' : '–';
        cell.setAttribute('aria-label', open ? '可读' : '屏蔽');
        cell.classList.toggle('can-read', open);
      });
      return [{ITC: '图文对比时，查询与文本分开读取。', ITM: '图文匹配时，查询与文本双向可见。',
        ITG: '图像引导生成时，T₂ 可以读 Q₁、Q₂、T₁ 和 T₂，不能读 T₃。'}[task]];
    },
    image([shape]) {
      const [w,h] = shape.split('x').map(Number);
      const n = w * h / 784;
      return ['视觉网格 ' + (w/14) + ' × ' + (h/14) + '，共 ' + number(4*n) +
        ' 个位置。合并后有 ' + number(n) + ' 行，图像部分的 KV 缓存约 ' + (n*56/1024).toFixed(2) + ' MiB。', n/2048];
    },
    lora([rank, width]) {
      const total = 4096 * width;
      const count = rank * (4096 + Number(width));
      return ['r = ' + rank + '，可训练参数 ' + number(count) + ' 个，占原矩阵 ' + number(total) +
        ' 个参数的 ' + (100 * count/total).toFixed(3) + '%。固定 α = 16 时，α/r = ' + (16/rank) + '。'];
    }
  };
  document.querySelectorAll('[data-demo]').forEach(figure => {
    const controls = Array.from(figure.querySelectorAll('input, select'));
    const refresh = () => {
      const [message, ratio] = demos[figure.dataset.demo](controls.map(c => c.value), figure);
      figure.querySelector('output').textContent = message;
      const bar = figure.querySelector('.bars i');
      if (bar) bar.style.width = percent(ratio);
    };
    figure.addEventListener('input', refresh);
    figure.addEventListener('change', refresh);
    refresh();
    figure.hidden = false;
  });
})();
