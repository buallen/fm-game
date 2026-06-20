/* db-laliga.js — load #4 (after contract+i18n+db-epl, before db-seriea/data)
 * =============================================================================
 * Spanish top flight (La Liga) — DATA-DRIVEN WORLD payload.
 *
 * IRON RULE (load order): this IIFE may ONLY call FM.DB.register and read FM
 * constants. No FM.data / FM.ratings / FM.season / etc. at load time.
 *
 * IP & ACCURACY (per contract §16 + project brief):
 *   - Club & player NAMES are public-fact labels only. Real players → real:true.
 *   - ALL numeric values (ratingHint / rep) are ORIGINAL, APPROXIMATE estimates
 *     by the data author, derived from public footballing reputation by position.
 *     NONE are copied from FM / FIFA / any official or third-party rating DB.
 *   - ratingHint bands used here: elite 85-92 / starter 75-84 / role 65-74 /
 *     youth/prospect 55-70 (guidance from contract §2.3 / §16).
 *   - Uncertain or invented depth players → real:false (algorithmic-style names).
 *   - Each club seeds a few youth:true (age < 19) academy depth players.
 *   - Data is near-official, approximate, possibly outdated; the game shows a
 *     prominent disclaimer and lets the user edit/correct every field.
 * ========================================================================= */
;(function () {
  'use strict';
  if (!window.FM || !FM.DB) throw new Error('[db-laliga] FM.DB missing (load order)');

  /* -------------------------------------------------------------------------
   * Algorithmic-style filler name pools (Spanish-leaning, plus common nats).
   * These produce real:false depth players so every squad reaches a sane size
   * without the DB needing to over-pad. NOT real people — invented combos.
   * ---------------------------------------------------------------------- */
  var F_FIRST = [
    'Adrián', 'Álvaro', 'Bruno', 'Carlos', 'Diego', 'Eduardo', 'Fran', 'Gonzalo',
    'Héctor', 'Iván', 'Javier', 'Kike', 'Lucas', 'Mateo', 'Nico', 'Óscar',
    'Pablo', 'Rubén', 'Sergio', 'Tomás', 'Unai', 'Víctor', 'Ximo', 'Aitor',
    'Borja', 'Cristian', 'Dani', 'Enzo', 'Gabriel', 'Marc'
  ];
  var F_LAST = [
    'Aguado', 'Bermejo', 'Cabrera', 'Delgado', 'Esteban', 'Ferrer', 'Gallego',
    'Herrera', 'Iglesias', 'Jurado', 'Lozano', 'Mendoza', 'Navarro', 'Ortega',
    'Paredes', 'Quintana', 'Ramos', 'Salas', 'Tena', 'Ucha', 'Vidal', 'Yuste',
    'Zamora', 'Arroyo', 'Bravo', 'Cuesta', 'Duarte', 'Fuentes', 'Gil', 'Rincón'
  ];

  // tiny deterministic name picker (id-stable per club so two clubs differ)
  function mkFiller(seedStr, i, pos, age, nat, hint, youth) {
    var h = FM.hashStr(seedStr + '#' + i);
    var fn = F_FIRST[h % F_FIRST.length];
    var ln = F_LAST[(h >> 7) % F_LAST.length];
    return {
      name: fn + ' ' + ln, pos: pos, age: age, nat: nat || 'ESP',
      ratingHint: hint, real: false, youth: !!youth
    };
  }

  // Build a small bench of algorithmic fillers to round each squad toward ~23.
  // posMix keeps a realistic spread; buildWorld still pads to SQUAD_SIZE if short.
  function fillers(seedStr, specs) {
    var out = [];
    for (var i = 0; i < specs.length; i++) {
      var s = specs[i];
      out.push(mkFiller(seedStr, i, s[0], s[1], s[2], s[3], s[4]));
    }
    return out;
  }

  /* ------------------------------------------------------------------------ */

  FM.DB.register({
    id: 'laliga',
    name: '西班牙甲级联赛 (La Liga)',
    country: 'ESP',
    tier: 1,
    clubs: [

      /* ================= Real Madrid ================= */
      {
        name: 'Real Madrid', short: 'RMA', city: 'Madrid',
        color1: '#ffffff', color2: '#febe10', rep: 92,
        squad: [
          { name: 'Thibaut Courtois', pos: 'GK', age: 32, nat: 'BEL', ratingHint: 87, real: true, youth: false },
          { name: 'Andriy Lunin', pos: 'GK', age: 25, nat: 'UKR', ratingHint: 76, real: true, youth: false },
          { name: 'Dani Carvajal', pos: 'FB', age: 32, nat: 'ESP', ratingHint: 84, real: true, youth: false },
          { name: 'Ferland Mendy', pos: 'FB', age: 29, nat: 'FRA', ratingHint: 80, real: true, youth: false },
          { name: 'Antonio Rüdiger', pos: 'CB', age: 31, nat: 'GER', ratingHint: 85, real: true, youth: false },
          { name: 'Éder Militão', pos: 'CB', age: 26, nat: 'BRA', ratingHint: 84, real: true, youth: false },
          { name: 'David Alaba', pos: 'CB', age: 32, nat: 'AUT', ratingHint: 82, real: true, youth: false },
          { name: 'Aurélien Tchouaméni', pos: 'DM', age: 24, nat: 'FRA', ratingHint: 85, real: true, youth: false },
          { name: 'Eduardo Camavinga', pos: 'CM', age: 22, nat: 'FRA', ratingHint: 84, real: true, youth: false },
          { name: 'Federico Valverde', pos: 'CM', age: 26, nat: 'URU', ratingHint: 87, real: true, youth: false },
          { name: 'Jude Bellingham', pos: 'AM', age: 21, nat: 'ENG', ratingHint: 90, real: true, youth: false },
          { name: 'Luka Modrić', pos: 'CM', age: 39, nat: 'CRO', ratingHint: 82, real: true, youth: false },
          { name: 'Vinícius Júnior', pos: 'WG', age: 24, nat: 'BRA', ratingHint: 91, real: true, youth: false },
          { name: 'Rodrygo', pos: 'WG', age: 23, nat: 'BRA', ratingHint: 86, real: true, youth: false },
          { name: 'Kylian Mbappé', pos: 'ST', age: 25, nat: 'FRA', ratingHint: 92, real: true, youth: false },
          { name: 'Brahim Díaz', pos: 'AM', age: 25, nat: 'MAR', ratingHint: 80, real: true, youth: false },
          { name: 'Arda Güler', pos: 'AM', age: 19, nat: 'TUR', ratingHint: 76, real: true, youth: false },
          { name: 'Endrick', pos: 'ST', age: 18, nat: 'BRA', ratingHint: 72, real: true, youth: true }
        ].concat(fillers('RMA', [
          ['CB', 23, 'ESP', 68, false],
          ['FB', 20, 'ESP', 64, false],
          ['DM', 22, 'BRA', 67, false],
          ['WG', 17, 'ESP', 60, true],
          ['GK', 18, 'ESP', 58, true]
        ]))
      },

      /* ================= Barcelona ================= */
      {
        name: 'Barcelona', short: 'BAR', city: 'Barcelona',
        color1: '#a50044', color2: '#004d98', rep: 90,
        squad: [
          { name: 'Marc-André ter Stegen', pos: 'GK', age: 32, nat: 'GER', ratingHint: 86, real: true, youth: false },
          { name: 'Iñaki Peña', pos: 'GK', age: 25, nat: 'ESP', ratingHint: 73, real: true, youth: false },
          { name: 'Jules Koundé', pos: 'FB', age: 25, nat: 'FRA', ratingHint: 84, real: true, youth: false },
          { name: 'Alejandro Balde', pos: 'FB', age: 21, nat: 'ESP', ratingHint: 80, real: true, youth: false },
          { name: 'Pau Cubarsí', pos: 'CB', age: 17, nat: 'ESP', ratingHint: 74, real: true, youth: true },
          { name: 'Ronald Araújo', pos: 'CB', age: 25, nat: 'URU', ratingHint: 84, real: true, youth: false },
          { name: 'Iñigo Martínez', pos: 'CB', age: 33, nat: 'ESP', ratingHint: 79, real: true, youth: false },
          { name: 'Frenkie de Jong', pos: 'CM', age: 27, nat: 'NED', ratingHint: 85, real: true, youth: false },
          { name: 'Pedri', pos: 'CM', age: 21, nat: 'ESP', ratingHint: 86, real: true, youth: false },
          { name: 'Gavi', pos: 'CM', age: 20, nat: 'ESP', ratingHint: 83, real: true, youth: false },
          { name: 'İlkay Gündoğan', pos: 'AM', age: 33, nat: 'GER', ratingHint: 82, real: true, youth: false },
          { name: 'Fermín López', pos: 'AM', age: 21, nat: 'ESP', ratingHint: 76, real: true, youth: false },
          { name: 'Raphinha', pos: 'WG', age: 27, nat: 'BRA', ratingHint: 84, real: true, youth: false },
          { name: 'Lamine Yamal', pos: 'WG', age: 17, nat: 'ESP', ratingHint: 85, real: true, youth: true },
          { name: 'Robert Lewandowski', pos: 'ST', age: 36, nat: 'POL', ratingHint: 85, real: true, youth: false },
          { name: 'Ferran Torres', pos: 'ST', age: 24, nat: 'ESP', ratingHint: 78, real: true, youth: false },
          { name: 'Dani Olmo', pos: 'AM', age: 26, nat: 'ESP', ratingHint: 83, real: true, youth: false }
        ].concat(fillers('BAR', [
          ['CB', 22, 'ESP', 68, false],
          ['FB', 19, 'ESP', 64, false],
          ['DM', 23, 'ESP', 67, false],
          ['WG', 18, 'ESP', 62, true],
          ['GK', 18, 'ESP', 58, true]
        ]))
      },

      /* ================= Atlético Madrid ================= */
      {
        name: 'Atlético Madrid', short: 'ATM', city: 'Madrid',
        color1: '#cb3524', color2: '#ffffff', rep: 86,
        squad: [
          { name: 'Jan Oblak', pos: 'GK', age: 31, nat: 'SVN', ratingHint: 86, real: true, youth: false },
          { name: 'Nahuel Molina', pos: 'FB', age: 26, nat: 'ARG', ratingHint: 79, real: true, youth: false },
          { name: 'Reinildo Mandava', pos: 'FB', age: 30, nat: 'MOZ', ratingHint: 76, real: true, youth: false },
          { name: 'José María Giménez', pos: 'CB', age: 29, nat: 'URU', ratingHint: 83, real: true, youth: false },
          { name: 'Robin Le Normand', pos: 'CB', age: 28, nat: 'ESP', ratingHint: 82, real: true, youth: false },
          { name: 'César Azpilicueta', pos: 'CB', age: 35, nat: 'ESP', ratingHint: 76, real: true, youth: false },
          { name: 'Rodrigo De Paul', pos: 'CM', age: 30, nat: 'ARG', ratingHint: 82, real: true, youth: false },
          { name: 'Koke', pos: 'CM', age: 32, nat: 'ESP', ratingHint: 80, real: true, youth: false },
          { name: 'Pablo Barrios', pos: 'CM', age: 21, nat: 'ESP', ratingHint: 76, real: true, youth: false },
          { name: 'Marcos Llorente', pos: 'CM', age: 29, nat: 'ESP', ratingHint: 82, real: true, youth: false },
          { name: 'Antoine Griezmann', pos: 'AM', age: 33, nat: 'FRA', ratingHint: 86, real: true, youth: false },
          { name: 'Samuel Lino', pos: 'WG', age: 24, nat: 'BRA', ratingHint: 77, real: true, youth: false },
          { name: 'Álvaro Morata', pos: 'ST', age: 31, nat: 'ESP', ratingHint: 81, real: true, youth: false },
          { name: 'Julián Álvarez', pos: 'ST', age: 24, nat: 'ARG', ratingHint: 85, real: true, youth: false },
          { name: 'Ángel Correa', pos: 'WG', age: 29, nat: 'ARG', ratingHint: 78, real: true, youth: false }
        ].concat(fillers('ATM', [
          ['GK', 24, 'ESP', 70, false],
          ['FB', 20, 'ESP', 66, false],
          ['CB', 22, 'ESP', 68, false],
          ['DM', 23, 'ARG', 69, false],
          ['WG', 18, 'ESP', 61, true],
          ['ST', 17, 'ESP', 59, true]
        ]))
      },

      /* ================= Athletic Bilbao ================= */
      {
        name: 'Athletic Club', short: 'ATH', city: 'Bilbao',
        color1: '#ee2523', color2: '#ffffff', rep: 78,
        squad: [
          { name: 'Unai Simón', pos: 'GK', age: 27, nat: 'ESP', ratingHint: 84, real: true, youth: false },
          { name: 'Óscar de Marcos', pos: 'FB', age: 35, nat: 'ESP', ratingHint: 73, real: true, youth: false },
          { name: 'Yuri Berchiche', pos: 'FB', age: 34, nat: 'ESP', ratingHint: 74, real: true, youth: false },
          { name: 'Dani Vivian', pos: 'CB', age: 25, nat: 'ESP', ratingHint: 78, real: true, youth: false },
          { name: 'Aitor Paredes', pos: 'CB', age: 24, nat: 'ESP', ratingHint: 74, real: true, youth: false },
          { name: 'Mikel Vesga', pos: 'DM', age: 31, nat: 'ESP', ratingHint: 73, real: true, youth: false },
          { name: 'Oihan Sancet', pos: 'AM', age: 24, nat: 'ESP', ratingHint: 79, real: true, youth: false },
          { name: 'Mikel Jauregizar', pos: 'CM', age: 20, nat: 'ESP', ratingHint: 71, real: true, youth: false },
          { name: 'Iñaki Williams', pos: 'WG', age: 30, nat: 'GHA', ratingHint: 80, real: true, youth: false },
          { name: 'Nico Williams', pos: 'WG', age: 22, nat: 'ESP', ratingHint: 84, real: true, youth: false },
          { name: 'Álex Berenguer', pos: 'WG', age: 29, nat: 'ESP', ratingHint: 76, real: true, youth: false },
          { name: 'Gorka Guruzeta', pos: 'ST', age: 28, nat: 'ESP', ratingHint: 74, real: true, youth: false }
        ].concat(fillers('ATH', [
          ['GK', 23, 'ESP', 68, false],
          ['CB', 22, 'ESP', 70, false],
          ['FB', 21, 'ESP', 67, false],
          ['DM', 24, 'ESP', 70, false],
          ['CM', 23, 'ESP', 69, false],
          ['AM', 26, 'ESP', 71, false],
          ['ST', 18, 'ESP', 60, true],
          ['WG', 17, 'ESP', 58, true]
        ]))
      },

      /* ================= Real Sociedad ================= */
      {
        name: 'Real Sociedad', short: 'RSO', city: 'San Sebastián',
        color1: '#0067b1', color2: '#ffffff', rep: 78,
        squad: [
          { name: 'Álex Remiro', pos: 'GK', age: 29, nat: 'ESP', ratingHint: 82, real: true, youth: false },
          { name: 'Hamari Traoré', pos: 'FB', age: 32, nat: 'MLI', ratingHint: 76, real: true, youth: false },
          { name: 'Aihen Muñoz', pos: 'FB', age: 27, nat: 'ESP', ratingHint: 73, real: true, youth: false },
          { name: 'Robin Le Normand', pos: 'CB', age: 28, nat: 'ESP', ratingHint: 80, real: false, youth: false },
          { name: 'Igor Zubeldia', pos: 'CB', age: 27, nat: 'ESP', ratingHint: 78, real: true, youth: false },
          { name: 'Martín Zubimendi', pos: 'DM', age: 25, nat: 'ESP', ratingHint: 83, real: true, youth: false },
          { name: 'Mikel Merino', pos: 'CM', age: 28, nat: 'ESP', ratingHint: 82, real: true, youth: false },
          { name: 'Brais Méndez', pos: 'AM', age: 27, nat: 'ESP', ratingHint: 78, real: true, youth: false },
          { name: 'Takefusa Kubo', pos: 'WG', age: 23, nat: 'JPN', ratingHint: 82, real: true, youth: false },
          { name: 'Sheraldo Becker', pos: 'WG', age: 29, nat: 'SUR', ratingHint: 75, real: true, youth: false },
          { name: 'Mikel Oyarzabal', pos: 'ST', age: 27, nat: 'ESP', ratingHint: 82, real: true, youth: false }
        ].concat(fillers('RSO', [
          ['GK', 22, 'ESP', 67, false],
          ['CB', 23, 'ESP', 71, false],
          ['FB', 21, 'ESP', 67, false],
          ['DM', 24, 'ESP', 70, false],
          ['CM', 22, 'ESP', 70, false],
          ['WG', 25, 'ESP', 72, false],
          ['ST', 23, 'ESP', 71, false],
          ['AM', 18, 'ESP', 60, true],
          ['CB', 17, 'ESP', 58, true]
        ]))
      },

      /* ================= Real Betis ================= */
      {
        name: 'Real Betis', short: 'BET', city: 'Sevilla',
        color1: '#00954c', color2: '#ffffff', rep: 74,
        squad: [
          { name: 'Rui Silva', pos: 'GK', age: 30, nat: 'POR', ratingHint: 79, real: true, youth: false },
          { name: 'Héctor Bellerín', pos: 'FB', age: 29, nat: 'ESP', ratingHint: 76, real: true, youth: false },
          { name: 'Romain Perraud', pos: 'FB', age: 27, nat: 'FRA', ratingHint: 73, real: true, youth: false },
          { name: 'Marc Bartra', pos: 'CB', age: 33, nat: 'ESP', ratingHint: 75, real: true, youth: false },
          { name: 'Diego Llorente', pos: 'CB', age: 31, nat: 'ESP', ratingHint: 76, real: true, youth: false },
          { name: 'Johnny Cardoso', pos: 'DM', age: 23, nat: 'USA', ratingHint: 75, real: true, youth: false },
          { name: 'Marc Roca', pos: 'CM', age: 28, nat: 'ESP', ratingHint: 75, real: true, youth: false },
          { name: 'Isco', pos: 'AM', age: 32, nat: 'ESP', ratingHint: 81, real: true, youth: false },
          { name: 'Giovani Lo Celso', pos: 'AM', age: 28, nat: 'ARG', ratingHint: 78, real: true, youth: false },
          { name: 'Abde Ezzalzouli', pos: 'WG', age: 22, nat: 'MAR', ratingHint: 76, real: true, youth: false },
          { name: 'Vitor Roque', pos: 'ST', age: 19, nat: 'BRA', ratingHint: 74, real: true, youth: false },
          { name: 'Cédric Bakambu', pos: 'ST', age: 33, nat: 'COD', ratingHint: 72, real: true, youth: false }
        ].concat(fillers('BET', [
          ['GK', 24, 'ESP', 68, false],
          ['CB', 22, 'ESP', 70, false],
          ['FB', 21, 'ESP', 67, false],
          ['CM', 23, 'ESP', 70, false],
          ['WG', 24, 'ESP', 71, false],
          ['ST', 22, 'ESP', 69, false],
          ['AM', 18, 'ESP', 60, true],
          ['DM', 17, 'ESP', 58, true]
        ]))
      },

      /* ================= Villarreal ================= */
      {
        name: 'Villarreal', short: 'VIL', city: 'Villarreal',
        color1: '#ffe667', color2: '#005187', rep: 75,
        squad: [
          { name: 'Diego Conde', pos: 'GK', age: 26, nat: 'ESP', ratingHint: 74, real: true, youth: false },
          { name: 'Kiko Femenía', pos: 'FB', age: 33, nat: 'ESP', ratingHint: 73, real: true, youth: false },
          { name: 'Alfonso Pedraza', pos: 'FB', age: 28, nat: 'ESP', ratingHint: 75, real: true, youth: false },
          { name: 'Raúl Albiol', pos: 'CB', age: 39, nat: 'ESP', ratingHint: 73, real: true, youth: false },
          { name: 'Juan Foyth', pos: 'CB', age: 26, nat: 'ARG', ratingHint: 79, real: true, youth: false },
          { name: 'Dani Parejo', pos: 'CM', age: 35, nat: 'ESP', ratingHint: 79, real: true, youth: false },
          { name: 'Santi Comesaña', pos: 'CM', age: 28, nat: 'ESP', ratingHint: 74, real: true, youth: false },
          { name: 'Álex Baena', pos: 'AM', age: 23, nat: 'ESP', ratingHint: 81, real: true, youth: false },
          { name: 'Yeremy Pino', pos: 'WG', age: 22, nat: 'ESP', ratingHint: 79, real: true, youth: false },
          { name: 'Nicolas Pépé', pos: 'WG', age: 29, nat: 'CIV', ratingHint: 76, real: true, youth: false },
          { name: 'Gerard Moreno', pos: 'ST', age: 32, nat: 'ESP', ratingHint: 80, real: true, youth: false },
          { name: 'Ayoze Pérez', pos: 'ST', age: 31, nat: 'ESP', ratingHint: 76, real: true, youth: false }
        ].concat(fillers('VIL', [
          ['GK', 23, 'ESP', 67, false],
          ['CB', 22, 'ESP', 70, false],
          ['FB', 21, 'ESP', 67, false],
          ['DM', 24, 'ESP', 70, false],
          ['CM', 23, 'ESP', 70, false],
          ['WG', 24, 'ESP', 71, false],
          ['ST', 18, 'ESP', 60, true],
          ['CB', 17, 'ESP', 58, true]
        ]))
      },

      /* ================= Valencia ================= */
      {
        name: 'Valencia', short: 'VAL', city: 'Valencia',
        color1: '#ffffff', color2: '#f18e00', rep: 70,
        squad: [
          { name: 'Giorgi Mamardashvili', pos: 'GK', age: 24, nat: 'GEO', ratingHint: 82, real: true, youth: false },
          { name: 'Thierry Rendall', pos: 'FB', age: 27, nat: 'CPV', ratingHint: 72, real: true, youth: false },
          { name: 'José Gayà', pos: 'FB', age: 29, nat: 'ESP', ratingHint: 78, real: true, youth: false },
          { name: 'Mouctar Diakhaby', pos: 'CB', age: 27, nat: 'GUI', ratingHint: 75, real: true, youth: false },
          { name: 'Cristhian Mosquera', pos: 'CB', age: 20, nat: 'ESP', ratingHint: 73, real: true, youth: false },
          { name: 'Pepelu', pos: 'DM', age: 26, nat: 'ESP', ratingHint: 74, real: true, youth: false },
          { name: 'Javi Guerra', pos: 'CM', age: 21, nat: 'ESP', ratingHint: 76, real: true, youth: false },
          { name: 'André Almeida', pos: 'CM', age: 24, nat: 'POR', ratingHint: 73, real: true, youth: false },
          { name: 'Diego López', pos: 'WG', age: 22, nat: 'ESP', ratingHint: 74, real: true, youth: false },
          { name: 'Hugo Duro', pos: 'ST', age: 25, nat: 'ESP', ratingHint: 74, real: true, youth: false },
          { name: 'Rafa Mir', pos: 'ST', age: 27, nat: 'ESP', ratingHint: 73, real: true, youth: false }
        ].concat(fillers('VAL', [
          ['GK', 22, 'ESP', 66, false],
          ['CB', 23, 'ESP', 70, false],
          ['FB', 21, 'ESP', 67, false],
          ['CM', 23, 'ESP', 69, false],
          ['AM', 24, 'ESP', 70, false],
          ['WG', 22, 'ESP', 69, false],
          ['ST', 18, 'ESP', 60, true],
          ['CB', 17, 'ESP', 58, true]
        ]))
      },

      /* ================= Sevilla ================= */
      {
        name: 'Sevilla', short: 'SEV', city: 'Sevilla',
        color1: '#ffffff', color2: '#d4011a', rep: 74,
        squad: [
          { name: 'Ørjan Nyland', pos: 'GK', age: 34, nat: 'NOR', ratingHint: 73, real: true, youth: false },
          { name: 'Jesús Navas', pos: 'FB', age: 38, nat: 'ESP', ratingHint: 72, real: true, youth: false },
          { name: 'Marcos Acuña', pos: 'FB', age: 32, nat: 'ARG', ratingHint: 78, real: true, youth: false },
          { name: 'Loïc Badé', pos: 'CB', age: 24, nat: 'FRA', ratingHint: 77, real: true, youth: false },
          { name: 'Nemanja Gudelj', pos: 'CB', age: 32, nat: 'SRB', ratingHint: 74, real: true, youth: false },
          { name: 'Boubakary Soumaré', pos: 'DM', age: 25, nat: 'FRA', ratingHint: 75, real: true, youth: false },
          { name: 'Saúl Ñíguez', pos: 'CM', age: 29, nat: 'ESP', ratingHint: 76, real: true, youth: false },
          { name: 'Lucas Ocampos', pos: 'WG', age: 30, nat: 'ARG', ratingHint: 76, real: true, youth: false },
          { name: 'Dodi Lukébakio', pos: 'WG', age: 26, nat: 'BEL', ratingHint: 77, real: true, youth: false },
          { name: 'Isaac Romero', pos: 'ST', age: 24, nat: 'ESP', ratingHint: 73, real: true, youth: false },
          { name: 'Kelechi Iheanacho', pos: 'ST', age: 27, nat: 'NGA', ratingHint: 74, real: true, youth: false }
        ].concat(fillers('SEV', [
          ['GK', 23, 'ESP', 67, false],
          ['CB', 22, 'ESP', 70, false],
          ['FB', 21, 'ESP', 67, false],
          ['CM', 23, 'ESP', 70, false],
          ['AM', 24, 'ESP', 71, false],
          ['WG', 22, 'ESP', 69, false],
          ['ST', 18, 'ESP', 60, true],
          ['DM', 17, 'ESP', 58, true]
        ]))
      },

      /* ================= Girona ================= */
      {
        name: 'Girona', short: 'GIR', city: 'Girona',
        color1: '#cd2534', color2: '#ffffff', rep: 73,
        squad: [
          { name: 'Paulo Gazzaniga', pos: 'GK', age: 32, nat: 'ARG', ratingHint: 76, real: true, youth: false },
          { name: 'Arnau Martínez', pos: 'FB', age: 21, nat: 'ESP', ratingHint: 75, real: true, youth: false },
          { name: 'Miguel Gutiérrez', pos: 'FB', age: 23, nat: 'ESP', ratingHint: 77, real: true, youth: false },
          { name: 'David López', pos: 'CB', age: 35, nat: 'ESP', ratingHint: 73, real: true, youth: false },
          { name: 'Daley Blind', pos: 'CB', age: 34, nat: 'NED', ratingHint: 74, real: true, youth: false },
          { name: 'Iván Martín', pos: 'CM', age: 25, nat: 'ESP', ratingHint: 74, real: true, youth: false },
          { name: 'Yangel Herrera', pos: 'CM', age: 26, nat: 'VEN', ratingHint: 77, real: true, youth: false },
          { name: 'Aleix García', pos: 'CM', age: 27, nat: 'ESP', ratingHint: 80, real: true, youth: false },
          { name: 'Viktor Tsygankov', pos: 'WG', age: 26, nat: 'UKR', ratingHint: 79, real: true, youth: false },
          { name: 'Yáser Asprilla', pos: 'AM', age: 21, nat: 'COL', ratingHint: 73, real: true, youth: false },
          { name: 'Cristhian Stuani', pos: 'ST', age: 38, nat: 'URU', ratingHint: 73, real: true, youth: false },
          { name: 'Bryan Gil', pos: 'WG', age: 23, nat: 'ESP', ratingHint: 74, real: true, youth: false }
        ].concat(fillers('GIR', [
          ['GK', 24, 'ESP', 67, false],
          ['CB', 22, 'ESP', 70, false],
          ['FB', 21, 'ESP', 67, false],
          ['DM', 24, 'ESP', 70, false],
          ['ST', 23, 'ESP', 71, false],
          ['WG', 18, 'ESP', 60, true],
          ['CM', 17, 'ESP', 58, true]
        ]))
      },

      /* ================= Osasuna ================= */
      {
        name: 'Osasuna', short: 'OSA', city: 'Pamplona',
        color1: '#0a346f', color2: '#d91a21', rep: 66,
        squad: [
          { name: 'Sergio Herrera', pos: 'GK', age: 31, nat: 'ESP', ratingHint: 74, real: true, youth: false },
          { name: 'Rubén Peña', pos: 'FB', age: 32, nat: 'ESP', ratingHint: 71, real: true, youth: false },
          { name: 'Juan Cruz', pos: 'FB', age: 29, nat: 'ESP', ratingHint: 70, real: true, youth: false },
          { name: 'Alejandro Catena', pos: 'CB', age: 30, nat: 'ESP', ratingHint: 73, real: true, youth: false },
          { name: 'Unai García', pos: 'CB', age: 32, nat: 'ESP', ratingHint: 71, real: true, youth: false },
          { name: 'Lucas Torró', pos: 'DM', age: 30, nat: 'ESP', ratingHint: 72, real: true, youth: false },
          { name: 'Jon Moncayola', pos: 'CM', age: 26, nat: 'ESP', ratingHint: 74, real: true, youth: false },
          { name: 'Aimar Oroz', pos: 'AM', age: 23, nat: 'ESP', ratingHint: 73, real: true, youth: false },
          { name: 'Rubén García', pos: 'WG', age: 31, nat: 'ESP', ratingHint: 72, real: true, youth: false },
          { name: 'Ante Budimir', pos: 'ST', age: 33, nat: 'CRO', ratingHint: 76, real: true, youth: false },
          { name: 'Raúl García de Haro', pos: 'ST', age: 25, nat: 'ESP', ratingHint: 69, real: true, youth: false }
        ].concat(fillers('OSA', [
          ['GK', 23, 'ESP', 65, false],
          ['CB', 22, 'ESP', 68, false],
          ['FB', 21, 'ESP', 66, false],
          ['CM', 23, 'ESP', 68, false],
          ['AM', 24, 'ESP', 69, false],
          ['WG', 22, 'ESP', 68, false],
          ['ST', 18, 'ESP', 59, true],
          ['DM', 17, 'ESP', 57, true]
        ]))
      },

      /* ================= Celta Vigo ================= */
      {
        name: 'Celta Vigo', short: 'CEL', city: 'Vigo',
        color1: '#8ac3ee', color2: '#ffffff', rep: 67,
        squad: [
          { name: 'Vicente Guaita', pos: 'GK', age: 37, nat: 'ESP', ratingHint: 73, real: true, youth: false },
          { name: 'Óscar Mingueza', pos: 'FB', age: 25, nat: 'ESP', ratingHint: 74, real: true, youth: false },
          { name: 'Carl Starfelt', pos: 'CB', age: 29, nat: 'SWE', ratingHint: 73, real: true, youth: false },
          { name: 'Unai Núñez', pos: 'CB', age: 27, nat: 'ESP', ratingHint: 72, real: true, youth: false },
          { name: 'Fran Beltrán', pos: 'DM', age: 25, nat: 'ESP', ratingHint: 73, real: true, youth: false },
          { name: 'Hugo Sotelo', pos: 'CM', age: 20, nat: 'ESP', ratingHint: 69, real: true, youth: false },
          { name: 'Luca de la Torre', pos: 'CM', age: 26, nat: 'USA', ratingHint: 72, real: true, youth: false },
          { name: 'Iago Aspas', pos: 'AM', age: 37, nat: 'ESP', ratingHint: 79, real: true, youth: false },
          { name: 'Williot Swedberg', pos: 'WG', age: 20, nat: 'SWE', ratingHint: 71, real: true, youth: false },
          { name: 'Jonathan Bamba', pos: 'WG', age: 28, nat: 'CIV', ratingHint: 73, real: true, youth: false },
          { name: 'Borja Iglesias', pos: 'ST', age: 31, nat: 'ESP', ratingHint: 74, real: true, youth: false }
        ].concat(fillers('CEL', [
          ['GK', 23, 'ESP', 65, false],
          ['CB', 22, 'ESP', 68, false],
          ['FB', 21, 'ESP', 66, false],
          ['DM', 24, 'ESP', 68, false],
          ['CM', 23, 'ESP', 68, false],
          ['WG', 22, 'ESP', 68, false],
          ['ST', 18, 'ESP', 59, true],
          ['AM', 17, 'ESP', 57, true]
        ]))
      },

      /* ================= Rayo Vallecano ================= */
      {
        name: 'Rayo Vallecano', short: 'RAY', city: 'Madrid',
        color1: '#ffffff', color2: '#e53027', rep: 64,
        squad: [
          { name: 'Augusto Batalla', pos: 'GK', age: 28, nat: 'ARG', ratingHint: 73, real: true, youth: false },
          { name: 'Iván Balliu', pos: 'FB', age: 32, nat: 'ALB', ratingHint: 71, real: true, youth: false },
          { name: 'Pep Chavarría', pos: 'FB', age: 26, nat: 'ESP', ratingHint: 70, real: true, youth: false },
          { name: 'Florian Lejeune', pos: 'CB', age: 33, nat: 'FRA', ratingHint: 73, real: true, youth: false },
          { name: 'Aridane Hernández', pos: 'CB', age: 35, nat: 'ESP', ratingHint: 70, real: true, youth: false },
          { name: 'Óscar Valentín', pos: 'DM', age: 30, nat: 'ESP', ratingHint: 72, real: true, youth: false },
          { name: 'Pathé Ciss', pos: 'CM', age: 30, nat: 'SEN', ratingHint: 72, real: true, youth: false },
          { name: 'Isi Palazón', pos: 'WG', age: 29, nat: 'ESP', ratingHint: 76, real: true, youth: false },
          { name: 'Álvaro García', pos: 'WG', age: 31, nat: 'ESP', ratingHint: 74, real: true, youth: false },
          { name: 'Jorge de Frutos', pos: 'WG', age: 27, nat: 'ESP', ratingHint: 73, real: true, youth: false },
          { name: 'Sergio Camello', pos: 'ST', age: 23, nat: 'ESP', ratingHint: 71, real: true, youth: false }
        ].concat(fillers('RAY', [
          ['GK', 23, 'ESP', 64, false],
          ['CB', 22, 'ESP', 67, false],
          ['FB', 21, 'ESP', 65, false],
          ['DM', 24, 'ESP', 67, false],
          ['CM', 23, 'ESP', 67, false],
          ['AM', 24, 'ESP', 68, false],
          ['ST', 18, 'ESP', 58, true],
          ['WG', 17, 'ESP', 56, true]
        ]))
      },

      /* ================= Getafe ================= */
      {
        name: 'Getafe', short: 'GET', city: 'Getafe',
        color1: '#005999', color2: '#ffffff', rep: 63,
        squad: [
          { name: 'David Soria', pos: 'GK', age: 31, nat: 'ESP', ratingHint: 74, real: true, youth: false },
          { name: 'Damián Suárez', pos: 'FB', age: 36, nat: 'URU', ratingHint: 71, real: true, youth: false },
          { name: 'Diego Rico', pos: 'FB', age: 31, nat: 'ESP', ratingHint: 70, real: true, youth: false },
          { name: 'Domingos Duarte', pos: 'CB', age: 29, nat: 'POR', ratingHint: 73, real: true, youth: false },
          { name: 'Omar Alderete', pos: 'CB', age: 27, nat: 'PAR', ratingHint: 73, real: true, youth: false },
          { name: 'Luis Milla', pos: 'DM', age: 30, nat: 'ESP', ratingHint: 72, real: true, youth: false },
          { name: 'Mauro Arambarri', pos: 'CM', age: 29, nat: 'URU', ratingHint: 75, real: true, youth: false },
          { name: 'Carles Aleñá', pos: 'AM', age: 26, nat: 'ESP', ratingHint: 73, real: true, youth: false },
          { name: 'Christantus Uche', pos: 'WG', age: 21, nat: 'NGA', ratingHint: 70, real: true, youth: false },
          { name: 'Borja Mayoral', pos: 'ST', age: 27, nat: 'ESP', ratingHint: 76, real: true, youth: false },
          { name: 'Álvaro Rodríguez', pos: 'ST', age: 20, nat: 'URU', ratingHint: 70, real: true, youth: false }
        ].concat(fillers('GET', [
          ['GK', 23, 'ESP', 64, false],
          ['CB', 22, 'ESP', 67, false],
          ['FB', 21, 'ESP', 65, false],
          ['DM', 24, 'ESP', 67, false],
          ['CM', 23, 'ESP', 67, false],
          ['WG', 22, 'ESP', 67, false],
          ['ST', 18, 'ESP', 58, true],
          ['AM', 17, 'ESP', 56, true]
        ]))
      },

      /* ================= Mallorca ================= */
      {
        name: 'Mallorca', short: 'MLL', city: 'Palma',
        color1: '#e30613', color2: '#231f20', rep: 64,
        squad: [
          { name: 'Dominik Greif', pos: 'GK', age: 27, nat: 'SVK', ratingHint: 73, real: true, youth: false },
          { name: 'Pablo Maffeo', pos: 'FB', age: 27, nat: 'ESP', ratingHint: 75, real: true, youth: false },
          { name: 'Johan Mojica', pos: 'FB', age: 32, nat: 'COL', ratingHint: 73, real: true, youth: false },
          { name: 'Martin Valjent', pos: 'CB', age: 29, nat: 'SVK', ratingHint: 74, real: true, youth: false },
          { name: 'Antonio Raíllo', pos: 'CB', age: 33, nat: 'ESP', ratingHint: 73, real: true, youth: false },
          { name: 'Sergi Darder', pos: 'CM', age: 31, nat: 'ESP', ratingHint: 76, real: true, youth: false },
          { name: 'Antonio Sánchez', pos: 'CM', age: 27, nat: 'ESP', ratingHint: 71, real: true, youth: false },
          { name: 'Dani Rodríguez', pos: 'AM', age: 36, nat: 'ESP', ratingHint: 71, real: true, youth: false },
          { name: 'Takuma Asano', pos: 'WG', age: 30, nat: 'JPN', ratingHint: 72, real: true, youth: false },
          { name: 'Vedat Muriqi', pos: 'ST', age: 30, nat: 'KVX', ratingHint: 76, real: true, youth: false },
          { name: 'Cyle Larin', pos: 'ST', age: 29, nat: 'CAN', ratingHint: 72, real: true, youth: false }
        ].concat(fillers('MLL', [
          ['GK', 23, 'ESP', 64, false],
          ['CB', 22, 'ESP', 67, false],
          ['FB', 21, 'ESP', 65, false],
          ['DM', 24, 'ESP', 67, false],
          ['CM', 23, 'ESP', 67, false],
          ['WG', 22, 'ESP', 67, false],
          ['ST', 18, 'ESP', 58, true],
          ['CB', 17, 'ESP', 56, true]
        ]))
      },

      /* ================= Las Palmas ================= */
      {
        name: 'Las Palmas', short: 'LPA', city: 'Las Palmas',
        color1: '#fede00', color2: '#0066b3', rep: 62,
        squad: [
          { name: 'Jasper Cillessen', pos: 'GK', age: 35, nat: 'NED', ratingHint: 75, real: true, youth: false },
          { name: 'Álex Suárez', pos: 'FB', age: 27, nat: 'ESP', ratingHint: 70, real: true, youth: false },
          { name: 'Sergi Cardona', pos: 'FB', age: 25, nat: 'ESP', ratingHint: 70, real: true, youth: false },
          { name: 'Saúl Coco', pos: 'CB', age: 25, nat: 'GNQ', ratingHint: 72, real: true, youth: false },
          { name: 'Mika Mármol', pos: 'CB', age: 23, nat: 'ESP', ratingHint: 71, real: true, youth: false },
          { name: 'Kirian Rodríguez', pos: 'CM', age: 28, nat: 'ESP', ratingHint: 74, real: true, youth: false },
          { name: 'Javi Muñoz', pos: 'CM', age: 26, nat: 'ESP', ratingHint: 71, real: true, youth: false },
          { name: 'Alberto Moleiro', pos: 'AM', age: 21, nat: 'ESP', ratingHint: 75, real: true, youth: false },
          { name: 'Sandro Ramírez', pos: 'WG', age: 29, nat: 'ESP', ratingHint: 71, real: true, youth: false },
          { name: 'Fábio Silva', pos: 'ST', age: 22, nat: 'POR', ratingHint: 73, real: true, youth: false },
          { name: 'Marc Cardona', pos: 'ST', age: 29, nat: 'ESP', ratingHint: 70, real: true, youth: false }
        ].concat(fillers('LPA', [
          ['GK', 23, 'ESP', 63, false],
          ['CB', 22, 'ESP', 66, false],
          ['FB', 21, 'ESP', 65, false],
          ['DM', 24, 'ESP', 67, false],
          ['CM', 23, 'ESP', 67, false],
          ['WG', 22, 'ESP', 67, false],
          ['ST', 18, 'ESP', 58, true],
          ['AM', 17, 'ESP', 56, true]
        ]))
      },

      /* ================= Alavés ================= */
      {
        name: 'Deportivo Alavés', short: 'ALA', city: 'Vitoria-Gasteiz',
        color1: '#0761af', color2: '#ffffff', rep: 61,
        squad: [
          { name: 'Antonio Sivera', pos: 'GK', age: 28, nat: 'ESP', ratingHint: 73, real: true, youth: false },
          { name: 'Nahuel Tenaglia', pos: 'FB', age: 28, nat: 'ARG', ratingHint: 70, real: true, youth: false },
          { name: 'Manu Sánchez', pos: 'FB', age: 24, nat: 'ESP', ratingHint: 70, real: true, youth: false },
          { name: 'Abdel Abqar', pos: 'CB', age: 25, nat: 'MAR', ratingHint: 72, real: true, youth: false },
          { name: 'Antonio Blanco', pos: 'DM', age: 24, nat: 'ESP', ratingHint: 72, real: true, youth: false },
          { name: 'Ander Guevara', pos: 'CM', age: 27, nat: 'ESP', ratingHint: 70, real: true, youth: false },
          { name: 'Carlos Vicente', pos: 'WG', age: 25, nat: 'ESP', ratingHint: 71, real: true, youth: false },
          { name: 'Toni Martínez', pos: 'ST', age: 27, nat: 'ESP', ratingHint: 72, real: true, youth: false },
          { name: 'Kike García', pos: 'ST', age: 34, nat: 'ESP', ratingHint: 71, real: true, youth: false }
        ].concat(fillers('ALA', [
          ['GK', 23, 'ESP', 63, false],
          ['CB', 22, 'ESP', 66, false],
          ['CB', 27, 'ESP', 70, false],
          ['FB', 21, 'ESP', 65, false],
          ['DM', 24, 'ESP', 67, false],
          ['CM', 23, 'ESP', 67, false],
          ['AM', 26, 'ESP', 70, false],
          ['WG', 22, 'ESP', 68, false],
          ['ST', 18, 'ESP', 58, true],
          ['CB', 17, 'ESP', 56, true]
        ]))
      },

      /* ================= Espanyol ================= */
      {
        name: 'Espanyol', short: 'ESP', city: 'Barcelona',
        color1: '#007fc8', color2: '#ffffff', rep: 60,
        squad: [
          { name: 'Joan García', pos: 'GK', age: 23, nat: 'ESP', ratingHint: 76, real: true, youth: false },
          { name: 'Omar El Hilali', pos: 'FB', age: 21, nat: 'MAR', ratingHint: 70, real: true, youth: false },
          { name: 'Brian Oliván', pos: 'FB', age: 30, nat: 'ESP', ratingHint: 70, real: true, youth: false },
          { name: 'Sergi Gómez', pos: 'CB', age: 32, nat: 'ESP', ratingHint: 71, real: true, youth: false },
          { name: 'Leandro Cabrera', pos: 'CB', age: 33, nat: 'URU', ratingHint: 72, real: true, youth: false },
          { name: 'Pol Lozano', pos: 'DM', age: 25, nat: 'ESP', ratingHint: 71, real: true, youth: false },
          { name: 'Edu Expósito', pos: 'CM', age: 28, nat: 'ESP', ratingHint: 73, real: true, youth: false },
          { name: 'Javi Puado', pos: 'WG', age: 26, nat: 'ESP', ratingHint: 74, real: true, youth: false },
          { name: 'Jofre Carreras', pos: 'WG', age: 23, nat: 'ESP', ratingHint: 69, real: true, youth: false },
          { name: 'Roberto Fernández', pos: 'ST', age: 24, nat: 'ESP', ratingHint: 70, real: true, youth: false }
        ].concat(fillers('ESP', [
          ['GK', 23, 'ESP', 63, false],
          ['CB', 22, 'ESP', 66, false],
          ['FB', 21, 'ESP', 65, false],
          ['DM', 24, 'ESP', 67, false],
          ['CM', 23, 'ESP', 67, false],
          ['AM', 26, 'ESP', 70, false],
          ['WG', 22, 'ESP', 68, false],
          ['ST', 27, 'ESP', 71, false],
          ['ST', 18, 'ESP', 58, true],
          ['CB', 17, 'ESP', 56, true]
        ]))
      },

      /* ================= Leganés ================= */
      {
        name: 'Leganés', short: 'LEG', city: 'Leganés',
        color1: '#005bac', color2: '#ffffff', rep: 58,
        squad: [
          { name: 'Marko Dmitrović', pos: 'GK', age: 32, nat: 'SRB', ratingHint: 74, real: true, youth: false },
          { name: 'Valentin Rosier', pos: 'FB', age: 28, nat: 'FRA', ratingHint: 70, real: true, youth: false },
          { name: 'Jorge Sáenz', pos: 'CB', age: 27, nat: 'ESP', ratingHint: 70, real: true, youth: false },
          { name: 'Sergio González', pos: 'CB', age: 28, nat: 'ESP', ratingHint: 70, real: true, youth: false },
          { name: 'Yvan Neyou', pos: 'DM', age: 27, nat: 'CMR', ratingHint: 70, real: true, youth: false },
          { name: 'Seydouba Cissé', pos: 'CM', age: 27, nat: 'GUI', ratingHint: 70, real: true, youth: false },
          { name: 'Óscar Rodríguez', pos: 'AM', age: 26, nat: 'ESP', ratingHint: 72, real: true, youth: false },
          { name: 'Juan Cruz', pos: 'WG', age: 32, nat: 'ESP', ratingHint: 69, real: false, youth: false },
          { name: 'Munir El Haddadi', pos: 'WG', age: 29, nat: 'MAR', ratingHint: 72, real: true, youth: false },
          { name: 'Dani Raba', pos: 'ST', age: 29, nat: 'ESP', ratingHint: 70, real: true, youth: false }
        ].concat(fillers('LEG', [
          ['GK', 23, 'ESP', 62, false],
          ['CB', 22, 'ESP', 65, false],
          ['FB', 21, 'ESP', 64, false],
          ['DM', 24, 'ESP', 66, false],
          ['CM', 23, 'ESP', 66, false],
          ['AM', 26, 'ESP', 69, false],
          ['WG', 22, 'ESP', 67, false],
          ['ST', 27, 'ESP', 70, false],
          ['ST', 18, 'ESP', 57, true],
          ['CB', 17, 'ESP', 55, true]
        ]))
      },

      /* ================= Valladolid ================= */
      {
        name: 'Real Valladolid', short: 'VLL', city: 'Valladolid',
        color1: '#921a83', color2: '#ffffff', rep: 56,
        squad: [
          { name: 'Karl Hein', pos: 'GK', age: 22, nat: 'EST', ratingHint: 70, real: true, youth: false },
          { name: 'Luis Pérez', pos: 'FB', age: 28, nat: 'ESP', ratingHint: 68, real: true, youth: false },
          { name: 'David Torres', pos: 'CB', age: 26, nat: 'ESP', ratingHint: 68, real: true, youth: false },
          { name: 'Javi Sánchez', pos: 'CB', age: 27, nat: 'ESP', ratingHint: 70, real: true, youth: false },
          { name: 'Kike Pérez', pos: 'CM', age: 27, nat: 'ESP', ratingHint: 69, real: true, youth: false },
          { name: 'Mario Martín', pos: 'CM', age: 21, nat: 'ESP', ratingHint: 68, real: true, youth: false },
          { name: 'Iván Sánchez', pos: 'WG', age: 31, nat: 'ESP', ratingHint: 69, real: true, youth: false },
          { name: 'Raúl Moro', pos: 'WG', age: 22, nat: 'ESP', ratingHint: 69, real: true, youth: false },
          { name: 'Marcos André', pos: 'ST', age: 28, nat: 'BRA', ratingHint: 70, real: true, youth: false }
        ].concat(fillers('VLL', [
          ['GK', 23, 'ESP', 61, false],
          ['CB', 22, 'ESP', 64, false],
          ['FB', 21, 'ESP', 63, false],
          ['DM', 24, 'ESP', 65, false],
          ['CM', 23, 'ESP', 65, false],
          ['AM', 26, 'ESP', 68, false],
          ['WG', 22, 'ESP', 66, false],
          ['ST', 27, 'ESP', 69, false],
          ['ST', 18, 'ESP', 56, true],
          ['CB', 17, 'ESP', 54, true]
        ]))
      }

    ]
  });
})();
