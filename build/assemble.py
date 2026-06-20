#!/usr/bin/env python3
# 确定性组装：把 contract.js + 11 个 module.js 按固定顺序 inline 进 shell.html，
# 复现 <!-- MODULE:xxx --> -> <script>/* banner */ code </script> 的替换，产出 index.html。
import os, sys

ROOT  = '/Users/kan.lu/claude-sessions/Personal/fm-game'
BUILD = os.path.join(ROOT, 'build')
MOD   = os.path.join(BUILD, 'modules')

# 加载顺序固定（与 shell.html 占位标记一致）
ORDER = ['contract', 'i18n', 'bilingual',
         'db-epl', 'db-laliga', 'db-seriea', 'db-bundesliga', 'db-ligue1', 'db-eredivisie', 'db-nations',
         'data', 'ratings', 'tactics', 'match', 'pitch',
         'season', 'transfer', 'training', 'youth', 'scout', 'events', 'save', 'ui', 'ui-patch']

def src_path(name):
    if name == 'contract':
        return os.path.join(BUILD, 'contract.js')
    if name.startswith('db-'):
        return os.path.join(BUILD, 'db', name + '.js')
    return os.path.join(MOD, name + '.js')

def read(p):
    with open(p, 'r', encoding='utf-8') as f:
        return f.read()

def main():
    shell = read(os.path.join(BUILD, 'shell.html'))
    for name in ORDER:
        path = src_path(name)
        if not os.path.exists(path):
            print('!! 缺少模块文件: %s' % path); sys.exit(1)
        code = read(path)
        # 保险：避免模块代码里若含 </script> 字面量提前截断
        code = code.replace('</script>', '<\\/script>')
        fname = 'contract.js' if name == 'contract' else name + '.js'
        block = ('<script>\n/* ==== MODULE:%s (%s) ==== */\n%s\n</script>'
                 % (name, fname, code))
        marker = '<!-- MODULE:%s -->' % name
        if marker not in shell:
            print('!! shell.html 缺少占位标记: %s' % marker); sys.exit(1)
        shell = shell.replace(marker, block)

    out = sys.argv[1] if len(sys.argv) > 1 else os.path.join(ROOT, 'index.html')
    with open(out, 'w', encoding='utf-8') as f:
        f.write(shell)
    lines = shell.count('\n') + 1
    print('OK 组装完成 -> %s  (%d 字节, %d 行)' % (out, len(shell.encode('utf-8')), lines))

if __name__ == '__main__':
    main()
