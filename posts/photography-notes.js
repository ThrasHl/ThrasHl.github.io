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
})();
