/* ===========================================================================
 * FM — Retro SEGA 16-bit Football Manager
 * pitch.js  (load #6)  —  PRESENTATION layer / dot-matrix match visualizer
 *
 * Mount: FM.pitch = { init, play, renderResult, stop }
 *
 * Pure presentation. NEVER mutates game state. Reads only:
 *   FM.COLORS, FM.FORMATIONS, FM.FORMATION_KEYS, FM.MATCH_EVENT_TYPES,
 *   FM.clamp, FM.EVENTS, FM.bus, FM.state.settings.fastMatch (read-only).
 *
 * Renders on a low-res internal buffer (LOGICAL_W x LOGICAL_H, 160x120) which
 * is then scaled up to the on-screen canvas for the CRT/pixel look. The CSS
 * (.fm-pitch__canvas) supplies image-rendering: pixelated.
 *
 * Coordinate frame (matches contract):
 *   MatchEvent.x / FORMATIONS slot.x : 0 = left touchline,  1 = right touchline
 *   MatchEvent.y / FORMATIONS slot.y : 0 = own goal line,   1 = opp goal line
 *   ("home-attacking-up" frame). On the *screen* we draw y=1 (attacking goal)
 *   at the TOP, so the home team attacks upward. The away team is mirrored
 *   via x -> 1 - x, y -> 1 - y so it attacks downward toward the home goal.
 *
 * IRON RULE: no cross-module FM.* calls at load time. We only reference
 * constants here; everything else runs inside functions invoked at runtime.
 * =========================================================================== */
FM.pitch = (function () {
  'use strict';

  /* ------------------------------------------------------------------ *
   * Logical (dot-matrix) buffer dimensions.
   * ------------------------------------------------------------------ */
  var LOGICAL_W = 160;
  var LOGICAL_H = 120;

  /* Pitch inset inside the buffer (leaves a border + room for goals). */
  var MARGIN_X = 10;
  var MARGIN_Y = 14;

  /* Speed presets (logical minutes advanced per real second). The UI exposes
   * 慢/正常/快/跳过 by passing one of these as opts.speed, or any number. */
  var SPEED = {
    slow:   18,   // ~5.0s for a 90' match
    normal: 45,   // ~2.0s
    fast:   120,  // ~0.75s
    skip:   Infinity
  };
  var DEFAULT_SPEED = SPEED.normal;

  /* How long (logical minutes of progress) a goal flash / injury shake lasts. */
  var FLASH_MINUTES = 2.2;
  var SHAKE_MINUTES = 1.6;

  /* ------------------------------------------------------------------ *
   * Module-private runtime state (NOT game state — pure view state).
   * ------------------------------------------------------------------ */
  var canvasEl = null;     // on-screen <canvas>
  var ctx = null;          // 2d context of the on-screen canvas
  var buffer = null;       // offscreen low-res canvas
  var bctx = null;         // 2d context of the buffer
  var rafId = 0;           // requestAnimationFrame handle
  var running = false;

  /* Active playback session (rebuilt on each play()). */
  var session = null;

  /* ================================================================== *
   * Small drawing / math helpers
   * ================================================================== */
  function col(key, fallback) {
    var C = (typeof FM !== 'undefined' && FM.COLORS) ? FM.COLORS : null;
    if (C && C[key]) return C[key];
    return fallback || '#ffffff';
  }

  function clampN(v, lo, hi) {
    if (FM && typeof FM.clamp === 'function') return FM.clamp(v, lo, hi);
    return v < lo ? lo : (v > hi ? hi : v);
  }

  function lerp(a, b, t) { return a + (b - a) * t; }

  /* Linear contrast helper: lighten/darken a hex color by amt (-1..1). */
  function shade(hex, amt) {
    var h = String(hex).replace('#', '');
    if (h.length === 3) h = h[0] + h[0] + h[1] + h[1] + h[2] + h[2];
    var r = parseInt(h.slice(0, 2), 16);
    var g = parseInt(h.slice(2, 4), 16);
    var b = parseInt(h.slice(4, 6), 16);
    if (isNaN(r) || isNaN(g) || isNaN(b)) return hex;
    function mix(c) {
      var t = amt < 0 ? 0 : 255;
      var k = Math.abs(amt);
      return Math.round(c + (t - c) * k);
    }
    function hx(c) { var s = clampN(c, 0, 255).toString(16); return s.length < 2 ? '0' + s : s; }
    return '#' + hx(mix(r)) + hx(mix(g)) + hx(mix(b));
  }

  /* Map a logical pitch coord in the HOME-attacking-up frame to BUFFER pixels.
   * On screen, y=1 (the goal the home team attacks) is drawn at the TOP. */
  function fieldX(fx) {
    var w = LOGICAL_W - MARGIN_X * 2;
    return Math.round(MARGIN_X + clampN(fx, 0, 1) * w);
  }
  function fieldY(fy) {
    var h = LOGICAL_H - MARGIN_Y * 2;
    // invert: fy=1 -> top, fy=0 -> bottom
    return Math.round(MARGIN_Y + (1 - clampN(fy, 0, 1)) * h);
  }

  /* Filled pixel rectangle (integer-snapped for crisp dot-matrix look). */
  function px(x, y, w, h, color) {
    bctx.fillStyle = color;
    bctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
  }

  /* A square "token" centered on (cx,cy) with size s. */
  function token(cx, cy, s, color, ringColor) {
    var half = s / 2;
    if (ringColor) {
      bctx.fillStyle = ringColor;
      bctx.fillRect(Math.round(cx - half - 1), Math.round(cy - half - 1),
        Math.round(s + 2), Math.round(s + 2));
    }
    bctx.fillStyle = color;
    bctx.fillRect(Math.round(cx - half), Math.round(cy - half),
      Math.round(s), Math.round(s));
  }

  /* ================================================================== *
   * Tiny 3x5 pixel font for the in-canvas overlay (score / minute).
   * Each glyph is 5 rows of a 3-wide bitmask (bit2=left .. bit0=right).
   * Only the characters we actually draw are defined.
   * ================================================================== */
  var GLYPHS = {
    '0': [0b111, 0b101, 0b101, 0b101, 0b111],
    '1': [0b010, 0b110, 0b010, 0b010, 0b111],
    '2': [0b111, 0b001, 0b111, 0b100, 0b111],
    '3': [0b111, 0b001, 0b111, 0b001, 0b111],
    '4': [0b101, 0b101, 0b111, 0b001, 0b001],
    '5': [0b111, 0b100, 0b111, 0b001, 0b111],
    '6': [0b111, 0b100, 0b111, 0b101, 0b111],
    '7': [0b111, 0b001, 0b010, 0b010, 0b010],
    '8': [0b111, 0b101, 0b111, 0b101, 0b111],
    '9': [0b111, 0b101, 0b111, 0b001, 0b111],
    '-': [0b000, 0b000, 0b111, 0b000, 0b000],
    ':': [0b000, 0b010, 0b000, 0b010, 0b000],
    "'": [0b010, 0b010, 0b000, 0b000, 0b000],
    ' ': [0b000, 0b000, 0b000, 0b000, 0b000],
    'A': [0b111, 0b101, 0b111, 0b101, 0b101],
    'B': [0b110, 0b101, 0b110, 0b101, 0b110],
    'C': [0b111, 0b100, 0b100, 0b100, 0b111],
    'D': [0b110, 0b101, 0b101, 0b101, 0b110],
    'E': [0b111, 0b100, 0b110, 0b100, 0b111],
    'F': [0b111, 0b100, 0b110, 0b100, 0b100],
    'G': [0b111, 0b100, 0b101, 0b101, 0b111],
    'H': [0b101, 0b101, 0b111, 0b101, 0b101],
    'I': [0b111, 0b010, 0b010, 0b010, 0b111],
    'J': [0b001, 0b001, 0b001, 0b101, 0b111],
    'K': [0b101, 0b110, 0b100, 0b110, 0b101],
    'L': [0b100, 0b100, 0b100, 0b100, 0b111],
    'M': [0b101, 0b111, 0b111, 0b101, 0b101],
    'N': [0b101, 0b111, 0b111, 0b111, 0b101],
    'O': [0b111, 0b101, 0b101, 0b101, 0b111],
    'P': [0b111, 0b101, 0b111, 0b100, 0b100],
    'Q': [0b111, 0b101, 0b101, 0b110, 0b011],
    'R': [0b111, 0b101, 0b110, 0b101, 0b101],
    'S': [0b111, 0b100, 0b111, 0b001, 0b111],
    'T': [0b111, 0b010, 0b010, 0b010, 0b010],
    'U': [0b101, 0b101, 0b101, 0b101, 0b111],
    'V': [0b101, 0b101, 0b101, 0b101, 0b010],
    'W': [0b101, 0b101, 0b111, 0b111, 0b101],
    'X': [0b101, 0b101, 0b010, 0b101, 0b101],
    'Y': [0b101, 0b101, 0b010, 0b010, 0b010],
    'Z': [0b111, 0b001, 0b010, 0b100, 0b111]
  };

  /* Draw a string at buffer (x,y), top-left, with given pixel scale + color.
   * Returns the x position after the drawn text. */
  function drawText(str, x, y, scale, color) {
    scale = scale || 1;
    str = String(str).toUpperCase();
    var cx = x;
    for (var i = 0; i < str.length; i++) {
      var g = GLYPHS[str[i]];
      if (!g) g = GLYPHS[' '];
      for (var row = 0; row < 5; row++) {
        var bits = g[row];
        for (var c2 = 0; c2 < 3; c2++) {
          if (bits & (1 << (2 - c2))) {
            px(cx + c2 * scale, y + row * scale, scale, scale, color);
          }
        }
      }
      cx += 4 * scale; // 3px glyph + 1px space
    }
    return cx;
  }

  function textWidth(str, scale) {
    scale = scale || 1;
    return String(str).length * 4 * scale;
  }

  /* ================================================================== *
   * Canvas wiring
   * ================================================================== */

  /** Bind to a canvas element and prepare the offscreen buffer. */
  function init(canvas) {
    if (!canvas) return;
    canvasEl = canvas;
    if (!canvasEl.classList || !canvasEl.classList.contains('fm-pitch__canvas')) {
      try { canvasEl.classList.add('fm-pitch__canvas'); } catch (e) { /* ignore */ }
    }
    // Internal render resolution = logical buffer; the element is upscaled.
    canvasEl.width = LOGICAL_W;
    canvasEl.height = LOGICAL_H;
    ctx = canvasEl.getContext('2d');
    if (ctx) {
      ctx.imageSmoothingEnabled = false;
      if ('mozImageSmoothingEnabled' in ctx) ctx.mozImageSmoothingEnabled = false;
      if ('webkitImageSmoothingEnabled' in ctx) ctx.webkitImageSmoothingEnabled = false;
    }
    // Build the offscreen low-res buffer.
    buffer = (typeof document !== 'undefined') ? document.createElement('canvas') : null;
    if (buffer) {
      buffer.width = LOGICAL_W;
      buffer.height = LOGICAL_H;
      bctx = buffer.getContext('2d');
      if (bctx) bctx.imageSmoothingEnabled = false;
    }
    // Paint an idle pitch so it doesn't look empty before a match.
    if (bctx) {
      drawPitch(0);
      drawScoreboard('???', '???', 0, 0, 0, 0);
      blit();
    }
  }

  /* Make sure we have a usable buffer even if init() was skipped. */
  function ensureBuffer(canvas) {
    if (canvas && canvas !== canvasEl) init(canvas);
    if (!ctx || !bctx) {
      if (canvasEl) init(canvasEl);
    }
    return !!(ctx && bctx);
  }

  /* Copy the upscaled buffer onto the visible canvas. */
  function blit() {
    if (!ctx || !buffer) return;
    ctx.imageSmoothingEnabled = false;
    ctx.clearRect(0, 0, canvasEl.width, canvasEl.height);
    ctx.drawImage(buffer, 0, 0, LOGICAL_W, LOGICAL_H, 0, 0, canvasEl.width, canvasEl.height);
  }

  /* ================================================================== *
   * Pitch drawing
   * ================================================================== */

  /* Draw the grass, stripes, lines, centre circle, penalty boxes, goals.
   * shakePx jitters the whole field for the injury "shake" effect. */
  function drawPitch(shakePx) {
    shakePx = shakePx || 0;
    var sx = shakePx ? Math.round((Math.random() * 2 - 1) * shakePx) : 0;
    var sy = shakePx ? Math.round((Math.random() * 2 - 1) * shakePx) : 0;

    var dark = col('pitchDark', '#0d3b1e');
    var light = col('pitchLight', '#11521f');
    var line = col('pitchLine', '#bdf5c8');
    var bg = col('bg0', '#0a0e14');

    // Full background (frame around the pitch).
    px(0, 0, LOGICAL_W, LOGICAL_H, bg);

    var x0 = MARGIN_X + sx, y0 = MARGIN_Y + sy;
    var w = LOGICAL_W - MARGIN_X * 2;
    var h = LOGICAL_H - MARGIN_Y * 2;

    // Horizontal grass stripes (mower bands run across the short axis).
    var stripes = 10;
    var bandH = h / stripes;
    for (var i = 0; i < stripes; i++) {
      px(x0, y0 + i * bandH, w, Math.ceil(bandH) + 1, (i % 2 === 0) ? dark : light);
    }

    // Outer boundary.
    rectOutline(x0, y0, w, h, line);

    // Halfway line + centre circle + centre spot.
    var midY = y0 + h / 2;
    px(x0, midY, w, 1, line);
    circleOutline(x0 + w / 2, midY, Math.round(Math.min(w, h) * 0.16), line);
    px(x0 + w / 2 - 1, midY - 1, 2, 2, line);

    // Penalty + goal boxes at both ends.
    var boxW = Math.round(w * 0.44), boxH = Math.round(h * 0.16);
    var sixW = Math.round(w * 0.22), sixH = Math.round(h * 0.07);
    var bx = x0 + (w - boxW) / 2, sxx = x0 + (w - sixW) / 2;
    // Top end (home attacks up -> opponent goal at top).
    rectOutline(bx, y0, boxW, boxH, line);
    rectOutline(sxx, y0, sixW, sixH, line);
    // Bottom end (home goal).
    rectOutline(bx, y0 + h - boxH, boxW, boxH, line);
    rectOutline(sxx, y0 + h - sixH, sixW, sixH, line);

    // Goal mouths (a couple of bright pixels at each end).
    var goalW = Math.round(w * 0.16);
    var gx = x0 + (w - goalW) / 2;
    px(gx, y0 - 1, goalW, 1, line);
    px(gx, y0 + h, goalW, 1, line);

    // Corner ticks.
    px(x0, y0, 2, 2, line);
    px(x0 + w - 2, y0, 2, 2, line);
    px(x0, y0 + h - 2, 2, 2, line);
    px(x0 + w - 2, y0 + h - 2, 2, 2, line);

    return { sx: sx, sy: sy };
  }

  function rectOutline(x, y, w, h, color) {
    px(x, y, w, 1, color);
    px(x, y + h - 1, w, 1, color);
    px(x, y, 1, h, color);
    px(x + w - 1, y, 1, h, color);
  }

  function circleOutline(cx, cy, r, color) {
    // Midpoint circle, drawn as discrete pixels for the dot-matrix look.
    var x = r, y = 0, err = 1 - r;
    while (x >= y) {
      plot(cx + x, cy + y, color); plot(cx + y, cy + x, color);
      plot(cx - y, cy + x, color); plot(cx - x, cy + y, color);
      plot(cx - x, cy - y, color); plot(cx - y, cy - x, color);
      plot(cx + y, cy - x, color); plot(cx + x, cy - y, color);
      y++;
      if (err < 0) { err += 2 * y + 1; }
      else { x--; err += 2 * (y - x) + 1; }
    }
  }

  function plot(x, y, color) { px(x, y, 1, 1, color); }

  /* ================================================================== *
   * In-canvas scoreboard strip (top of buffer, amber CRT segments).
   * ================================================================== */
  function drawScoreboard(homeShort, awayShort, hg, ag, minute, flashT) {
    var bg = col('boardBg', '#1a0f00');
    var lit = col('boardLit', '#ff7b00');
    var warn = col('warn', '#ffd60a');
    var ink = col('ink', '#d8f8e0');

    // Board background band.
    px(0, 0, LOGICAL_W, MARGIN_Y - 2, bg);
    px(0, MARGIN_Y - 2, LOGICAL_W, 1, col('boardDim', '#3a2200'));

    // Flash the score band on a goal.
    var scoreColor = lit;
    if (flashT > 0) {
      // alternate bright white / amber for the flash duration
      scoreColor = (Math.floor(flashT * 8) % 2 === 0) ? ink : lit;
    }

    var y = 3;
    // Home short (left)
    drawText(homeShort, 4, y, 1, lit);
    // Score (center) e.g. "2-1"
    var scoreStr = hg + '-' + ag;
    var sw = textWidth(scoreStr, 2);
    drawText(scoreStr, Math.round((LOGICAL_W - sw) / 2), y - 1, 2, scoreColor);
    // Away short (right)
    var aw = textWidth(awayShort, 1);
    drawText(awayShort, LOGICAL_W - aw - 4, y, 1, lit);

    // Minute clock (small, just under center).
    var mStr = clampN(Math.floor(minute), 0, 120) + "'";
    var mw = textWidth(mStr, 1);
    drawText(mStr, Math.round((LOGICAL_W - mw) / 2), y + 8, 1, warn);
  }

  /* ================================================================== *
   * Lineup geometry — resolve each team's 11 slot positions in the
   * shared home-attacking-up frame, mirroring the away team.
   * Uses FM.FORMATIONS (a contract constant); no cross-module calls.
   * ================================================================== */
  function formationOf(team) {
    var key = (team && team.formation) ||
      (team && team.tactics && team.tactics.formation) || '442';
    var F = (FM.FORMATIONS && FM.FORMATIONS[key]) ? FM.FORMATIONS[key] : FM.FORMATIONS['442'];
    return F;
  }

  /* Returns array of 11 {x,y,pos,playerId,label} in the home-up frame.
   * isHome=false mirrors via x->1-x, y->1-y so the side attacks downward.
   * When a slot has no assigned player (lineup short of 11 ids), playerId
   * stays null but `label` carries a fallback "short#number" tag (e.g. ABC#7)
   * so the token is never an anonymous white dot. */
  function lineupPoints(team, isHome) {
    var F = formationOf(team);
    var slots = (F && F.slots) ? F.slots : [];
    var lineup = (team && team.tactics && team.tactics.lineup) ? team.tactics.lineup : [];
    var teamShort = (team && team.short) ? String(team.short).toUpperCase().slice(0, 3) : '???';
    var out = [];
    for (var i = 0; i < slots.length; i++) {
      var s = slots[i];
      var x = s.x, y = s.y;
      if (!isHome) { x = 1 - x; y = 1 - y; }
      var pid = (lineup && lineup[i] != null) ? lineup[i] : null;
      out.push({
        x: x, y: y, pos: s.pos,
        playerId: pid,
        // Identifiable label even for empty slots: short + shirt number (i+1).
        label: (pid != null) ? null : (teamShort + '#' + (i + 1))
      });
    }
    return out;
  }

  /* ================================================================== *
   * Player token movement model.
   *
   * We don't get per-player tracking data from match.simulate (events carry a
   * single actor + a ball position). So we animate believably:
   *   - each token has a "home" formation slot it orbits around;
   *   - the whole shape drifts toward the current ball position (compactness),
   *     so when the ball is in the attacking third the team pushes up;
   *   - the actor of the current event snaps near the ball;
   *   - small deterministic-ish jitter gives a living dot-matrix feel.
   * ================================================================== */

  function buildTokens(team, isHome) {
    var pts = lineupPoints(team, isHome);
    var color = (team && team.color1) || (isHome ? col('kitHome', '#39ff14') : col('kitAway', '#ff3864'));
    var color2 = (team && team.color2) || col('ink', '#d8f8e0');
    var toks = [];
    for (var i = 0; i < pts.length; i++) {
      toks.push({
        baseX: pts[i].x, baseY: pts[i].y,   // formation anchor (home-up frame)
        x: pts[i].x, y: pts[i].y,           // current animated position
        pos: pts[i].pos,
        playerId: pts[i].playerId,
        label: pts[i].label,                // fallback tag for empty slots (e.g. ABC#7)
        isGK: (pts[i].pos === 'GK'),
        color: color,
        ring: color2,
        phase: i * 1.7 + (isHome ? 0 : 0.6)  // jitter phase offset
      });
    }
    return toks;
  }

  /* Move one team's tokens toward a target ball position with cohesion. */
  function updateTokens(toks, ballX, ballY, isHome, t, actorId) {
    // How much the team shifts toward the ball along the attack axis.
    // Home attacks up (y increasing); away attacks down (y decreasing).
    for (var i = 0; i < toks.length; i++) {
      var tk = toks[i];
      if (tk.isGK) {
        // Keeper hugs his own goal, shuffles slightly toward the ball x.
        var gkBaseY = tk.baseY;
        tk.x = lerp(tk.baseX, clampN(ballX, 0.30, 0.70), 0.25);
        tk.y = gkBaseY + Math.sin(t * 0.9 + tk.phase) * 0.01;
        continue;
      }
      // Pull factor: outfield players drift a fraction toward the ball,
      // more strongly the closer their role sits to the ball line.
      var pull = 0.18;
      var towardX = lerp(tk.baseX, ballX, pull);
      // Team compactness along y: shift the whole block a bit toward the ball y.
      var blockShift = (ballY - 0.5) * 0.18 * (isHome ? 1 : 1);
      var towardY = clampN(tk.baseY + blockShift, 0.04, 0.96);
      // Living jitter.
      var jx = Math.sin(t * 1.3 + tk.phase) * 0.012;
      var jy = Math.cos(t * 1.1 + tk.phase * 1.3) * 0.012;
      tk.x = clampN(towardX + jx, 0.02, 0.98);
      tk.y = clampN(towardY + jy, 0.03, 0.97);
      // The active actor sprints to the ball.
      if (actorId != null && tk.playerId === actorId) {
        tk.x = lerp(tk.x, ballX, 0.7);
        tk.y = lerp(tk.y, ballY, 0.7);
      }
    }
  }

  /* Draw a team's tokens. Highlight the actor. */
  function drawTokens(toks, actorId, highlight) {
    for (var i = 0; i < toks.length; i++) {
      var tk = toks[i];
      var cx = fieldX(tk.x), cy = fieldY(tk.y);
      var size = tk.isGK ? 4 : 3;
      var c = tk.color;
      var ring = tk.ring;
      if (highlight && actorId != null && tk.playerId === actorId) {
        // Bright ring around the actor.
        ring = col('accent', '#39ff14');
        size = 4;
      }
      token(cx, cy, size, c, ring);
    }
  }

  /* ================================================================== *
   * Ball drawing
   * ================================================================== */
  function drawBall(bx, by) {
    var x = fieldX(bx), y = fieldY(by);
    var ball = col('ball', '#f7f7d0');
    var dark = col('bg0', '#0a0e14');
    // small drop shadow + 2x2 ball with a highlight pixel
    px(x, y + 1, 2, 1, dark);
    px(x, y, 2, 2, ball);
    px(x, y, 1, 1, shade(ball, 0.4));
  }

  /* ================================================================== *
   * Goal-flash full-field overlay (brief inverted strobe).
   * ================================================================== */
  function drawGoalFlash(flashT, team) {
    // Strobe a translucent band across the field for the flash window.
    var on = (Math.floor(flashT * 10) % 2 === 0);
    if (!on) return;
    var c = (team === 'home')
      ? ((session && session.home && session.home.color1) || col('accent', '#39ff14'))
      : ((session && session.away && session.away.color1) || col('danger', '#ff3864'));
    // thin neon flashes near the edges
    px(0, MARGIN_Y - 2, LOGICAL_W, 2, c);
    px(0, LOGICAL_H - 3, LOGICAL_W, 3, c);
    // big "GOAL!" wordmark center field
    var word = 'GOAL';
    var sw = textWidth(word, 3);
    drawText(word, Math.round((LOGICAL_W - sw) / 2), Math.round(LOGICAL_H / 2) - 7, 3, c);
  }

  /* ================================================================== *
   * Event-stream preprocessing.
   * Normalizes the events array, sorts by minute, and resolves a target
   * ball position per event in the home-up frame.
   * ================================================================== */
  function prepareEvents(events) {
    var list = [];
    if (events && events.length) {
      for (var i = 0; i < events.length; i++) {
        var e = events[i];
        if (!e) continue;
        list.push({
          minute: (e.minute != null ? e.minute : 0),
          type: e.type || 'buildup',
          team: e.team || 'home',
          playerId: (e.playerId != null ? e.playerId : null),
          x: (e.x != null ? e.x : 0.5),
          y: (e.y != null ? e.y : 0.5),
          detail: e.detail || ''
        });
      }
    }
    // Stable sort by minute (events should already be ascending per contract).
    list.sort(function (a, b) { return a.minute - b.minute; });
    // Ensure a kickoff at 0 and a fulltime terminator exist for clean bounds.
    if (!list.length || list[0].type !== 'kickoff') {
      list.unshift({ minute: 0, type: 'kickoff', team: 'home', playerId: null, x: 0.5, y: 0.5, detail: 'KICK OFF' });
    }
    var last = list[list.length - 1];
    if (!last || last.type !== 'fulltime') {
      var maxMin = last ? Math.max(90, last.minute) : 90;
      list.push({ minute: maxMin, type: 'fulltime', team: 'home', playerId: null, x: 0.5, y: 0.5, detail: 'FULL TIME' });
    }
    return list;
  }

  /* The cumulative score up to (and including events strictly before) minute m,
   * derived from goal events. Returns {hg, ag}. */
  function scoreAt(events, idx) {
    var hg = 0, ag = 0;
    for (var i = 0; i <= idx && i < events.length; i++) {
      if (events[i].type === 'goal') {
        if (events[i].team === 'home') hg++; else ag++;
      }
    }
    return { hg: hg, ag: ag };
  }

  /* ================================================================== *
   * Playback session
   * ================================================================== */

  function buildSession(sim, home, away, opts) {
    opts = opts || {};
    var events = prepareEvents(sim ? sim.events : null);
    var result = sim ? sim.result : null;

    var speed = resolveSpeed(opts.speed);

    return {
      sim: sim,
      result: result,
      events: events,
      home: home || { short: 'HOM', color1: col('kitHome', '#39ff14') },
      away: away || { short: 'AWY', color1: col('kitAway', '#ff3864') },
      homeTokens: buildTokens(home, true),
      awayTokens: buildTokens(away, false),
      speed: speed,
      onEnd: (typeof opts.onEnd === 'function') ? opts.onEnd : null,
      onMinute: (typeof opts.onMinute === 'function') ? opts.onMinute : null,
      // playback cursor
      idx: 0,                 // index of the most recently *reached* event
      minute: 0,              // current animated minute (float)
      ballX: 0.5, ballY: 0.5, // current ball position (home-up frame)
      fromX: 0.5, fromY: 0.5, // interpolation source
      toX: 0.5, toY: 0.5,     // interpolation target (current event)
      segStartMin: 0,         // minute where the current segment began
      segEndMin: 0,           // minute of the current target event
      flashUntil: -1,         // minute until which a goal flash plays
      flashTeam: 'home',
      shakeUntil: -1,         // minute until which an injury shake plays
      hg: 0, ag: 0,
      lastWholeMinute: -1,
      lastTs: 0,
      finished: false,
      tickerText: 'KICK OFF'
    };
  }

  function resolveSpeed(speed) {
    if (speed == null) return DEFAULT_SPEED;
    if (typeof speed === 'number' && isFinite(speed) && speed > 0) return speed;
    if (typeof speed === 'string') {
      var key = speed.toLowerCase();
      if (key === 'slow' || key === '慢') return SPEED.slow;
      if (key === 'normal' || key === '正常') return SPEED.normal;
      if (key === 'fast' || key === '快') return SPEED.fast;
      if (key === 'skip' || key === '跳过' || key === '跳過') return SPEED.skip;
    }
    return DEFAULT_SPEED;
  }

  /* ================================================================== *
   * Public: play()
   * Signature per contract §3.2:
   *   play({result, events}, home, away, opts)
   *   opts = { speed?, fast?, onEnd?, onMinute? }
   * ================================================================== */
  function play(sim, home, away, opts) {
    opts = opts || {};
    stop(); // cancel any in-flight animation

    if (!ensureBuffer()) {
      // No canvas bound yet — still honor the contract by invoking onEnd.
      finishImmediately(sim, opts);
      return;
    }

    // Fast path: skip animation entirely.
    var fast = opts.fast === true ||
      (FM.state && FM.state.settings && FM.state.settings.fastMatch === true) ||
      resolveSpeed(opts.speed) === Infinity;

    session = buildSession(sim, home, away, opts);

    // Announce match start on the bus (ui subscribes; pitch only emits).
    busEmit(FM.EVENTS && FM.EVENTS.MATCH_START, sim ? sim.result : null);

    if (fast) {
      // Render a single static final frame, fire per-event callbacks, end now.
      flushAllMinuteCallbacks(session);
      renderResult(session.result);
      var r = session.result;
      busEmit(FM.EVENTS && FM.EVENTS.MATCH_END, r);
      if (session.onEnd) try { session.onEnd(r); } catch (e) { /* ignore */ }
      session.finished = true;
      return;
    }

    // Initialize interpolation from the first (kickoff) event.
    seekSegment(session, 0);
    running = true;
    session.lastTs = nowMs();
    rafId = raf(loop);
  }

  /* When there's no canvas, we still must call onEnd(result) per contract. */
  function finishImmediately(sim, opts) {
    var r = sim ? sim.result : null;
    busEmit(FM.EVENTS && FM.EVENTS.MATCH_END, r);
    if (opts && typeof opts.onEnd === 'function') {
      try { opts.onEnd(r); } catch (e) { /* ignore */ }
    }
  }

  /* Fire onMinute for every minute and MATCH_TICK for every event (fast mode). */
  function flushAllMinuteCallbacks(s) {
    // event ticks
    for (var i = 0; i < s.events.length; i++) {
      busEmit(FM.EVENTS && FM.EVENTS.MATCH_TICK, s.events[i]);
    }
    if (s.onMinute) {
      var maxMin = s.events.length ? s.events[s.events.length - 1].minute : 90;
      for (var m = 0; m <= maxMin; m++) {
        try { s.onMinute(m, scoreAtMinute(s, m)); } catch (e) { /* ignore */ }
      }
    }
  }

  function scoreAtMinute(s, m) {
    var hg = 0, ag = 0;
    for (var i = 0; i < s.events.length; i++) {
      if (s.events[i].type === 'goal' && s.events[i].minute <= m) {
        if (s.events[i].team === 'home') hg++; else ag++;
      }
    }
    return { hg: hg, ag: ag };
  }

  /* Set up interpolation toward event index `idx`. */
  function seekSegment(s, idx) {
    idx = clampN(idx, 0, s.events.length - 1);
    var ev = s.events[idx];
    s.fromX = s.ballX; s.fromY = s.ballY;
    s.toX = ev.x; s.toY = ev.y;
    s.segStartMin = s.minute;
    s.segEndMin = ev.minute;
    s.idx = idx;
  }

  /* ================================================================== *
   * Main animation loop
   * ================================================================== */
  function loop() {
    if (!running || !session) return;
    var s = session;
    var now = nowMs();
    var dt = (now - s.lastTs) / 1000; // seconds
    s.lastTs = now;
    if (dt > 0.25) dt = 0.25; // clamp big gaps (tab switch)

    // Advance the match minute.
    s.minute += dt * s.speed;

    var lastEvent = s.events[s.events.length - 1];
    var endMinute = lastEvent ? lastEvent.minute : 90;
    if (s.minute >= endMinute) {
      s.minute = endMinute;
      processEventsUpTo(s, s.minute);
      drawFrame(s);
      endPlayback(s);
      return;
    }

    // Process any events whose minute we've now passed.
    processEventsUpTo(s, s.minute);

    // Interpolate the ball along the current segment.
    var span = (s.segEndMin - s.segStartMin);
    var t = span > 0 ? clampN((s.minute - s.segStartMin) / span, 0, 1) : 1;
    // ease the ball motion a touch
    var te = t * t * (3 - 2 * t);
    s.ballX = lerp(s.fromX, s.toX, te);
    s.ballY = lerp(s.fromY, s.toY, te);

    // onMinute callback on each whole-minute boundary.
    var wm = Math.floor(s.minute);
    if (wm !== s.lastWholeMinute) {
      s.lastWholeMinute = wm;
      if (s.onMinute) {
        try { s.onMinute(wm, { hg: s.hg, ag: s.ag }); } catch (e) { /* ignore */ }
      }
    }

    drawFrame(s);
    rafId = raf(loop);
  }

  /* Advance the event cursor, applying side effects (score, flash, shake,
   * ticker, bus ticks) for every event we just passed. */
  function processEventsUpTo(s, minute) {
    while (s.idx + 1 < s.events.length && s.events[s.idx + 1].minute <= minute) {
      s.idx++;
      var ev = s.events[s.idx];
      applyEvent(s, ev);
      // retarget the ball toward this event
      s.fromX = s.ballX; s.fromY = s.ballY;
      s.toX = ev.x; s.toY = ev.y;
      s.segStartMin = ev.minute;
      // next target minute (for smooth travel toward the following event)
      var nxt = s.events[s.idx + 1];
      s.segEndMin = nxt ? nxt.minute : ev.minute;
    }
  }

  function applyEvent(s, ev) {
    // Score & flash on goals.
    if (ev.type === 'goal') {
      if (ev.team === 'home') s.hg++; else s.ag++;
      s.flashUntil = ev.minute + FLASH_MINUTES;
      s.flashTeam = ev.team;
    }
    if (ev.type === 'injury') {
      s.shakeUntil = ev.minute + SHAKE_MINUTES;
    }
    // Update the scrolling ticker caption.
    if (ev.detail) {
      s.tickerText = ev.detail;
    } else {
      s.tickerText = captionFor(ev);
    }
    // Emit on the bus for any UI ticker / sound hook.
    busEmit(FM.EVENTS && FM.EVENTS.MATCH_TICK, ev);
  }

  function captionFor(ev) {
    var who = ev.team === 'home'
      ? ((session && session.home && session.home.short) || 'HOME')
      : ((session && session.away && session.away.short) || 'AWAY');
    switch (ev.type) {
      case 'kickoff': return 'KICK OFF';
      case 'halftime': return 'HALF TIME';
      case 'fulltime': return 'FULL TIME';
      case 'goal': return 'GOAL ' + who;
      case 'shot': return who + ' SHOOTS';
      case 'save': return 'SAVED';
      case 'miss': return who + ' MISSES';
      case 'corner': return 'CORNER ' + who;
      case 'foul': return 'FOUL';
      case 'injury': return 'INJURY ' + who;
      default: return who + ' ATTACK';
    }
  }

  /* ================================================================== *
   * Frame composition
   * ================================================================== */
  function drawFrame(s) {
    if (!bctx) return;
    // Constant shake amplitude (2px jitter) while an injury shake is active.
    var shake = (s.shakeUntil >= 0 && s.minute <= s.shakeUntil) ? 2 : 0;

    drawPitch(shake);

    // Move + draw both teams.
    var actorId = currentActorId(s);
    updateTokens(s.homeTokens, s.ballX, s.ballY, true, s.minute, actorId);
    updateTokens(s.awayTokens, s.ballX, s.ballY, false, s.minute, actorId);
    drawTokens(s.homeTokens, actorId, true);
    drawTokens(s.awayTokens, actorId, true);

    // Ball on top.
    drawBall(s.ballX, s.ballY);

    // Goal flash overlay.
    if (s.minute <= s.flashUntil && s.flashUntil >= 0) {
      var ft = clampN((s.flashUntil - s.minute) / FLASH_MINUTES, 0, 1);
      drawGoalFlash(ft, s.flashTeam);
    }

    // Scoreboard strip on top.
    var flashT = (s.minute <= s.flashUntil && s.flashUntil >= 0)
      ? clampN((s.flashUntil - s.minute) / FLASH_MINUTES, 0, 1) : 0;
    drawScoreboard(short(s.home), short(s.away), s.hg, s.ag, s.minute, flashT);

    // Ticker caption (bottom strip).
    drawTicker(s.tickerText);

    blit();
  }

  function currentActorId(s) {
    var ev = s.events[s.idx];
    return ev ? ev.playerId : null;
  }

  function short(team) {
    var v = (team && team.short) ? String(team.short).toUpperCase().slice(0, 3) : '???';
    return v;
  }

  function drawTicker(text) {
    var bg = col('bg1', '#101820');
    var ink = col('accent2', '#00e5ff');
    px(0, LOGICAL_H - 8, LOGICAL_W, 8, bg);
    px(0, LOGICAL_H - 8, LOGICAL_W, 1, col('grid', '#1d2b24'));
    var t = String(text || '').toUpperCase();
    var w = textWidth(t, 1);
    var x = Math.round((LOGICAL_W - w) / 2);
    if (x < 2) x = 2;
    drawText(t, x, LOGICAL_H - 6, 1, ink);
  }

  /* ================================================================== *
   * End of playback
   * ================================================================== */
  function endPlayback(s) {
    if (s.finished) return;
    s.finished = true;
    running = false;
    if (rafId) { cancelRaf(rafId); rafId = 0; }
    var r = s.result;
    // Final static frame guarantees the end state is on screen.
    renderResult(r);
    busEmit(FM.EVENTS && FM.EVENTS.MATCH_END, r);
    if (s.onEnd) { try { s.onEnd(r); } catch (e) { /* ignore */ } }
  }

  /* ================================================================== *
   * Public: renderResult() — a single static "match report" frame.
   * Used when fastMatch is on, or to repaint the final scoreline.
   * ================================================================== */
  function renderResult(result) {
    if (!ensureBuffer()) return;
    var s = session;
    var home = (s && s.home) || null;
    var away = (s && s.away) || null;

    var hg = result ? (result.homeGoals || 0) : 0;
    var ag = result ? (result.awayGoals || 0) : 0;
    var hShort = home ? short(home) : (result ? abbr(result.homeId) : 'HOM');
    var aShort = away ? short(away) : (result ? abbr(result.awayId) : 'AWY');

    // Draw a settled pitch with both lineups resting at their anchors.
    drawPitch(0);

    if (s) {
      // reset tokens to anchors and draw them
      restTokens(s.homeTokens);
      restTokens(s.awayTokens);
      drawTokens(s.homeTokens, null, false);
      drawTokens(s.awayTokens, null, false);
    }
    // Ball at center.
    drawBall(0.5, 0.5);

    drawScoreboard(hShort, aShort, hg, ag, 90, 0);

    // Bottom strip: "FULL TIME" + man-of-the-match marker if present.
    var caption = 'FULL TIME';
    if (result && result.mom) caption = 'FULL TIME  MOM';
    drawTicker(caption);

    blit();
  }

  function restTokens(toks) {
    if (!toks) return;
    for (var i = 0; i < toks.length; i++) {
      toks[i].x = toks[i].baseX;
      toks[i].y = toks[i].baseY;
    }
  }

  function abbr(id) {
    if (!id) return '???';
    var s = String(id).replace(/[^a-zA-Z0-9]/g, '');
    return s.slice(-3).toUpperCase() || '???';
  }

  /* ================================================================== *
   * Public: stop() — cancel animation & teardown the active session.
   * ================================================================== */
  function stop() {
    running = false;
    if (rafId) { cancelRaf(rafId); rafId = 0; }
    // Leave the buffer as-is (last frame visible). Drop the session so a
    // subsequent play() starts clean. Do NOT mutate game state.
    session = null;
  }

  /* ================================================================== *
   * Timing + raf shims (work in browser; degrade gracefully elsewhere).
   * ================================================================== */
  function nowMs() {
    if (typeof performance !== 'undefined' && performance.now) return performance.now();
    return Date.now();
  }
  function raf(fn) {
    if (typeof requestAnimationFrame === 'function') return requestAnimationFrame(fn);
    return setTimeout(function () { fn(nowMs()); }, 16);
  }
  function cancelRaf(id) {
    if (typeof cancelAnimationFrame === 'function') { cancelAnimationFrame(id); return; }
    clearTimeout(id);
  }

  function busEmit(evt, payload) {
    if (evt && FM.bus && typeof FM.bus.emit === 'function') {
      try { FM.bus.emit(evt, payload); } catch (e) { /* ignore */ }
    }
  }

  /* ================================================================== *
   * Public surface — EXACT keys from contract.js.
   * ================================================================== */
  return {
    init: init,
    play: play,
    renderResult: renderResult,
    stop: stop
  };
})();
