#!/usr/bin/env python3
# 生成 drive.html = index.html + 注入驱动器，用于 Chrome headless 截图各屏。
# 通过 file://...drive.html?screen=hub&rounds=8 控制驱动到哪个屏、先推进几轮。
import os
ROOT = '/Users/kan.lu/claude-sessions/Personal/fm-game'

DRIVER = r'''<script>
(function () {
  function drive() {
    try {
      var p = new URLSearchParams(location.search);
      var target = p.get('screen') || 'hub';
      var rounds = parseInt(p.get('rounds') || '0', 10);
      if (!window.FM || !FM.state) { throw new Error('FM not ready'); }
      if (!FM.state.myTeamId) { FM.data.newGame({ managerName: 'GAFFER', seed: 4242 }); }
      var ids = Object.keys(FM.state.teams);
      for (var r = 0; r < rounds; r++) {
        for (var i = 0; i < ids.length; i++) { try { FM.training.trainWeek(ids[i]); } catch (e) {} }
        try { FM.season.advanceWeek(); } catch (e) {}
        try { FM.events.weeklyRoll(); } catch (e) {}
        try { FM.season.playRound(); } catch (e) {}
      }
      FM.ui.show(target);
      if (target === 'match') {
        setTimeout(function () {
          try {
            var btns = document.querySelectorAll('button, .fm-btn');
            for (var i = 0; i < btns.length; i++) {
              var t = (btns[i].textContent || '').toUpperCase().replace(/\s+/g, ' ');
              if (t.indexOf('KICK OFF') >= 0) { btns[i].click(); break; }
            }
          } catch (e) {}
        }, 300);
      }
      document.title = 'DRIVE-OK:' + target;
    } catch (e) {
      document.title = 'DRIVE-ERR:' + e.message;
      var pre = document.createElement('pre');
      pre.style.cssText = 'color:#ff3864;background:#000;padding:10px;font-size:12px;white-space:pre-wrap;position:fixed;top:40px;left:0;right:0;z-index:99999';
      pre.textContent = 'DRIVE ERROR: ' + e.message + '\n' + (e.stack || '');
      document.body.appendChild(pre);
    }
  }
  window.addEventListener('load', function () { setTimeout(drive, 400); });
})();
</script>
'''

s = open(os.path.join(ROOT, 'index.html'), encoding='utf-8').read()
s = s.replace('</body>', DRIVER + '\n</body>')
open(os.path.join(ROOT, 'drive.html'), 'w', encoding='utf-8').write(s)
print('OK drive.html 已生成')
