/* All examples run locally. The articles and default calculations also work without JS. */
(() => {
  const byId = id => document.getElementById(id);
  function bind(ids, update) {
    const inputs = ids.map(byId);
    if (inputs.some(input => !input)) return;
    inputs.forEach(input => input.addEventListener('input', update));
    window.addEventListener('pageshow', update);
    update();
  }
  bind(['first-vote', 'second-vote'], () => {
    const first = byId('first-vote').value;
    const second = byId('second-vote').value;
    const choice = ['甲', '乙'];
    let message;
    if (!choice.includes(first) || !choice.includes(second)) {
      message = '至少一轮没有单选。保留两轮原票，不计入两次都明确单选的分母。';
    } else if (first === second) {
      message = '两轮选中了同一张图。换位后选择一致，是否符合委托还要另查。';
    } else {
      message = '两轮选中了不同的图。这是换位冲突，不能登记为两张同样好。';
    }
    byId('vote-result').textContent = '第一轮选「' + first + '」，第二轮选「' + second + '」。' + message;
  });
  bind(['mix-share'], () => {
    const pct = Number(byId('mix-share').value);
    const q = pct / 100;
    byId('mix-percent').textContent = pct + '%';
    byId('mix-bar').style.width = pct + '%';
    byId('special').textContent = (18 * q).toFixed(1);
    byId('general').textContent = (2 * (1 - q)).toFixed(1);
    byId('unseen').textContent = (100 * (1 - (1 - q) / 900) ** 1800).toFixed(1) + '%';
    byId('mix-result').textContent = '1,800 次中，专项期望 ' + Math.round(1800 * q) + ' 次，通用期望 ' + Math.round(1800 * (1 - q)) + ' 次。';
  });
  bind(['layer-rank'], () => {
    const rank = Number(byId('layer-rank').value);
    const count = 2 * 4096 * rank;
    byId('rank-label').textContent = rank;
    byId('rank-count').textContent = count.toLocaleString('en-US');
    byId('rank-ratio').textContent = (100 * count / (4096 ** 2)).toFixed(3) + '%';
    byId('rank-bar').style.width = (rank / 2048 * 100) + '%';
  });
  bind(['clay-share'], () => {
    const close = Number(byId('clay-share').value);
    const a = close * 7 / 10;
    const b = (100 - close) * 3 / 10;
    byId('clay-count').textContent = close;
    byId('clay-bar').style.width = (a + b) + '%';
    byId('clay-result').textContent = `近景通过 ${a} 张，随拍通过 ${b} 张，合计 ${a + b} 张。`;
  });
  bind(['light-shift'], () => {
    const gap = Number(byId('light-shift').value);
    byId('patch-light').setAttribute('x', 82 - gap);
    byId('light-gap').textContent = gap;
    byId('light-result').textContent = gap === 0
      ? '瓶身左侧紧邻的一列是亮墙，灰度编码差为 153。'
      : '瓶身左侧紧邻的一列是暗墙，灰度编码差为 17。';
  });
  bind(['spread-level'], () => {
    const distance = Number(byId('spread-level').value);
    const votes = [3 - distance, 3 - distance, 3, 3 + distance, 3 + distance];
    byId('spread-value').textContent = distance;
    document.querySelectorAll('.histogram i').forEach((bar, i) => {
      bar.style.height = (votes.filter(v => v === i + 1).length * 20) + '%';
    });
    byId('spread-result').textContent = `乙的五票为 ${votes.join('、')}。均值 3，方差 ${4 * distance ** 2 / 5}。`;
  });
  bind(['content-weight'], () => {
    const pct = Number(byId('content-weight').value);
    byId('content-value').textContent = (pct / 100).toFixed(2);
    const a = ((200 + 7 * pct) / 1000).toFixed(3);
    const b = ((900 - 7 * pct) / 1000).toFixed(3);
    const ranking = pct === 50 ? '甲乙并列第一。' : (pct > 50 ? '甲' : '乙') + '排在最前。';
    byId('search-result').textContent = `甲 ${a}，乙 ${b}，丙 0.100。${ranking}`;
  });
})();
