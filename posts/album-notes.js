(() => {
  const percent = p => (p * 100).toFixed(2) + '%';
  const calculate = {
    join([backup, b, c]) {
      const counts = [2 * (1 + backup), b, c, 2];
      const total = counts.reduce((a, v) => a + v, 0);
      const absent = [b ? '' : 'B（窑门）', c ? '' : 'C（修坯）'].filter(Boolean);
      const result = absent.length ? '缺主副本的内容有 ' + absent.join('、') + '。' : '所有收件都能找到主副本。';
      return ['内连接得到 ' + counts.join(' + ') + ' = ' + total + ' 行。' + result, (6 - absent.length) / 6];
    },
    sample([n, m]) {
      let miss = 1;
      for (let i = 0; i < n && miss > 0; i++) miss *= (600 - m - i) / (600 - i);
      const p = 1 - miss;
      const shown = miss > 0 && p > 0.99995 ? '超过 99.99%' : percent(p);
      return ['共 ' + m + ' 个错误，抽 ' + n + ' 个版位。至少发现一处的概率为 ' + shown +
        '，期望发现 ' + (n * m / 600).toFixed(2) + ' 处。', p];
    },
    center([a]) {
      const b = 100 - a;
      const mean = b / 10;
      return ['坐标 0 有 ' + a + ' 条，坐标 10 有 ' + b + ' 条。按描述条数加权，中心在 ' +
        mean.toFixed(1) + '。给两个簇相同权重，中心固定在 5。', mean / 10];
    }
  };
  document.querySelectorAll('[data-album]').forEach(section => {
    const fields = Array.from(section.querySelectorAll('input'));
    const draw = () => {
      const values = fields.map(f => f.type === 'checkbox' ? Number(f.checked) : Number(f.value));
      const [description, ratio] = calculate[section.dataset.album](values);
      section.querySelector('output').textContent = description;
      section.querySelector('.bars i').style.width = percent(ratio);
      fields.forEach((f, i) => {
        const label = f.parentElement.querySelector('b');
        if (label) label.textContent = values[i];
      });
    };
    section.addEventListener('input', draw);
    section.addEventListener('change', draw);
    draw();
    section.hidden = false;
  });
})();
