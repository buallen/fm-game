/* db-nations.js — load #9 (after contract+i18n+db-leagues, before data.js)
 * ---------------------------------------------------------------------------
 * Major international football national-team seed data for FM (data layer).
 *
 * LOAD-TIME, register ONLY. This module's IIFE body touches ONLY FM.DB
 * (via FM.DB.addNation) and reads FM constants. It calls NO other FM.* module
 * (IRON RULE — db-*.js may only mutate the FM.DB container at load time).
 *
 * ── IP & ACCURACY (per contract §16) ──────────────────────────────────────
 *   - Club / player NAMES are public-fact labels used for a personal,
 *     non-commercial retro game (real:true).
 *   - EVERY numeric value here (ratingHint) is an ORIGINAL, approximate,
 *     NON-OFFICIAL estimate by the author, banded purely from public esteem +
 *     position. NONE of it is copied from FM / FIFA / EA / any official or
 *     third-party rating database.
 *   - Bands used (contract §2.3): elite 85-92 / starter 75-84 / role 65-74 /
 *     youth-or-prospect 55-70.
 *   - Uncertain entries are marked real:false; all algorithmic-name fillers are
 *     real:false. No derogatory / private content — only name/pos/age/nat.
 *   - Data is approximate, non-official and may be outdated; the game flags this
 *     prominently (FM.DISCLAIMER) and lets the user edit/correct it.
 *
 * DBNation shape (contract §2.4): { name, code, squad:[DBPlayer] }
 * DBPlayer shape (contract §2.3): { name, pos, age, nat, ratingHint, real, youth }
 *   pos ∈ FM.POS_DETAIL = GK,CB,FB,DM,CM,AM,WG,ST ; code/nat = 3-letter UPPER.
 *
 * Nations are reserved for a future international mode; buildWorld does NOT
 * require them. Each squad carries ~18-22 players: a core of real first-teamers
 * plus a few algorithmic real:false fillers (and a youth tag or two) so squads
 * are full without over-claiming specific real call-ups.
 * ========================================================================= */
;(function () {
  'use strict';

  if (!window.FM || !FM.DB) {
    throw new Error('[db-nations] FM.DB missing (check module load order)');
  }

  // ---- tiny load-time helpers (pure; no FM.* module calls) ----------------
  // p(): build a real DBPlayer label. f(): build an algorithmic filler.
  function p(name, pos, age, nat, ratingHint, youth) {
    return {
      name: name, pos: pos, age: age, nat: nat,
      ratingHint: ratingHint, real: true, youth: !!youth
    };
  }

  // Algorithmic filler-name pools (generic, non-real, marked real:false). These
  // are intentionally plausible-but-invented so squads pad to ~20 without
  // claiming a specific real person at a position we are unsure about.
  var FILLER_FIRST = [
    'Marco', 'Luca', 'Diego', 'Andre', 'Tomas', 'Stefan', 'Niko', 'Pavel',
    'Sergi', 'Mateo', 'Bruno', 'Iker', 'Yann', 'Erik', 'Daan', 'Joao',
    'Adam', 'Felix', 'Omar', 'Kenji', 'Leo', 'Ivan', 'Theo', 'Ruben'
  ];
  var FILLER_LAST = [
    'Bauer', 'Costa', 'Moreno', 'Silva', 'Novak', 'Petrov', 'Hansen', 'Kovac',
    'Romano', 'Dubois', 'Vermeer', 'Fischer', 'Larsen', 'Mendez', 'Okafor',
    'Sato', 'Bianchi', 'Walsh', 'Dimitrov', 'Pereira', 'Haraldsson', 'Reyes'
  ];

  // Deterministic-ish index walker so fillers are stable per call site without
  // any RNG dependency (load-time must stay pure & reproducible).
  var _fillerSeq = 0;
  function f(pos, age, nat, ratingHint, youth) {
    var a = FILLER_FIRST[_fillerSeq % FILLER_FIRST.length];
    var b = FILLER_LAST[(_fillerSeq * 7 + 3) % FILLER_LAST.length];
    _fillerSeq++;
    return {
      name: a + ' ' + b, pos: pos, age: age, nat: nat,
      ratingHint: ratingHint, real: false, youth: !!youth
    };
  }

  /* =======================================================================
   * NATIONS
   * Each squad: ~18-22 players. Real well-known internationals → real:true.
   * Fillers (real:false) cover bench/depth so the squad is complete.
   * ratingHint = author's original estimate (banded by esteem + position).
   * ===================================================================== */

  // --- ARGENTINA (ARG) ---
  FM.DB.addNation({
    name: 'Argentina', code: 'ARG',
    squad: [
      p('Emiliano Martinez', 'GK', 32, 'ARG', 86),
      p('Geronimo Rulli', 'GK', 32, 'ARG', 74),
      p('Cristian Romero', 'CB', 26, 'ARG', 85),
      p('Lisandro Martinez', 'CB', 27, 'ARG', 83),
      p('Nicolas Otamendi', 'CB', 36, 'ARG', 78),
      p('Nahuel Molina', 'FB', 27, 'ARG', 79),
      p('Nicolas Tagliafico', 'FB', 32, 'ARG', 78),
      p('Gonzalo Montiel', 'FB', 28, 'ARG', 76),
      p('Rodrigo De Paul', 'CM', 30, 'ARG', 83),
      p('Enzo Fernandez', 'CM', 24, 'ARG', 84),
      p('Alexis Mac Allister', 'CM', 26, 'ARG', 85),
      p('Leandro Paredes', 'DM', 30, 'ARG', 78),
      p('Lionel Messi', 'AM', 38, 'ARG', 90),
      p('Giovani Lo Celso', 'AM', 29, 'ARG', 79),
      p('Angel Di Maria', 'WG', 37, 'ARG', 80),
      p('Nico Gonzalez', 'WG', 27, 'ARG', 78),
      p('Julian Alvarez', 'ST', 25, 'ARG', 86),
      p('Lautaro Martinez', 'ST', 28, 'ARG', 87),
      p('Alejandro Garnacho', 'WG', 21, 'ARG', 79),
      p('Valentin Carboni', 'AM', 20, 'ARG', 68),
      f('CB', 24, 'ARG', 70),
      f('DM', 23, 'ARG', 69)
    ]
  });

  // --- BRAZIL (BRA) ---
  FM.DB.addNation({
    name: 'Brazil', code: 'BRA',
    squad: [
      p('Alisson', 'GK', 33, 'BRA', 87),
      p('Ederson', 'GK', 32, 'BRA', 84),
      p('Marquinhos', 'CB', 31, 'BRA', 84),
      p('Gabriel Magalhaes', 'CB', 28, 'BRA', 83),
      p('Eder Militao', 'CB', 28, 'BRA', 82),
      p('Danilo', 'FB', 34, 'BRA', 76),
      p('Vanderson', 'FB', 24, 'BRA', 75),
      p('Wendell', 'FB', 32, 'BRA', 72),
      p('Casemiro', 'DM', 33, 'BRA', 80),
      p('Bruno Guimaraes', 'CM', 28, 'BRA', 84),
      p('Lucas Paqueta', 'AM', 28, 'BRA', 81),
      p('Andreas Pereira', 'CM', 29, 'BRA', 74),
      p('Vinicius Junior', 'WG', 25, 'BRA', 89),
      p('Rodrygo', 'WG', 25, 'BRA', 85),
      p('Raphinha', 'WG', 29, 'BRA', 84),
      p('Savinho', 'WG', 21, 'BRA', 78),
      p('Endrick', 'ST', 19, 'BRA', 75),
      p('Matheus Cunha', 'ST', 26, 'BRA', 80),
      p('Joao Pedro', 'ST', 24, 'BRA', 78),
      p('Estevao', 'WG', 18, 'BRA', 72, true),
      f('CB', 25, 'BRA', 71),
      f('DM', 24, 'BRA', 70)
    ]
  });

  // --- FRANCE (FRA) ---
  FM.DB.addNation({
    name: 'France', code: 'FRA',
    squad: [
      p('Mike Maignan', 'GK', 30, 'FRA', 85),
      p('Brice Samba', 'GK', 31, 'FRA', 75),
      p('William Saliba', 'CB', 24, 'FRA', 85),
      p('Dayot Upamecano', 'CB', 27, 'FRA', 82),
      p('Ibrahima Konate', 'CB', 26, 'FRA', 82),
      p('Jules Kounde', 'FB', 27, 'FRA', 83),
      p('Theo Hernandez', 'FB', 28, 'FRA', 83),
      p('Lucas Digne', 'FB', 32, 'FRA', 74),
      p('Aurelien Tchouameni', 'DM', 25, 'FRA', 85),
      p('Eduardo Camavinga', 'CM', 23, 'FRA', 83),
      p('Adrien Rabiot', 'CM', 30, 'FRA', 80),
      p('Warren Zaire-Emery', 'CM', 19, 'FRA', 78),
      p('Antoine Griezmann', 'AM', 34, 'FRA', 83),
      p('Kylian Mbappe', 'ST', 27, 'FRA', 91),
      p('Ousmane Dembele', 'WG', 28, 'FRA', 85),
      p('Bradley Barcola', 'WG', 23, 'FRA', 80),
      p('Michael Olise', 'WG', 24, 'FRA', 83),
      p('Marcus Thuram', 'ST', 28, 'FRA', 82),
      p('Randal Kolo Muani', 'ST', 27, 'FRA', 79),
      p('Manu Kone', 'DM', 24, 'FRA', 77),
      f('CB', 25, 'FRA', 72),
      f('FB', 23, 'FRA', 71)
    ]
  });

  // --- ENGLAND (ENG) ---
  FM.DB.addNation({
    name: 'England', code: 'ENG',
    squad: [
      p('Jordan Pickford', 'GK', 31, 'ENG', 83),
      p('Dean Henderson', 'GK', 28, 'ENG', 76),
      p('John Stones', 'CB', 31, 'ENG', 83),
      p('Marc Guehi', 'CB', 25, 'ENG', 81),
      p('Ezri Konsa', 'CB', 28, 'ENG', 77),
      p('Trent Alexander-Arnold', 'FB', 27, 'ENG', 85),
      p('Kyle Walker', 'FB', 35, 'ENG', 79),
      p('Lewis Hall', 'FB', 21, 'ENG', 75),
      p('Declan Rice', 'DM', 27, 'ENG', 86),
      p('Jude Bellingham', 'CM', 22, 'ENG', 88),
      p('Kobbie Mainoo', 'CM', 20, 'ENG', 79),
      p('Conor Gallagher', 'CM', 25, 'ENG', 77),
      p('Phil Foden', 'AM', 25, 'ENG', 86),
      p('Cole Palmer', 'AM', 23, 'ENG', 85),
      p('Bukayo Saka', 'WG', 24, 'ENG', 86),
      p('Anthony Gordon', 'WG', 24, 'ENG', 80),
      p('Jarrod Bowen', 'WG', 28, 'ENG', 79),
      p('Harry Kane', 'ST', 32, 'ENG', 89),
      p('Ollie Watkins', 'ST', 29, 'ENG', 81),
      p('Eberechi Eze', 'AM', 27, 'ENG', 80),
      f('CB', 24, 'ENG', 72),
      f('GK', 23, 'ENG', 70)
    ]
  });

  // --- SPAIN (ESP) ---
  FM.DB.addNation({
    name: 'Spain', code: 'ESP',
    squad: [
      p('Unai Simon', 'GK', 28, 'ESP', 83),
      p('David Raya', 'GK', 30, 'ESP', 82),
      p('Robin Le Normand', 'CB', 29, 'ESP', 81),
      p('Aymeric Laporte', 'CB', 31, 'ESP', 80),
      p('Pau Cubarsi', 'CB', 18, 'ESP', 78, true),
      p('Dani Carvajal', 'FB', 33, 'ESP', 82),
      p('Marc Cucurella', 'FB', 27, 'ESP', 80),
      p('Alejandro Grimaldo', 'FB', 30, 'ESP', 80),
      p('Rodri', 'DM', 29, 'ESP', 89),
      p('Martin Zubimendi', 'DM', 26, 'ESP', 82),
      p('Pedri', 'CM', 23, 'ESP', 87),
      p('Gavi', 'CM', 21, 'ESP', 82),
      p('Fabian Ruiz', 'CM', 29, 'ESP', 81),
      p('Mikel Merino', 'CM', 29, 'ESP', 79),
      p('Lamine Yamal', 'WG', 18, 'ESP', 86, true),
      p('Nico Williams', 'WG', 23, 'ESP', 84),
      p('Dani Olmo', 'AM', 27, 'ESP', 83),
      p('Mikel Oyarzabal', 'ST', 28, 'ESP', 80),
      p('Alvaro Morata', 'ST', 33, 'ESP', 78),
      p('Ferran Torres', 'WG', 25, 'ESP', 78),
      f('CB', 24, 'ESP', 72),
      f('FB', 23, 'ESP', 70)
    ]
  });

  // --- GERMANY (GER) ---
  FM.DB.addNation({
    name: 'Germany', code: 'GER',
    squad: [
      p('Marc-Andre ter Stegen', 'GK', 33, 'GER', 85),
      p('Oliver Baumann', 'GK', 35, 'GER', 74),
      p('Antonio Rudiger', 'CB', 32, 'GER', 84),
      p('Jonathan Tah', 'CB', 29, 'GER', 81),
      p('Nico Schlotterbeck', 'CB', 26, 'GER', 80),
      p('Joshua Kimmich', 'FB', 30, 'GER', 85),
      p('David Raum', 'FB', 27, 'GER', 78),
      p('Maximilian Mittelstadt', 'FB', 28, 'GER', 75),
      p('Robert Andrich', 'DM', 31, 'GER', 78),
      p('Pascal Gross', 'CM', 34, 'GER', 76),
      p('Florian Wirtz', 'AM', 22, 'GER', 87),
      p('Jamal Musiala', 'AM', 22, 'GER', 88),
      p('Leroy Sane', 'WG', 30, 'GER', 82),
      p('Serge Gnabry', 'WG', 30, 'GER', 80),
      p('Karim Adeyemi', 'WG', 23, 'GER', 78),
      p('Kai Havertz', 'ST', 26, 'GER', 82),
      p('Niclas Fullkrug', 'ST', 32, 'GER', 78),
      p('Deniz Undav', 'ST', 29, 'GER', 77),
      p('Aleksandar Pavlovic', 'DM', 21, 'GER', 76),
      p('Angelo Stiller', 'CM', 24, 'GER', 76),
      f('CB', 24, 'GER', 71),
      f('GK', 23, 'GER', 70)
    ]
  });

  // --- ITALY (ITA) ---
  FM.DB.addNation({
    name: 'Italy', code: 'ITA',
    squad: [
      p('Gianluigi Donnarumma', 'GK', 26, 'ITA', 87),
      p('Guglielmo Vicario', 'GK', 29, 'ITA', 80),
      p('Alessandro Bastoni', 'CB', 26, 'ITA', 84),
      p('Riccardo Calafiori', 'CB', 23, 'ITA', 80),
      p('Giovanni Di Lorenzo', 'FB', 32, 'ITA', 80),
      p('Federico Dimarco', 'FB', 28, 'ITA', 82),
      p('Andrea Cambiaso', 'FB', 25, 'ITA', 79),
      p('Alessandro Buongiorno', 'CB', 26, 'ITA', 79),
      p('Nicolo Barella', 'CM', 28, 'ITA', 85),
      p('Sandro Tonali', 'DM', 25, 'ITA', 83),
      p('Davide Frattesi', 'CM', 26, 'ITA', 79),
      p('Lorenzo Pellegrini', 'AM', 29, 'ITA', 78),
      p('Federico Chiesa', 'WG', 28, 'ITA', 81),
      p('Nicolo Zaniolo', 'WG', 26, 'ITA', 75),
      p('Mateo Retegui', 'ST', 26, 'ITA', 79),
      p('Moise Kean', 'ST', 25, 'ITA', 79),
      p('Giacomo Raspadori', 'ST', 25, 'ITA', 76),
      p('Samuele Ricci', 'DM', 24, 'ITA', 76),
      f('CB', 24, 'ITA', 71),
      f('WG', 23, 'ITA', 70)
    ]
  });

  // --- PORTUGAL (POR) ---
  FM.DB.addNation({
    name: 'Portugal', code: 'POR',
    squad: [
      p('Diogo Costa', 'GK', 26, 'POR', 84),
      p('Jose Sa', 'GK', 32, 'POR', 76),
      p('Ruben Dias', 'CB', 28, 'POR', 86),
      p('Pepe', 'CB', 42, 'POR', 75),
      p('Goncalo Inacio', 'CB', 24, 'POR', 80),
      p('Joao Cancelo', 'FB', 31, 'POR', 82),
      p('Nuno Mendes', 'FB', 23, 'POR', 83),
      p('Diogo Dalot', 'FB', 26, 'POR', 80),
      p('Ruben Neves', 'DM', 28, 'POR', 80),
      p('Joao Palhinha', 'DM', 30, 'POR', 81),
      p('Bruno Fernandes', 'AM', 31, 'POR', 86),
      p('Vitinha', 'CM', 25, 'POR', 84),
      p('Bernardo Silva', 'AM', 31, 'POR', 86),
      p('Joao Neves', 'CM', 21, 'POR', 82),
      p('Rafael Leao', 'WG', 26, 'POR', 84),
      p('Pedro Neto', 'WG', 25, 'POR', 79),
      p('Francisco Conceicao', 'WG', 23, 'POR', 77),
      p('Cristiano Ronaldo', 'ST', 40, 'POR', 82),
      p('Goncalo Ramos', 'ST', 24, 'POR', 79),
      p('Diogo Jota', 'ST', 29, 'POR', 81),
      f('CB', 24, 'POR', 71),
      f('CM', 23, 'POR', 70)
    ]
  });

  // --- NETHERLANDS (NED) ---
  FM.DB.addNation({
    name: 'Netherlands', code: 'NED',
    squad: [
      p('Bart Verbruggen', 'GK', 23, 'NED', 80),
      p('Mark Flekken', 'GK', 32, 'NED', 76),
      p('Virgil van Dijk', 'CB', 34, 'NED', 86),
      p('Matthijs de Ligt', 'CB', 26, 'NED', 83),
      p('Stefan de Vrij', 'CB', 33, 'NED', 78),
      p('Denzel Dumfries', 'FB', 29, 'NED', 80),
      p('Nathan Ake', 'CB', 30, 'NED', 81),
      p('Micky van de Ven', 'CB', 24, 'NED', 81),
      p('Frenkie de Jong', 'CM', 28, 'NED', 86),
      p('Tijjani Reijnders', 'CM', 27, 'NED', 82),
      p('Ryan Gravenberch', 'CM', 23, 'NED', 82),
      p('Jerdy Schouten', 'DM', 28, 'NED', 77),
      p('Cody Gakpo', 'WG', 26, 'NED', 83),
      p('Xavi Simons', 'AM', 22, 'NED', 83),
      p('Donyell Malen', 'WG', 26, 'NED', 78),
      p('Memphis Depay', 'ST', 31, 'NED', 81),
      p('Joshua Zirkzee', 'ST', 24, 'NED', 78),
      p('Brian Brobbey', 'ST', 23, 'NED', 76),
      f('FB', 24, 'NED', 71),
      f('DM', 23, 'NED', 70)
    ]
  });

  // --- BELGIUM (BEL) ---
  FM.DB.addNation({
    name: 'Belgium', code: 'BEL',
    squad: [
      p('Koen Casteels', 'GK', 33, 'BEL', 80),
      p('Matz Sels', 'GK', 33, 'BEL', 77),
      p('Wout Faes', 'CB', 27, 'BEL', 77),
      p('Zeno Debast', 'CB', 22, 'BEL', 76),
      p('Arthur Theate', 'CB', 25, 'BEL', 76),
      p('Timothy Castagne', 'FB', 29, 'BEL', 77),
      p('Maxim De Cuyper', 'FB', 25, 'BEL', 74),
      p('Amadou Onana', 'DM', 24, 'BEL', 80),
      p('Youri Tielemans', 'CM', 28, 'BEL', 81),
      p('Kevin De Bruyne', 'AM', 34, 'BEL', 87),
      p('Charles De Ketelaere', 'AM', 24, 'BEL', 79),
      p('Jeremy Doku', 'WG', 23, 'BEL', 82),
      p('Leandro Trossard', 'WG', 30, 'BEL', 80),
      p('Dodi Lukebakio', 'WG', 28, 'BEL', 76),
      p('Romelu Lukaku', 'ST', 32, 'BEL', 82),
      p('Loïs Openda', 'ST', 25, 'BEL', 81),
      p('Johan Bakayoko', 'WG', 22, 'BEL', 77),
      p('Orel Mangala', 'CM', 27, 'BEL', 75),
      f('CB', 24, 'BEL', 70),
      f('FB', 23, 'BEL', 69)
    ]
  });

  // --- CROATIA (CRO) ---
  FM.DB.addNation({
    name: 'Croatia', code: 'CRO',
    squad: [
      p('Dominik Livakovic', 'GK', 30, 'CRO', 80),
      p('Ivica Ivusic', 'GK', 30, 'CRO', 73),
      p('Josko Gvardiol', 'CB', 23, 'CRO', 85),
      p('Josip Sutalo', 'CB', 25, 'CRO', 77),
      p('Martin Erlic', 'CB', 27, 'CRO', 74),
      p('Josip Stanisic', 'FB', 25, 'CRO', 78),
      p('Borna Sosa', 'FB', 27, 'CRO', 75),
      p('Luka Modric', 'CM', 40, 'CRO', 83),
      p('Mateo Kovacic', 'CM', 31, 'CRO', 83),
      p('Marcelo Brozovic', 'DM', 33, 'CRO', 78),
      p('Lovro Majer', 'AM', 27, 'CRO', 78),
      p('Nikola Vlasic', 'AM', 28, 'CRO', 76),
      p('Mario Pasalic', 'CM', 30, 'CRO', 76),
      p('Ivan Perisic', 'WG', 36, 'CRO', 77),
      p('Andrej Kramaric', 'ST', 34, 'CRO', 77),
      p('Ante Budimir', 'ST', 34, 'CRO', 74),
      p('Igor Matanovic', 'ST', 22, 'CRO', 70),
      f('FB', 24, 'CRO', 69),
      f('WG', 23, 'CRO', 69),
      f('GK', 25, 'CRO', 68)
    ]
  });

  // --- URUGUAY (URU) ---
  FM.DB.addNation({
    name: 'Uruguay', code: 'URU',
    squad: [
      p('Sergio Rochet', 'GK', 32, 'URU', 76),
      p('Santiago Mele', 'GK', 28, 'URU', 71),
      p('Ronald Araujo', 'CB', 26, 'URU', 84),
      p('Jose Maria Gimenez', 'CB', 30, 'URU', 81),
      p('Sebastian Caceres', 'CB', 26, 'URU', 74),
      p('Nahitan Nandez', 'FB', 30, 'URU', 75),
      p('Mathias Olivera', 'FB', 28, 'URU', 76),
      p('Federico Valverde', 'CM', 27, 'URU', 87),
      p('Manuel Ugarte', 'DM', 24, 'URU', 79),
      p('Rodrigo Bentancur', 'CM', 28, 'URU', 80),
      p('Giorgian De Arrascaeta', 'AM', 31, 'URU', 80),
      p('Nicolas De La Cruz', 'AM', 28, 'URU', 77),
      p('Facundo Pellistri', 'WG', 24, 'URU', 73),
      p('Maximiliano Araujo', 'WG', 25, 'URU', 73),
      p('Darwin Nunez', 'ST', 26, 'URU', 81),
      p('Federico Vinas', 'ST', 27, 'URU', 72),
      p('Rodrigo Aguirre', 'ST', 31, 'URU', 71),
      f('CB', 24, 'URU', 69),
      f('CM', 23, 'URU', 68),
      f('FB', 22, 'URU', 67)
    ]
  });

  // --- COLOMBIA (COL) ---
  FM.DB.addNation({
    name: 'Colombia', code: 'COL',
    squad: [
      p('Camilo Vargas', 'GK', 36, 'COL', 75),
      p('David Ospina', 'GK', 37, 'COL', 74),
      p('Davinson Sanchez', 'CB', 29, 'COL', 79),
      p('Yerry Mina', 'CB', 31, 'COL', 76),
      p('Carlos Cuesta', 'CB', 26, 'COL', 73),
      p('Daniel Munoz', 'FB', 29, 'COL', 78),
      p('Johan Mojica', 'FB', 33, 'COL', 73),
      p('Richard Rios', 'CM', 25, 'COL', 78),
      p('Jefferson Lerma', 'DM', 31, 'COL', 76),
      p('James Rodriguez', 'AM', 34, 'COL', 80),
      p('Juan Fernando Quintero', 'AM', 32, 'COL', 74),
      p('Luis Diaz', 'WG', 28, 'COL', 85),
      p('Jhon Arias', 'WG', 28, 'COL', 77),
      p('Jhon Cordoba', 'ST', 32, 'COL', 73),
      p('Rafael Santos Borre', 'ST', 30, 'COL', 73),
      p('Jorge Carrascal', 'AM', 27, 'COL', 73),
      f('CB', 24, 'COL', 68),
      f('FB', 23, 'COL', 67),
      f('DM', 22, 'COL', 67)
    ]
  });

  // --- MEXICO (MEX) ---
  FM.DB.addNation({
    name: 'Mexico', code: 'MEX',
    squad: [
      p('Guillermo Ochoa', 'GK', 40, 'MEX', 74),
      p('Luis Malagon', 'GK', 28, 'MEX', 75),
      p('Cesar Montes', 'CB', 28, 'MEX', 75),
      p('Johan Vasquez', 'CB', 27, 'MEX', 76),
      p('Israel Reyes', 'CB', 25, 'MEX', 72),
      p('Jorge Sanchez', 'FB', 27, 'MEX', 72),
      p('Jesus Gallardo', 'FB', 31, 'MEX', 73),
      p('Edson Alvarez', 'DM', 28, 'MEX', 79),
      p('Luis Romo', 'CM', 30, 'MEX', 74),
      p('Carlos Rodriguez', 'CM', 28, 'MEX', 73),
      p('Orbelin Pineda', 'AM', 29, 'MEX', 75),
      p('Hirving Lozano', 'WG', 30, 'MEX', 78),
      p('Alexis Vega', 'WG', 28, 'MEX', 74),
      p('Diego Lainez', 'WG', 25, 'MEX', 72),
      p('Santiago Gimenez', 'ST', 24, 'MEX', 80),
      p('Raul Jimenez', 'ST', 34, 'MEX', 75),
      p('Cesar Huerta', 'WG', 25, 'MEX', 73),
      f('CB', 23, 'MEX', 68),
      f('FB', 22, 'MEX', 67),
      f('GK', 24, 'MEX', 66)
    ]
  });

  // --- USA (USA) ---
  FM.DB.addNation({
    name: 'United States', code: 'USA',
    squad: [
      p('Matt Turner', 'GK', 31, 'USA', 77),
      p('Patrick Schulte', 'GK', 25, 'USA', 72),
      p('Chris Richards', 'CB', 25, 'USA', 77),
      p('Tim Ream', 'CB', 38, 'USA', 73),
      p('Cameron Carter-Vickers', 'CB', 28, 'USA', 76),
      p('Sergino Dest', 'FB', 25, 'USA', 78),
      p('Antonee Robinson', 'FB', 28, 'USA', 79),
      p('Joe Scally', 'FB', 23, 'USA', 73),
      p('Tyler Adams', 'DM', 26, 'USA', 78),
      p('Weston McKennie', 'CM', 27, 'USA', 80),
      p('Yunus Musah', 'CM', 23, 'USA', 77),
      p('Gio Reyna', 'AM', 23, 'USA', 77),
      p('Christian Pulisic', 'WG', 27, 'USA', 84),
      p('Timothy Weah', 'WG', 25, 'USA', 76),
      p('Brenden Aaronson', 'AM', 25, 'USA', 75),
      p('Folarin Balogun', 'ST', 24, 'USA', 78),
      p('Ricardo Pepi', 'ST', 22, 'USA', 75),
      p('Malik Tillman', 'AM', 23, 'USA', 76),
      f('CB', 23, 'USA', 68),
      f('FB', 22, 'USA', 67)
    ]
  });

  // --- JAPAN (JPN) ---
  FM.DB.addNation({
    name: 'Japan', code: 'JPN',
    squad: [
      p('Zion Suzuki', 'GK', 23, 'JPN', 78),
      p('Daniel Schmidt', 'GK', 33, 'JPN', 73),
      p('Ko Itakura', 'CB', 28, 'JPN', 78),
      p('Takehiro Tomiyasu', 'CB', 27, 'JPN', 78),
      p('Shogo Taniguchi', 'CB', 34, 'JPN', 73),
      p('Hiroki Ito', 'CB', 26, 'JPN', 76),
      p('Yukinari Sugawara', 'FB', 25, 'JPN', 74),
      p('Hiroki Sakai', 'FB', 35, 'JPN', 72),
      p('Wataru Endo', 'DM', 32, 'JPN', 78),
      p('Hidemasa Morita', 'DM', 30, 'JPN', 76),
      p('Daichi Kamada', 'AM', 29, 'JPN', 79),
      p('Takefusa Kubo', 'WG', 24, 'JPN', 82),
      p('Kaoru Mitoma', 'WG', 28, 'JPN', 82),
      p('Junya Ito', 'WG', 32, 'JPN', 77),
      p('Ritsu Doan', 'WG', 27, 'JPN', 78),
      p('Ayase Ueda', 'ST', 27, 'JPN', 76),
      p('Takumi Minamino', 'AM', 30, 'JPN', 76),
      p('Koki Ogawa', 'ST', 28, 'JPN', 72),
      f('FB', 23, 'JPN', 67),
      f('CM', 22, 'JPN', 67)
    ]
  });

  // --- SENEGAL (SEN) ---
  FM.DB.addNation({
    name: 'Senegal', code: 'SEN',
    squad: [
      p('Edouard Mendy', 'GK', 33, 'SEN', 80),
      p('Seny Dieng', 'GK', 31, 'SEN', 73),
      p('Kalidou Koulibaly', 'CB', 34, 'SEN', 80),
      p('Abdou Diallo', 'CB', 29, 'SEN', 75),
      p('Moussa Niakhate', 'CB', 29, 'SEN', 75),
      p('Krepin Diatta', 'FB', 26, 'SEN', 75),
      p('Ismail Jakobs', 'FB', 26, 'SEN', 74),
      p('Idrissa Gueye', 'DM', 36, 'SEN', 76),
      p('Pape Matar Sarr', 'CM', 23, 'SEN', 79),
      p('Pape Gueye', 'DM', 26, 'SEN', 75),
      p('Lamine Camara', 'CM', 21, 'SEN', 76),
      p('Ismaila Sarr', 'WG', 27, 'SEN', 79),
      p('Sadio Mane', 'WG', 33, 'SEN', 82),
      p('Iliman Ndiaye', 'AM', 25, 'SEN', 77),
      p('Nicolas Jackson', 'ST', 24, 'SEN', 79),
      p('Habib Diarra', 'CM', 21, 'SEN', 74),
      p('Boulaye Dia', 'ST', 29, 'SEN', 75),
      f('CB', 24, 'SEN', 69),
      f('FB', 23, 'SEN', 68),
      f('GK', 25, 'SEN', 67)
    ]
  });

  // --- MOROCCO (MAR) ---
  FM.DB.addNation({
    name: 'Morocco', code: 'MAR',
    squad: [
      p('Yassine Bounou', 'GK', 34, 'MAR', 82),
      p('Munir Mohamedi', 'GK', 36, 'MAR', 72),
      p('Achraf Hakimi', 'FB', 27, 'MAR', 85),
      p('Noussair Mazraoui', 'FB', 28, 'MAR', 80),
      p('Nayef Aguerd', 'CB', 29, 'MAR', 79),
      p('Romain Saiss', 'CB', 35, 'MAR', 74),
      p('Achraf Dari', 'CB', 26, 'MAR', 73),
      p('Sofyan Amrabat', 'DM', 29, 'MAR', 78),
      p('Azzedine Ounahi', 'CM', 25, 'MAR', 77),
      p('Bilal El Khannouss', 'AM', 21, 'MAR', 77),
      p('Amir Richardson', 'CM', 23, 'MAR', 73),
      p('Hakim Ziyech', 'AM', 32, 'MAR', 78),
      p('Brahim Diaz', 'AM', 26, 'MAR', 81),
      p('Sofiane Boufal', 'WG', 32, 'MAR', 75),
      p('Youssef En-Nesyri', 'ST', 28, 'MAR', 78),
      p('Ayoub El Kaabi', 'ST', 32, 'MAR', 76),
      p('Eliesse Ben Seghir', 'WG', 20, 'MAR', 75),
      f('CB', 24, 'MAR', 69),
      f('FB', 23, 'MAR', 68),
      f('DM', 22, 'MAR', 67)
    ]
  });

  // --- DENMARK (DEN) ---
  FM.DB.addNation({
    name: 'Denmark', code: 'DEN',
    squad: [
      p('Kasper Schmeichel', 'GK', 39, 'DEN', 78),
      p('Mads Hermansen', 'GK', 25, 'DEN', 76),
      p('Andreas Christensen', 'CB', 29, 'DEN', 81),
      p('Joachim Andersen', 'CB', 29, 'DEN', 79),
      p('Jannik Vestergaard', 'CB', 33, 'DEN', 75),
      p('Joakim Maehle', 'FB', 28, 'DEN', 76),
      p('Rasmus Kristensen', 'FB', 28, 'DEN', 74),
      p('Victor Kristiansen', 'FB', 23, 'DEN', 74),
      p('Pierre-Emile Hojbjerg', 'DM', 30, 'DEN', 80),
      p('Morten Hjulmand', 'DM', 26, 'DEN', 78),
      p('Christian Eriksen', 'AM', 33, 'DEN', 80),
      p('Matt ORiley', 'CM', 25, 'DEN', 78),
      p('Mikkel Damsgaard', 'AM', 25, 'DEN', 77),
      p('Andreas Skov Olsen', 'WG', 26, 'DEN', 76),
      p('Jonas Wind', 'ST', 26, 'DEN', 76),
      p('Rasmus Hojlund', 'ST', 23, 'DEN', 79),
      p('Gustav Isaksen', 'WG', 24, 'DEN', 74),
      f('CB', 24, 'DEN', 68),
      f('CM', 23, 'DEN', 67),
      f('GK', 25, 'DEN', 66)
    ]
  });

  // --- SWITZERLAND (SUI) ---
  FM.DB.addNation({
    name: 'Switzerland', code: 'SUI',
    squad: [
      p('Yann Sommer', 'GK', 37, 'SUI', 81),
      p('Gregor Kobel', 'GK', 28, 'SUI', 82),
      p('Manuel Akanji', 'CB', 30, 'SUI', 82),
      p('Nico Elvedi', 'CB', 29, 'SUI', 76),
      p('Fabian Schar', 'CB', 33, 'SUI', 78),
      p('Ricardo Rodriguez', 'FB', 33, 'SUI', 74),
      p('Silvan Widmer', 'FB', 32, 'SUI', 73),
      p('Remo Freuler', 'CM', 33, 'SUI', 77),
      p('Granit Xhaka', 'DM', 33, 'SUI', 82),
      p('Denis Zakaria', 'DM', 28, 'SUI', 78),
      p('Fabian Rieder', 'AM', 23, 'SUI', 74),
      p('Xherdan Shaqiri', 'AM', 34, 'SUI', 76),
      p('Ruben Vargas', 'WG', 27, 'SUI', 76),
      p('Dan Ndoye', 'WG', 25, 'SUI', 76),
      p('Breel Embolo', 'ST', 28, 'SUI', 77),
      p('Zeki Amdouni', 'ST', 25, 'SUI', 75),
      p('Ardon Jashari', 'CM', 23, 'SUI', 75),
      f('CB', 24, 'SUI', 68),
      f('FB', 23, 'SUI', 67),
      f('WG', 22, 'SUI', 67)
    ]
  });

  // --- NIGERIA (NGA) ---
  FM.DB.addNation({
    name: 'Nigeria', code: 'NGA',
    squad: [
      p('Stanley Nwabali', 'GK', 29, 'NGA', 74),
      p('Maduka Okoye', 'GK', 26, 'NGA', 72),
      p('William Troost-Ekong', 'CB', 32, 'NGA', 76),
      p('Calvin Bassey', 'CB', 26, 'NGA', 78),
      p('Semi Ajayi', 'CB', 32, 'NGA', 73),
      p('Ola Aina', 'FB', 29, 'NGA', 77),
      p('Bright Osayi-Samuel', 'FB', 28, 'NGA', 73),
      p('Wilfred Ndidi', 'DM', 29, 'NGA', 79),
      p('Frank Onyeka', 'CM', 28, 'NGA', 73),
      p('Alex Iwobi', 'CM', 29, 'NGA', 78),
      p('Samuel Chukwueze', 'WG', 26, 'NGA', 78),
      p('Ademola Lookman', 'WG', 28, 'NGA', 83),
      p('Moses Simon', 'WG', 30, 'NGA', 76),
      p('Victor Osimhen', 'ST', 27, 'NGA', 87),
      p('Taiwo Awoniyi', 'ST', 28, 'NGA', 75),
      p('Cyriel Dessers', 'ST', 31, 'NGA', 73),
      p('Raphael Onyedika', 'DM', 24, 'NGA', 75),
      f('CB', 24, 'NGA', 68),
      f('FB', 23, 'NGA', 67),
      f('AM', 22, 'NGA', 67)
    ]
  });

  // --- SOUTH KOREA (KOR) ---
  FM.DB.addNation({
    name: 'South Korea', code: 'KOR',
    squad: [
      p('Kim Seung-gyu', 'GK', 35, 'KOR', 75),
      p('Jo Hyeon-woo', 'GK', 33, 'KOR', 75),
      p('Kim Min-jae', 'CB', 29, 'KOR', 84),
      p('Kim Young-gwon', 'CB', 35, 'KOR', 73),
      p('Jo Yu-min', 'CB', 28, 'KOR', 72),
      p('Kim Moon-hwan', 'FB', 30, 'KOR', 72),
      p('Lee Ki-je', 'FB', 34, 'KOR', 70),
      p('Hwang In-beom', 'CM', 29, 'KOR', 77),
      p('Park Yong-woo', 'DM', 32, 'KOR', 72),
      p('Lee Jae-sung', 'AM', 33, 'KOR', 76),
      p('Hwang Hee-chan', 'WG', 29, 'KOR', 78),
      p('Son Heung-min', 'WG', 33, 'KOR', 85),
      p('Lee Kang-in', 'AM', 24, 'KOR', 80),
      p('Jeong Woo-yeong', 'AM', 26, 'KOR', 73),
      p('Oh Hyeon-gyu', 'ST', 24, 'KOR', 73),
      p('Cho Gue-sung', 'ST', 27, 'KOR', 74),
      p('Bae Jun-ho', 'WG', 22, 'KOR', 73),
      f('CB', 23, 'KOR', 67),
      f('FB', 22, 'KOR', 66),
      f('CM', 21, 'KOR', 66)
    ]
  });

})();
