/* db-bundesliga.js — World DB module (load #5: after contract+i18n, before data)
 * ---------------------------------------------------------------------------
 * Registers the German top flight (Bundesliga) as a DBLeaguePayload.
 *
 * LOAD-TIME CONTRACT (see contract-v2.md §2, §8 and contract.js §16):
 *   - At load time this module may ONLY call FM.DB.register(payload).
 *   - It reads FM constants (FM.POS_DETAIL) but calls NO other FM.* module.
 *
 * IP & ACCURACY (see contract-v2.md §8 "IP & accuracy"):
 *   - Club + player names are public-fact labels only (real:true where I have
 *     reasonable confidence the player is/was associated with that club).
 *   - EVERY number here (ratingHint / rep) is MY OWN original, approximate,
 *     non-official estimate. NONE are copied from FM/FIFA or any third-party
 *     rating database. Bands used (contract §2.3):
 *        elite 85-92 / starter 75-84 / role 65-74 / youth-prospect 55-70.
 *   - Filler/depth players use algorithmic-style invented names with real:false.
 *   - Data is approximate and may be outdated; the game lets users edit it.
 * =========================================================================== */
;(function () {
  'use strict';
  if (!window.FM || !FM.DB) {
    throw new Error('[db-bundesliga] FM.DB missing (load order)');
  }

  FM.DB.register({
    id: 'bundesliga',
    name: '德国甲级联赛 (Bundesliga)',
    country: 'GER',
    tier: 1,
    clubs: [
      /* ============================================================ #1 */
      {
        name: 'Bayern München', short: 'BAY', city: 'München',
        color1: '#dc052d', color2: '#ffffff', rep: 92,
        squad: [
          { name: 'Manuel Neuer',       pos: 'GK', age: 38, nat: 'GER', ratingHint: 84, real: true,  youth: false },
          { name: 'Sven Ulreich',       pos: 'GK', age: 35, nat: 'GER', ratingHint: 70, real: true,  youth: false },
          { name: 'Dayot Upamecano',    pos: 'CB', age: 25, nat: 'FRA', ratingHint: 82, real: true,  youth: false },
          { name: 'Kim Min-jae',        pos: 'CB', age: 27, nat: 'KOR', ratingHint: 84, real: true,  youth: false },
          { name: 'Eric Dier',          pos: 'CB', age: 30, nat: 'ENG', ratingHint: 76, real: true,  youth: false },
          { name: 'Alphonso Davies',    pos: 'FB', age: 23, nat: 'CAN', ratingHint: 84, real: true,  youth: false },
          { name: 'Joshua Kimmich',     pos: 'FB', age: 29, nat: 'GER', ratingHint: 86, real: true,  youth: false },
          { name: 'Raphaël Guerreiro',  pos: 'FB', age: 30, nat: 'POR', ratingHint: 78, real: true,  youth: false },
          { name: 'Konrad Laimer',      pos: 'DM', age: 27, nat: 'AUT', ratingHint: 78, real: true,  youth: false },
          { name: 'Leon Goretzka',      pos: 'CM', age: 29, nat: 'GER', ratingHint: 81, real: true,  youth: false },
          { name: 'Jamal Musiala',      pos: 'AM', age: 21, nat: 'GER', ratingHint: 88, real: true,  youth: false },
          { name: 'Thomas Müller',      pos: 'AM', age: 34, nat: 'GER', ratingHint: 80, real: true,  youth: false },
          { name: 'Leroy Sané',         pos: 'WG', age: 28, nat: 'GER', ratingHint: 84, real: true,  youth: false },
          { name: 'Serge Gnabry',       pos: 'WG', age: 28, nat: 'GER', ratingHint: 82, real: true,  youth: false },
          { name: 'Kingsley Coman',     pos: 'WG', age: 28, nat: 'FRA', ratingHint: 82, real: true,  youth: false },
          { name: 'Harry Kane',         pos: 'ST', age: 30, nat: 'ENG', ratingHint: 90, real: true,  youth: false },
          { name: 'Mathys Tel',         pos: 'ST', age: 19, nat: 'FRA', ratingHint: 73, real: true,  youth: false },
          { name: 'Aleksandar Pavlović', pos: 'DM', age: 20, nat: 'GER', ratingHint: 74, real: true,  youth: false },
          { name: 'Lennart Brauschke',  pos: 'CB', age: 24, nat: 'GER', ratingHint: 66, real: false, youth: false },
          { name: 'Tobias Reinmann',    pos: 'CM', age: 22, nat: 'GER', ratingHint: 64, real: false, youth: false },
          { name: 'Maxim Falkner',      pos: 'GK', age: 18, nat: 'GER', ratingHint: 60, real: false, youth: true  },
          { name: 'Noah Steinkamp',     pos: 'CB', age: 17, nat: 'GER', ratingHint: 58, real: false, youth: true  },
          { name: 'Elias Grünberg',     pos: 'WG', age: 18, nat: 'GER', ratingHint: 62, real: false, youth: true  }
        ]
      },
      /* ============================================================ #2 */
      {
        name: 'Bayer 04 Leverkusen', short: 'B04', city: 'Leverkusen',
        color1: '#e32219', color2: '#000000', rep: 86,
        squad: [
          { name: 'Lukáš Hrádecký',     pos: 'GK', age: 34, nat: 'FIN', ratingHint: 80, real: true,  youth: false },
          { name: 'Matěj Kovář',        pos: 'GK', age: 24, nat: 'CZE', ratingHint: 70, real: true,  youth: false },
          { name: 'Jonathan Tah',       pos: 'CB', age: 28, nat: 'GER', ratingHint: 83, real: true,  youth: false },
          { name: 'Edmond Tapsoba',     pos: 'CB', age: 25, nat: 'BFA', ratingHint: 82, real: true,  youth: false },
          { name: 'Piero Hincapié',     pos: 'CB', age: 22, nat: 'ECU', ratingHint: 80, real: true,  youth: false },
          { name: 'Jeremie Frimpong',   pos: 'FB', age: 23, nat: 'NED', ratingHint: 83, real: true,  youth: false },
          { name: 'Alejandro Grimaldo',  pos: 'FB', age: 28, nat: 'ESP', ratingHint: 84, real: true,  youth: false },
          { name: 'Granit Xhaka',       pos: 'DM', age: 31, nat: 'SUI', ratingHint: 84, real: true,  youth: false },
          { name: 'Robert Andrich',     pos: 'DM', age: 29, nat: 'GER', ratingHint: 78, real: true,  youth: false },
          { name: 'Exequiel Palacios',  pos: 'CM', age: 25, nat: 'ARG', ratingHint: 79, real: true,  youth: false },
          { name: 'Florian Wirtz',      pos: 'AM', age: 21, nat: 'GER', ratingHint: 88, real: true,  youth: false },
          { name: 'Jonas Hofmann',      pos: 'WG', age: 31, nat: 'GER', ratingHint: 78, real: true,  youth: false },
          { name: 'Amine Adli',         pos: 'WG', age: 24, nat: 'MAR', ratingHint: 76, real: true,  youth: false },
          { name: 'Nathan Tella',       pos: 'WG', age: 24, nat: 'NGA', ratingHint: 75, real: true,  youth: false },
          { name: 'Victor Boniface',    pos: 'ST', age: 23, nat: 'NGA', ratingHint: 82, real: true,  youth: false },
          { name: 'Patrik Schick',      pos: 'ST', age: 28, nat: 'CZE', ratingHint: 80, real: true,  youth: false },
          { name: 'Adam Hložek',        pos: 'ST', age: 21, nat: 'CZE', ratingHint: 74, real: true,  youth: false },
          { name: 'Mika Hauenstein',    pos: 'CB', age: 23, nat: 'GER', ratingHint: 65, real: false, youth: false },
          { name: 'Lennard Vogtmann',   pos: 'CM', age: 25, nat: 'GER', ratingHint: 66, real: false, youth: false },
          { name: 'Cedric Bühl',        pos: 'GK', age: 18, nat: 'GER', ratingHint: 59, real: false, youth: true  },
          { name: 'Tarik Demirovic',    pos: 'AM', age: 17, nat: 'GER', ratingHint: 60, real: false, youth: true  },
          { name: 'Joël Adeyemi',       pos: 'ST', age: 18, nat: 'GER', ratingHint: 63, real: false, youth: true  }
        ]
      },
      /* ============================================================ #3 */
      {
        name: 'Borussia Dortmund', short: 'BVB', city: 'Dortmund',
        color1: '#fde100', color2: '#000000', rep: 85,
        squad: [
          { name: 'Gregor Kobel',       pos: 'GK', age: 26, nat: 'SUI', ratingHint: 84, real: true,  youth: false },
          { name: 'Alexander Meyer',    pos: 'GK', age: 33, nat: 'GER', ratingHint: 68, real: true,  youth: false },
          { name: 'Mats Hummels',       pos: 'CB', age: 35, nat: 'GER', ratingHint: 79, real: true,  youth: false },
          { name: 'Nico Schlotterbeck',  pos: 'CB', age: 24, nat: 'GER', ratingHint: 81, real: true,  youth: false },
          { name: 'Niklas Süle',        pos: 'CB', age: 28, nat: 'GER', ratingHint: 79, real: true,  youth: false },
          { name: 'Julian Ryerson',     pos: 'FB', age: 26, nat: 'NOR', ratingHint: 76, real: true,  youth: false },
          { name: 'Ian Maatsen',        pos: 'FB', age: 22, nat: 'NED', ratingHint: 76, real: true,  youth: false },
          { name: 'Marcel Sabitzer',    pos: 'CM', age: 30, nat: 'AUT', ratingHint: 79, real: true,  youth: false },
          { name: 'Emre Can',           pos: 'DM', age: 30, nat: 'GER', ratingHint: 78, real: true,  youth: false },
          { name: 'Felix Nmecha',       pos: 'CM', age: 23, nat: 'GER', ratingHint: 74, real: true,  youth: false },
          { name: 'Julian Brandt',      pos: 'AM', age: 27, nat: 'GER', ratingHint: 81, real: true,  youth: false },
          { name: 'Karim Adeyemi',      pos: 'WG', age: 22, nat: 'GER', ratingHint: 79, real: true,  youth: false },
          { name: 'Donyell Malen',      pos: 'WG', age: 25, nat: 'NED', ratingHint: 78, real: true,  youth: false },
          { name: 'Jadon Sancho',       pos: 'WG', age: 24, nat: 'ENG', ratingHint: 79, real: true,  youth: false },
          { name: 'Niclas Füllkrug',    pos: 'ST', age: 31, nat: 'GER', ratingHint: 79, real: true,  youth: false },
          { name: 'Sébastien Haller',   pos: 'ST', age: 29, nat: 'CIV', ratingHint: 77, real: true,  youth: false },
          { name: 'Salih Özcan',        pos: 'DM', age: 26, nat: 'TUR', ratingHint: 73, real: true,  youth: false },
          { name: 'Henrik Wessels',     pos: 'FB', age: 24, nat: 'GER', ratingHint: 66, real: false, youth: false },
          { name: 'Florian Buschmann',  pos: 'CB', age: 22, nat: 'GER', ratingHint: 64, real: false, youth: false },
          { name: 'Lasse Wiedemann',    pos: 'GK', age: 18, nat: 'GER', ratingHint: 59, real: false, youth: true  },
          { name: 'Kofi Bamberg',       pos: 'ST', age: 17, nat: 'GER', ratingHint: 61, real: false, youth: true  },
          { name: 'Milan Krause',       pos: 'CM', age: 18, nat: 'GER', ratingHint: 62, real: false, youth: true  }
        ]
      },
      /* ============================================================ #4 */
      {
        name: 'RB Leipzig', short: 'RBL', city: 'Leipzig',
        color1: '#dd0741', color2: '#001f47', rep: 83,
        squad: [
          { name: 'Péter Gulácsi',      pos: 'GK', age: 34, nat: 'HUN', ratingHint: 78, real: true,  youth: false },
          { name: 'Janis Blaswich',     pos: 'GK', age: 33, nat: 'GER', ratingHint: 72, real: true,  youth: false },
          { name: 'Willi Orbán',        pos: 'CB', age: 31, nat: 'HUN', ratingHint: 79, real: true,  youth: false },
          { name: 'Castello Lukeba',    pos: 'CB', age: 21, nat: 'FRA', ratingHint: 78, real: true,  youth: false },
          { name: 'Lukas Klostermann',  pos: 'CB', age: 28, nat: 'GER', ratingHint: 75, real: true,  youth: false },
          { name: 'David Raum',         pos: 'FB', age: 26, nat: 'GER', ratingHint: 79, real: true,  youth: false },
          { name: 'Benjamin Henrichs',  pos: 'FB', age: 27, nat: 'GER', ratingHint: 76, real: true,  youth: false },
          { name: 'Xavi Simons',        pos: 'AM', age: 21, nat: 'NED', ratingHint: 83, real: true,  youth: false },
          { name: 'Dani Olmo',          pos: 'AM', age: 26, nat: 'ESP', ratingHint: 82, real: true,  youth: false },
          { name: 'Amadou Haidara',     pos: 'CM', age: 26, nat: 'MLI', ratingHint: 76, real: true,  youth: false },
          { name: 'Kevin Kampl',        pos: 'DM', age: 33, nat: 'SVN', ratingHint: 74, real: true,  youth: false },
          { name: 'Nicolas Seiwald',    pos: 'DM', age: 23, nat: 'AUT', ratingHint: 75, real: true,  youth: false },
          { name: 'Loïs Openda',        pos: 'ST', age: 24, nat: 'BEL', ratingHint: 82, real: true,  youth: false },
          { name: 'Benjamin Šeško',     pos: 'ST', age: 21, nat: 'SVN', ratingHint: 80, real: true,  youth: false },
          { name: 'Yussuf Poulsen',     pos: 'ST', age: 30, nat: 'DEN', ratingHint: 73, real: true,  youth: false },
          { name: 'Christoph Baumgartner', pos: 'WG', age: 24, nat: 'AUT', ratingHint: 76, real: true,  youth: false },
          { name: 'Mohamed Simakan',    pos: 'CB', age: 24, nat: 'FRA', ratingHint: 77, real: true,  youth: false },
          { name: 'Florian Linnemann',  pos: 'WG', age: 22, nat: 'GER', ratingHint: 65, real: false, youth: false },
          { name: 'Jannik Hoffmann',    pos: 'CM', age: 24, nat: 'GER', ratingHint: 66, real: false, youth: false },
          { name: 'Bastian Köhler',     pos: 'GK', age: 18, nat: 'GER', ratingHint: 58, real: false, youth: true  },
          { name: 'Aaron Mensah',       pos: 'FB', age: 17, nat: 'GER', ratingHint: 60, real: false, youth: true  },
          { name: 'Timo Reichelt',      pos: 'ST', age: 18, nat: 'GER', ratingHint: 63, real: false, youth: true  }
        ]
      },
      /* ============================================================ #5 */
      {
        name: 'VfB Stuttgart', short: 'VFB', city: 'Stuttgart',
        color1: '#e30613', color2: '#ffffff', rep: 78,
        squad: [
          { name: 'Alexander Nübel',    pos: 'GK', age: 27, nat: 'GER', ratingHint: 78, real: true,  youth: false },
          { name: 'Fabian Bredlow',     pos: 'GK', age: 29, nat: 'GER', ratingHint: 69, real: true,  youth: false },
          { name: 'Waldemar Anton',     pos: 'CB', age: 27, nat: 'GER', ratingHint: 77, real: true,  youth: false },
          { name: 'Hiroki Itō',         pos: 'CB', age: 25, nat: 'JPN', ratingHint: 77, real: true,  youth: false },
          { name: 'Dan-Axel Zagadou',   pos: 'CB', age: 25, nat: 'FRA', ratingHint: 74, real: true,  youth: false },
          { name: 'Maximilian Mittelstädt', pos: 'FB', age: 27, nat: 'GER', ratingHint: 77, real: true,  youth: false },
          { name: 'Josha Vagnoman',     pos: 'FB', age: 23, nat: 'GER', ratingHint: 72, real: true,  youth: false },
          { name: 'Angelo Stiller',     pos: 'DM', age: 23, nat: 'GER', ratingHint: 78, real: true,  youth: false },
          { name: 'Atakan Karazor',     pos: 'DM', age: 27, nat: 'GER', ratingHint: 73, real: true,  youth: false },
          { name: 'Enzo Millot',        pos: 'AM', age: 22, nat: 'FRA', ratingHint: 76, real: true,  youth: false },
          { name: 'Chris Führich',      pos: 'WG', age: 26, nat: 'GER', ratingHint: 77, real: true,  youth: false },
          { name: 'Jamie Leweling',     pos: 'WG', age: 23, nat: 'GER', ratingHint: 72, real: true,  youth: false },
          { name: 'Silas Katompa',      pos: 'WG', age: 25, nat: 'COD', ratingHint: 75, real: true,  youth: false },
          { name: 'Serhou Guirassy',    pos: 'ST', age: 28, nat: 'GUI', ratingHint: 82, real: true,  youth: false },
          { name: 'Deniz Undav',        pos: 'ST', age: 27, nat: 'GER', ratingHint: 78, real: true,  youth: false },
          { name: 'Pascal Stenzel',     pos: 'FB', age: 28, nat: 'GER', ratingHint: 70, real: true,  youth: false },
          { name: 'Lennard Hartwig',    pos: 'CB', age: 24, nat: 'GER', ratingHint: 65, real: false, youth: false },
          { name: 'Marvin Köhnle',      pos: 'CM', age: 22, nat: 'GER', ratingHint: 64, real: false, youth: false },
          { name: 'Felix Brunner',      pos: 'GK', age: 18, nat: 'GER', ratingHint: 57, real: false, youth: true  },
          { name: 'Luan Pereira',       pos: 'AM', age: 17, nat: 'GER', ratingHint: 60, real: false, youth: true  },
          { name: 'Jaron Wendt',        pos: 'WG', age: 18, nat: 'GER', ratingHint: 61, real: false, youth: true  }
        ]
      },
      /* ============================================================ #6 */
      {
        name: 'Eintracht Frankfurt', short: 'SGE', city: 'Frankfurt',
        color1: '#e1000f', color2: '#000000', rep: 76,
        squad: [
          { name: 'Kevin Trapp',        pos: 'GK', age: 33, nat: 'GER', ratingHint: 79, real: true,  youth: false },
          { name: 'Kauã Santos',        pos: 'GK', age: 21, nat: 'BRA', ratingHint: 68, real: true,  youth: false },
          { name: 'Robin Koch',         pos: 'CB', age: 27, nat: 'GER', ratingHint: 77, real: true,  youth: false },
          { name: 'Tuta',               pos: 'CB', age: 24, nat: 'BRA', ratingHint: 75, real: true,  youth: false },
          { name: 'Willian Pacho',      pos: 'CB', age: 22, nat: 'ECU', ratingHint: 77, real: true,  youth: false },
          { name: 'Philipp Max',        pos: 'FB', age: 30, nat: 'GER', ratingHint: 73, real: true,  youth: false },
          { name: 'Niels Nkounkou',     pos: 'FB', age: 23, nat: 'FRA', ratingHint: 72, real: true,  youth: false },
          { name: 'Ellyes Skhiri',      pos: 'DM', age: 29, nat: 'TUN', ratingHint: 78, real: true,  youth: false },
          { name: 'Hugo Larsson',       pos: 'CM', age: 20, nat: 'SWE', ratingHint: 75, real: true,  youth: false },
          { name: 'Mario Götze',        pos: 'AM', age: 32, nat: 'GER', ratingHint: 77, real: true,  youth: false },
          { name: 'Farès Chaïbi',       pos: 'AM', age: 21, nat: 'ALG', ratingHint: 73, real: true,  youth: false },
          { name: 'Ansgar Knauff',      pos: 'WG', age: 22, nat: 'GER', ratingHint: 73, real: true,  youth: false },
          { name: 'Junior Dina Ebimbe', pos: 'WG', age: 23, nat: 'FRA', ratingHint: 73, real: true,  youth: false },
          { name: 'Omar Marmoush',      pos: 'ST', age: 25, nat: 'EGY', ratingHint: 79, real: true,  youth: false },
          { name: 'Hugo Ekitiké',       pos: 'ST', age: 22, nat: 'FRA', ratingHint: 76, real: true,  youth: false },
          { name: 'Rasmus Kristensen',  pos: 'FB', age: 26, nat: 'DEN', ratingHint: 72, real: true,  youth: false },
          { name: 'Donny van de Beek',  pos: 'CM', age: 27, nat: 'NED', ratingHint: 71, real: true,  youth: false },
          { name: 'Karsten Bühring',    pos: 'CB', age: 23, nat: 'GER', ratingHint: 64, real: false, youth: false },
          { name: 'Niko Faller',        pos: 'WG', age: 22, nat: 'GER', ratingHint: 65, real: false, youth: false },
          { name: 'Erik Sandmann',      pos: 'GK', age: 18, nat: 'GER', ratingHint: 58, real: false, youth: true  },
          { name: 'Tim Großkreutz',     pos: 'CM', age: 17, nat: 'GER', ratingHint: 60, real: false, youth: true  },
          { name: 'Yannic Ostermann',   pos: 'ST', age: 18, nat: 'GER', ratingHint: 62, real: false, youth: true  }
        ]
      },
      /* ============================================================ #7 */
      {
        name: 'TSG Hoffenheim', short: 'TSG', city: 'Sinsheim',
        color1: '#1961b5', color2: '#ffffff', rep: 71,
        squad: [
          { name: 'Oliver Baumann',     pos: 'GK', age: 34, nat: 'GER', ratingHint: 77, real: true,  youth: false },
          { name: 'Luca Philipp',       pos: 'GK', age: 24, nat: 'GER', ratingHint: 65, real: true,  youth: false },
          { name: 'Stanley Nsoki',      pos: 'CB', age: 25, nat: 'FRA', ratingHint: 73, real: true,  youth: false },
          { name: 'Ozan Kabak',         pos: 'CB', age: 24, nat: 'TUR', ratingHint: 75, real: true,  youth: false },
          { name: 'Kevin Akpoguma',     pos: 'CB', age: 29, nat: 'NGA', ratingHint: 70, real: true,  youth: false },
          { name: 'Pavel Kadeřábek',    pos: 'FB', age: 32, nat: 'CZE', ratingHint: 70, real: true,  youth: false },
          { name: 'David Jurásek',      pos: 'FB', age: 24, nat: 'CZE', ratingHint: 71, real: true,  youth: false },
          { name: 'Grischa Prömel',     pos: 'DM', age: 29, nat: 'GER', ratingHint: 74, real: true,  youth: false },
          { name: 'Anton Stach',        pos: 'CM', age: 25, nat: 'GER', ratingHint: 73, real: true,  youth: false },
          { name: 'Florian Grillitsch',  pos: 'DM', age: 28, nat: 'AUT', ratingHint: 72, real: true,  youth: false },
          { name: 'Andrej Kramarić',    pos: 'AM', age: 33, nat: 'CRO', ratingHint: 77, real: true,  youth: false },
          { name: 'Wout Weghorst',      pos: 'ST', age: 32, nat: 'NED', ratingHint: 74, real: true,  youth: false },
          { name: 'Maximilian Beier',   pos: 'ST', age: 21, nat: 'GER', ratingHint: 77, real: true,  youth: false },
          { name: 'Ihlas Bebou',        pos: 'WG', age: 30, nat: 'TOG', ratingHint: 72, real: true,  youth: false },
          { name: 'Jacob Bruun Larsen',  pos: 'WG', age: 25, nat: 'DEN', ratingHint: 71, real: true,  youth: false },
          { name: 'Marius Bülter',      pos: 'WG', age: 31, nat: 'GER', ratingHint: 72, real: true,  youth: false },
          { name: 'Dennis Geiger',      pos: 'CM', age: 26, nat: 'GER', ratingHint: 70, real: true,  youth: false },
          { name: 'Lennard Vollmer',    pos: 'CB', age: 23, nat: 'GER', ratingHint: 63, real: false, youth: false },
          { name: 'Tim Hägele',         pos: 'FB', age: 22, nat: 'GER', ratingHint: 62, real: false, youth: false },
          { name: 'Robin Kessler',      pos: 'GK', age: 18, nat: 'GER', ratingHint: 56, real: false, youth: true  },
          { name: 'Yannik Stahl',       pos: 'ST', age: 17, nat: 'GER', ratingHint: 59, real: false, youth: true  },
          { name: 'Marlon Wiese',       pos: 'AM', age: 18, nat: 'GER', ratingHint: 61, real: false, youth: true  }
        ]
      },
      /* ============================================================ #8 */
      {
        name: 'SC Freiburg', short: 'SCF', city: 'Freiburg',
        color1: '#000000', color2: '#e1000f', rep: 71,
        squad: [
          { name: 'Noah Atubolu',       pos: 'GK', age: 22, nat: 'GER', ratingHint: 73, real: true,  youth: false },
          { name: 'Florian Müller',     pos: 'GK', age: 26, nat: 'GER', ratingHint: 70, real: true,  youth: false },
          { name: 'Matthias Ginter',    pos: 'CB', age: 30, nat: 'GER', ratingHint: 77, real: true,  youth: false },
          { name: 'Philipp Lienhart',   pos: 'CB', age: 27, nat: 'AUT', ratingHint: 74, real: true,  youth: false },
          { name: 'Manuel Gulde',       pos: 'CB', age: 33, nat: 'GER', ratingHint: 69, real: true,  youth: false },
          { name: 'Christian Günter',   pos: 'FB', age: 31, nat: 'GER', ratingHint: 75, real: true,  youth: false },
          { name: 'Lukas Kübler',       pos: 'FB', age: 31, nat: 'GER', ratingHint: 70, real: true,  youth: false },
          { name: 'Maximilian Eggestein', pos: 'CM', age: 27, nat: 'GER', ratingHint: 74, real: true,  youth: false },
          { name: 'Nicolas Höfler',     pos: 'DM', age: 34, nat: 'GER', ratingHint: 72, real: true,  youth: false },
          { name: 'Vincenzo Grifo',     pos: 'AM', age: 31, nat: 'ITA', ratingHint: 78, real: true,  youth: false },
          { name: 'Ritsu Dōan',         pos: 'WG', age: 25, nat: 'JPN', ratingHint: 76, real: true,  youth: false },
          { name: 'Roland Sallai',      pos: 'WG', age: 27, nat: 'HUN', ratingHint: 72, real: true,  youth: false },
          { name: 'Lucas Höler',        pos: 'ST', age: 30, nat: 'GER', ratingHint: 72, real: true,  youth: false },
          { name: 'Michael Gregoritsch', pos: 'ST', age: 30, nat: 'AUT', ratingHint: 73, real: true,  youth: false },
          { name: 'Junior Adamu',       pos: 'ST', age: 23, nat: 'AUT', ratingHint: 70, real: true,  youth: false },
          { name: 'Merlin Röhl',        pos: 'CM', age: 22, nat: 'GER', ratingHint: 71, real: true,  youth: false },
          { name: 'Kiliann Sildillia',  pos: 'FB', age: 22, nat: 'FRA', ratingHint: 71, real: true,  youth: false },
          { name: 'Thorben Wendt',      pos: 'CB', age: 24, nat: 'GER', ratingHint: 63, real: false, youth: false },
          { name: 'Jan Krüger',         pos: 'WG', age: 22, nat: 'GER', ratingHint: 62, real: false, youth: false },
          { name: 'Fabio Brand',        pos: 'GK', age: 18, nat: 'GER', ratingHint: 56, real: false, youth: true  },
          { name: 'Nils Kandler',       pos: 'CM', age: 17, nat: 'GER', ratingHint: 59, real: false, youth: true  },
          { name: 'Leon Vetter',        pos: 'ST', age: 18, nat: 'GER', ratingHint: 60, real: false, youth: true  }
        ]
      },
      /* ============================================================ #9 */
      {
        name: 'Borussia Mönchengladbach', short: 'BMG', city: 'Mönchengladbach',
        color1: '#000000', color2: '#00a651', rep: 72,
        squad: [
          { name: 'Moritz Nicolas',     pos: 'GK', age: 26, nat: 'GER', ratingHint: 72, real: true,  youth: false },
          { name: 'Jonas Omlin',        pos: 'GK', age: 30, nat: 'SUI', ratingHint: 74, real: true,  youth: false },
          { name: 'Ko Itakura',         pos: 'CB', age: 27, nat: 'JPN', ratingHint: 76, real: true,  youth: false },
          { name: 'Nico Elvedi',        pos: 'CB', age: 27, nat: 'SUI', ratingHint: 75, real: true,  youth: false },
          { name: 'Marvin Friedrich',   pos: 'CB', age: 28, nat: 'GER', ratingHint: 71, real: true,  youth: false },
          { name: 'Joe Scally',         pos: 'FB', age: 21, nat: 'USA', ratingHint: 72, real: true,  youth: false },
          { name: 'Luca Netz',          pos: 'FB', age: 21, nat: 'GER', ratingHint: 71, real: true,  youth: false },
          { name: 'Manu Koné',          pos: 'CM', age: 23, nat: 'FRA', ratingHint: 78, real: true,  youth: false },
          { name: 'Julian Weigl',       pos: 'DM', age: 28, nat: 'GER', ratingHint: 74, real: true,  youth: false },
          { name: 'Rocco Reitz',        pos: 'CM', age: 22, nat: 'GER', ratingHint: 70, real: true,  youth: false },
          { name: 'Florian Neuhaus',    pos: 'AM', age: 27, nat: 'GER', ratingHint: 73, real: true,  youth: false },
          { name: 'Alassane Pléa',      pos: 'ST', age: 31, nat: 'FRA', ratingHint: 76, real: true,  youth: false },
          { name: 'Tim Kleindienst',    pos: 'ST', age: 28, nat: 'GER', ratingHint: 75, real: true,  youth: false },
          { name: 'Robin Hack',         pos: 'WG', age: 25, nat: 'GER', ratingHint: 72, real: true,  youth: false },
          { name: 'Nathan Ngoumou',     pos: 'WG', age: 23, nat: 'FRA', ratingHint: 71, real: true,  youth: false },
          { name: 'Franck Honorat',     pos: 'WG', age: 27, nat: 'FRA', ratingHint: 74, real: true,  youth: false },
          { name: 'Stefan Lainer',      pos: 'FB', age: 31, nat: 'AUT', ratingHint: 71, real: true,  youth: false },
          { name: 'Marcel Brendt',      pos: 'CB', age: 23, nat: 'GER', ratingHint: 63, real: false, youth: false },
          { name: 'Kevin Stollmann',    pos: 'CM', age: 22, nat: 'GER', ratingHint: 62, real: false, youth: false },
          { name: 'Tom Riedel',         pos: 'GK', age: 18, nat: 'GER', ratingHint: 57, real: false, youth: true  },
          { name: 'Dario Lankau',       pos: 'WG', age: 17, nat: 'GER', ratingHint: 59, real: false, youth: true  },
          { name: 'Bastian Hövel',      pos: 'ST', age: 18, nat: 'GER', ratingHint: 61, real: false, youth: true  }
        ]
      },
      /* ============================================================ #10 */
      {
        name: 'VfL Wolfsburg', short: 'WOB', city: 'Wolfsburg',
        color1: '#65b32e', color2: '#ffffff', rep: 70,
        squad: [
          { name: 'Koen Casteels',      pos: 'GK', age: 31, nat: 'BEL', ratingHint: 78, real: true,  youth: false },
          { name: 'Pavao Pervan',       pos: 'GK', age: 36, nat: 'AUT', ratingHint: 67, real: true,  youth: false },
          { name: 'Maxence Lacroix',    pos: 'CB', age: 24, nat: 'FRA', ratingHint: 75, real: true,  youth: false },
          { name: 'Sebastiaan Bornauw', pos: 'CB', age: 25, nat: 'BEL', ratingHint: 72, real: true,  youth: false },
          { name: 'Cédric Zesiger',     pos: 'CB', age: 26, nat: 'SUI', ratingHint: 70, real: true,  youth: false },
          { name: 'Ridle Baku',         pos: 'FB', age: 26, nat: 'GER', ratingHint: 74, real: true,  youth: false },
          { name: 'Joakim Mæhle',       pos: 'FB', age: 27, nat: 'DEN', ratingHint: 73, real: true,  youth: false },
          { name: 'Maximilian Arnold',  pos: 'CM', age: 30, nat: 'GER', ratingHint: 77, real: true,  youth: false },
          { name: 'Yannick Gerhardt',   pos: 'CM', age: 30, nat: 'GER', ratingHint: 72, real: true,  youth: false },
          { name: 'Aster Vranckx',      pos: 'DM', age: 21, nat: 'BEL', ratingHint: 71, real: true,  youth: false },
          { name: 'Mattias Svanberg',   pos: 'CM', age: 25, nat: 'SWE', ratingHint: 73, real: true,  youth: false },
          { name: 'Lovro Majer',        pos: 'AM', age: 26, nat: 'CRO', ratingHint: 76, real: true,  youth: false },
          { name: 'Jonas Wind',         pos: 'ST', age: 25, nat: 'DEN', ratingHint: 76, real: true,  youth: false },
          { name: 'Tiago Tomás',        pos: 'ST', age: 22, nat: 'POR', ratingHint: 71, real: true,  youth: false },
          { name: 'Patrick Wimmer',     pos: 'WG', age: 23, nat: 'AUT', ratingHint: 73, real: true,  youth: false },
          { name: 'Václav Černý',       pos: 'WG', age: 26, nat: 'CZE', ratingHint: 72, real: true,  youth: false },
          { name: 'Kevin Behrens',      pos: 'ST', age: 33, nat: 'GER', ratingHint: 70, real: true,  youth: false },
          { name: 'Dominik Steiner',    pos: 'CB', age: 24, nat: 'GER', ratingHint: 63, real: false, youth: false },
          { name: 'Lennart Vogt',       pos: 'FB', age: 22, nat: 'GER', ratingHint: 62, real: false, youth: false },
          { name: 'Jannis Berger',      pos: 'GK', age: 18, nat: 'GER', ratingHint: 57, real: false, youth: true  },
          { name: 'Florian Renz',       pos: 'CM', age: 17, nat: 'GER', ratingHint: 59, real: false, youth: true  },
          { name: 'Nick Sauerland',     pos: 'WG', age: 18, nat: 'GER', ratingHint: 61, real: false, youth: true  }
        ]
      },
      /* ============================================================ #11 */
      {
        name: '1. FC Union Berlin', short: 'FCU', city: 'Berlin',
        color1: '#eb1923', color2: '#fbe122', rep: 69,
        squad: [
          { name: 'Frederik Rønnow',    pos: 'GK', age: 31, nat: 'DEN', ratingHint: 76, real: true,  youth: false },
          { name: 'Alexander Schwolow', pos: 'GK', age: 32, nat: 'GER', ratingHint: 68, real: true,  youth: false },
          { name: 'Robin Knoche',       pos: 'CB', age: 32, nat: 'GER', ratingHint: 73, real: true,  youth: false },
          { name: 'Diogo Leite',        pos: 'CB', age: 25, nat: 'POR', ratingHint: 73, real: true,  youth: false },
          { name: 'Danilho Doekhi',     pos: 'CB', age: 26, nat: 'NED', ratingHint: 72, real: true,  youth: false },
          { name: 'Christopher Trimmel', pos: 'FB', age: 37, nat: 'AUT', ratingHint: 68, real: true,  youth: false },
          { name: 'Jérôme Roussillon',  pos: 'FB', age: 31, nat: 'FRA', ratingHint: 69, real: true,  youth: false },
          { name: 'Rani Khedira',       pos: 'DM', age: 30, nat: 'GER', ratingHint: 74, real: true,  youth: false },
          { name: 'Janik Haberer',      pos: 'CM', age: 30, nat: 'GER', ratingHint: 72, real: true,  youth: false },
          { name: 'Lucas Tousart',      pos: 'CM', age: 27, nat: 'FRA', ratingHint: 72, real: true,  youth: false },
          { name: 'Aljoscha Kemlein',   pos: 'CM', age: 20, nat: 'GER', ratingHint: 67, real: true,  youth: false },
          { name: 'Brenden Aaronson',   pos: 'AM', age: 23, nat: 'USA', ratingHint: 71, real: true,  youth: false },
          { name: 'Benedict Hollerbach', pos: 'WG', age: 23, nat: 'GER', ratingHint: 70, real: true,  youth: false },
          { name: 'Kevin Volland',      pos: 'ST', age: 32, nat: 'GER', ratingHint: 73, real: true,  youth: false },
          { name: 'Yorbe Vertessen',    pos: 'ST', age: 23, nat: 'BEL', ratingHint: 69, real: true,  youth: false },
          { name: 'Benedict Gimber',    pos: 'DM', age: 23, nat: 'GER', ratingHint: 64, real: false, youth: false },
          { name: 'Tom Wiedmann',       pos: 'CB', age: 24, nat: 'GER', ratingHint: 63, real: false, youth: false },
          { name: 'Marco Liedtke',      pos: 'WG', age: 22, nat: 'GER', ratingHint: 62, real: false, youth: false },
          { name: 'Phil Karow',         pos: 'GK', age: 18, nat: 'GER', ratingHint: 56, real: false, youth: true  },
          { name: 'Jasper Lindqvist',   pos: 'CM', age: 17, nat: 'GER', ratingHint: 58, real: false, youth: true  },
          { name: 'Tony Brandt',        pos: 'ST', age: 18, nat: 'GER', ratingHint: 60, real: false, youth: true  }
        ]
      },
      /* ============================================================ #12 */
      {
        name: '1. FSV Mainz 05', short: 'M05', city: 'Mainz',
        color1: '#c3141e', color2: '#ffffff', rep: 66,
        squad: [
          { name: 'Robin Zentner',      pos: 'GK', age: 29, nat: 'GER', ratingHint: 74, real: true,  youth: false },
          { name: 'Daniel Batz',        pos: 'GK', age: 33, nat: 'GER', ratingHint: 67, real: true,  youth: false },
          { name: 'Andreas Hanche-Olsen', pos: 'CB', age: 27, nat: 'NOR', ratingHint: 71, real: true,  youth: false },
          { name: 'Sepp van den Berg',  pos: 'CB', age: 22, nat: 'NED', ratingHint: 72, real: true,  youth: false },
          { name: 'Stefan Bell',        pos: 'CB', age: 32, nat: 'GER', ratingHint: 68, real: true,  youth: false },
          { name: 'Phillipp Mwene',     pos: 'FB', age: 30, nat: 'AUT', ratingHint: 70, real: true,  youth: false },
          { name: 'Anthony Caci',       pos: 'FB', age: 26, nat: 'FRA', ratingHint: 70, real: true,  youth: false },
          { name: 'Dominik Kohr',       pos: 'DM', age: 30, nat: 'GER', ratingHint: 71, real: true,  youth: false },
          { name: 'Nadiem Amiri',       pos: 'CM', age: 27, nat: 'GER', ratingHint: 73, real: true,  youth: false },
          { name: 'Tom Krauß',          pos: 'CM', age: 23, nat: 'GER', ratingHint: 70, real: true,  youth: false },
          { name: 'Lee Jae-sung',       pos: 'AM', age: 31, nat: 'KOR', ratingHint: 73, real: true,  youth: false },
          { name: 'Brajan Gruda',       pos: 'AM', age: 20, nat: 'GER', ratingHint: 72, real: true,  youth: false },
          { name: 'Jonathan Burkardt',  pos: 'ST', age: 23, nat: 'GER', ratingHint: 74, real: true,  youth: false },
          { name: 'Ludovic Ajorque',    pos: 'ST', age: 30, nat: 'FRA', ratingHint: 72, real: true,  youth: false },
          { name: 'Karim Onisiwo',      pos: 'WG', age: 32, nat: 'AUT', ratingHint: 70, real: true,  youth: false },
          { name: 'Nelson Weiper',      pos: 'ST', age: 19, nat: 'GER', ratingHint: 67, real: true,  youth: false },
          { name: 'Leandro Barreiro',   pos: 'CM', age: 24, nat: 'LUX', ratingHint: 71, real: true,  youth: false },
          { name: 'Henrik Schäfer',     pos: 'CB', age: 23, nat: 'GER', ratingHint: 62, real: false, youth: false },
          { name: 'Marvin Engel',       pos: 'FB', age: 22, nat: 'GER', ratingHint: 61, real: false, youth: false },
          { name: 'Lars Möller',        pos: 'GK', age: 18, nat: 'GER', ratingHint: 55, real: false, youth: true  },
          { name: 'Deniz Aydın',        pos: 'AM', age: 17, nat: 'GER', ratingHint: 58, real: false, youth: true  },
          { name: 'Fynn Brückner',      pos: 'WG', age: 18, nat: 'GER', ratingHint: 60, real: false, youth: true  }
        ]
      },
      /* ============================================================ #13 */
      {
        name: 'FC Augsburg', short: 'FCA', city: 'Augsburg',
        color1: '#ba3733', color2: '#46714d', rep: 65,
        squad: [
          { name: 'Finn Dahmen',        pos: 'GK', age: 26, nat: 'GER', ratingHint: 72, real: true,  youth: false },
          { name: 'Tomáš Koubek',       pos: 'GK', age: 31, nat: 'CZE', ratingHint: 67, real: true,  youth: false },
          { name: 'Jeffrey Gouweleeuw', pos: 'CB', age: 32, nat: 'NED', ratingHint: 71, real: true,  youth: false },
          { name: 'Keven Schlotterbeck', pos: 'CB', age: 27, nat: 'GER', ratingHint: 70, real: true,  youth: false },
          { name: 'Maximilian Bauer',   pos: 'CB', age: 24, nat: 'GER', ratingHint: 68, real: true,  youth: false },
          { name: 'Mads Pedersen',      pos: 'FB', age: 27, nat: 'DEN', ratingHint: 70, real: true,  youth: false },
          { name: 'Robert Gumny',       pos: 'FB', age: 26, nat: 'POL', ratingHint: 68, real: true,  youth: false },
          { name: 'Elvis Rexhbeçaj',    pos: 'CM', age: 26, nat: 'GER', ratingHint: 69, real: true,  youth: false },
          { name: 'Arne Maier',         pos: 'CM', age: 25, nat: 'GER', ratingHint: 70, real: true,  youth: false },
          { name: 'Kristijan Jakić',    pos: 'DM', age: 26, nat: 'CRO', ratingHint: 71, real: true,  youth: false },
          { name: 'Ruben Vargas',       pos: 'WG', age: 25, nat: 'SUI', ratingHint: 73, real: true,  youth: false },
          { name: 'Dimitris Giannoulis', pos: 'FB', age: 28, nat: 'GRE', ratingHint: 69, real: true,  youth: false },
          { name: 'Phillip Tietz',      pos: 'ST', age: 27, nat: 'GER', ratingHint: 70, real: true,  youth: false },
          { name: 'Ermedin Demirović',  pos: 'ST', age: 26, nat: 'BIH', ratingHint: 73, real: true,  youth: false },
          { name: 'Sven Michel',        pos: 'ST', age: 33, nat: 'GER', ratingHint: 67, real: true,  youth: false },
          { name: 'Mert Kömür',         pos: 'AM', age: 19, nat: 'GER', ratingHint: 64, real: true,  youth: false },
          { name: 'Frank Onyeka',       pos: 'DM', age: 26, nat: 'NGA', ratingHint: 70, real: true,  youth: false },
          { name: 'Kai Brungs',         pos: 'CB', age: 23, nat: 'GER', ratingHint: 61, real: false, youth: false },
          { name: 'Justin Roth',        pos: 'WG', age: 22, nat: 'GER', ratingHint: 60, real: false, youth: false },
          { name: 'Oskar Wenzel',       pos: 'GK', age: 18, nat: 'GER', ratingHint: 55, real: false, youth: true  },
          { name: 'Linus Hartwig',      pos: 'CM', age: 17, nat: 'GER', ratingHint: 58, real: false, youth: true  },
          { name: 'Tarek Sahin',        pos: 'ST', age: 18, nat: 'GER', ratingHint: 60, real: false, youth: true  }
        ]
      },
      /* ============================================================ #14 */
      {
        name: 'Werder Bremen', short: 'SVW', city: 'Bremen',
        color1: '#1d9053', color2: '#ffffff', rep: 68,
        squad: [
          { name: 'Michael Zetterer',   pos: 'GK', age: 28, nat: 'GER', ratingHint: 73, real: true,  youth: false },
          { name: 'Jiří Pavlenka',      pos: 'GK', age: 32, nat: 'CZE', ratingHint: 70, real: true,  youth: false },
          { name: 'Marco Friedl',       pos: 'CB', age: 26, nat: 'AUT', ratingHint: 73, real: true,  youth: false },
          { name: 'Milos Veljković',    pos: 'CB', age: 28, nat: 'SRB', ratingHint: 72, real: true,  youth: false },
          { name: 'Amos Pieper',        pos: 'CB', age: 26, nat: 'GER', ratingHint: 71, real: true,  youth: false },
          { name: 'Mitchell Weiser',    pos: 'FB', age: 30, nat: 'GER', ratingHint: 73, real: true,  youth: false },
          { name: 'Anthony Jung',       pos: 'FB', age: 32, nat: 'DEN', ratingHint: 69, real: true,  youth: false },
          { name: 'Jens Stage',         pos: 'CM', age: 27, nat: 'DEN', ratingHint: 71, real: true,  youth: false },
          { name: 'Senne Lynen',        pos: 'DM', age: 25, nat: 'BEL', ratingHint: 70, real: true,  youth: false },
          { name: 'Romano Schmid',      pos: 'AM', age: 24, nat: 'AUT', ratingHint: 72, real: true,  youth: false },
          { name: 'Leonardo Bittencourt', pos: 'AM', age: 30, nat: 'GER', ratingHint: 72, real: true,  youth: false },
          { name: 'Marvin Ducksch',     pos: 'ST', age: 30, nat: 'GER', ratingHint: 76, real: true,  youth: false },
          { name: 'Rafael Borré',       pos: 'ST', age: 28, nat: 'COL', ratingHint: 73, real: true,  youth: false },
          { name: 'Justin Njinmah',     pos: 'WG', age: 23, nat: 'GER', ratingHint: 70, real: true,  youth: false },
          { name: 'Naby Keïta',         pos: 'CM', age: 29, nat: 'GUI', ratingHint: 73, real: true,  youth: false },
          { name: 'Dawid Kownacki',     pos: 'ST', age: 27, nat: 'POL', ratingHint: 68, real: true,  youth: false },
          { name: 'Felix Agu',          pos: 'FB', age: 24, nat: 'GER', ratingHint: 68, real: true,  youth: false },
          { name: 'Jannes Wieland',     pos: 'CB', age: 23, nat: 'GER', ratingHint: 62, real: false, youth: false },
          { name: 'Pascal Reiff',       pos: 'CM', age: 22, nat: 'GER', ratingHint: 61, real: false, youth: false },
          { name: 'Ole Brinkmann',      pos: 'GK', age: 18, nat: 'GER', ratingHint: 56, real: false, youth: true  },
          { name: 'Mika Lührs',         pos: 'WG', age: 17, nat: 'GER', ratingHint: 58, real: false, youth: true  },
          { name: 'Henri Voss',         pos: 'ST', age: 18, nat: 'GER', ratingHint: 60, real: false, youth: true  }
        ]
      },
      /* ============================================================ #15 */
      {
        name: '1. FC Heidenheim', short: 'FCH', city: 'Heidenheim',
        color1: '#e2001a', color2: '#003a70', rep: 62,
        squad: [
          { name: 'Kevin Müller',       pos: 'GK', age: 33, nat: 'GER', ratingHint: 71, real: true,  youth: false },
          { name: 'Vitus Eicher',       pos: 'GK', age: 33, nat: 'GER', ratingHint: 64, real: true,  youth: false },
          { name: 'Patrick Mainka',     pos: 'CB', age: 29, nat: 'GER', ratingHint: 70, real: true,  youth: false },
          { name: 'Benedikt Gimber',    pos: 'CB', age: 27, nat: 'GER', ratingHint: 68, real: true,  youth: false },
          { name: 'Lennard Maloney',    pos: 'DM', age: 24, nat: 'USA', ratingHint: 69, real: true,  youth: false },
          { name: 'Jonas Föhrenbach',   pos: 'FB', age: 28, nat: 'GER', ratingHint: 67, real: true,  youth: false },
          { name: 'Marnon Busch',       pos: 'FB', age: 29, nat: 'GER', ratingHint: 66, real: true,  youth: false },
          { name: 'Niklas Dorsch',      pos: 'CM', age: 26, nat: 'GER', ratingHint: 70, real: true,  youth: false },
          { name: 'Jan Schöppner',      pos: 'CM', age: 25, nat: 'GER', ratingHint: 68, real: true,  youth: false },
          { name: 'Adrian Beck',        pos: 'AM', age: 27, nat: 'GER', ratingHint: 68, real: true,  youth: false },
          { name: 'Eren Dinkçi',        pos: 'WG', age: 22, nat: 'GER', ratingHint: 69, real: true,  youth: false },
          { name: 'Jan-Niklas Beste',   pos: 'WG', age: 25, nat: 'GER', ratingHint: 72, real: true,  youth: false },
          { name: 'Tim Kleindienst',    pos: 'ST', age: 28, nat: 'GER', ratingHint: 73, real: false, youth: false },
          { name: 'Marvin Pieringer',   pos: 'ST', age: 24, nat: 'GER', ratingHint: 67, real: true,  youth: false },
          { name: 'Stefan Schimmer',    pos: 'ST', age: 30, nat: 'GER', ratingHint: 65, real: true,  youth: false },
          { name: 'Nikola Dovedan',     pos: 'AM', age: 29, nat: 'AUT', ratingHint: 67, real: true,  youth: false },
          { name: 'Omar Traoré',        pos: 'FB', age: 26, nat: 'GER', ratingHint: 65, real: true,  youth: false },
          { name: 'Lukas Reinbold',     pos: 'CB', age: 23, nat: 'GER', ratingHint: 60, real: false, youth: false },
          { name: 'Tim Hauschild',      pos: 'CM', age: 22, nat: 'GER', ratingHint: 59, real: false, youth: false },
          { name: 'Florian Petsch',     pos: 'GK', age: 18, nat: 'GER', ratingHint: 54, real: false, youth: true  },
          { name: 'Jonah Wagner',       pos: 'WG', age: 17, nat: 'GER', ratingHint: 57, real: false, youth: true  },
          { name: 'Ben Stark',          pos: 'ST', age: 18, nat: 'GER', ratingHint: 59, real: false, youth: true  }
        ]
      },
      /* ============================================================ #16 */
      {
        name: 'VfL Bochum', short: 'BOC', city: 'Bochum',
        color1: '#005ca9', color2: '#ffffff', rep: 60,
        squad: [
          { name: 'Manuel Riemann',     pos: 'GK', age: 35, nat: 'GER', ratingHint: 70, real: true,  youth: false },
          { name: 'Andreas Luthe',      pos: 'GK', age: 37, nat: 'GER', ratingHint: 64, real: true,  youth: false },
          { name: 'Ivan Ordets',        pos: 'CB', age: 31, nat: 'UKR', ratingHint: 69, real: true,  youth: false },
          { name: 'Erhan Mašović',      pos: 'CB', age: 25, nat: 'SRB', ratingHint: 68, real: true,  youth: false },
          { name: 'Bernardo',           pos: 'FB', age: 29, nat: 'BRA', ratingHint: 68, real: true,  youth: false },
          { name: 'Maximilian Wittek',  pos: 'FB', age: 28, nat: 'GER', ratingHint: 66, real: true,  youth: false },
          { name: 'Cristian Gamboa',    pos: 'FB', age: 34, nat: 'CRC', ratingHint: 64, real: true,  youth: false },
          { name: 'Anthony Losilla',    pos: 'DM', age: 38, nat: 'FRA', ratingHint: 67, real: true,  youth: false },
          { name: 'Patrick Osterhage',  pos: 'CM', age: 24, nat: 'GER', ratingHint: 68, real: true,  youth: false },
          { name: 'Kevin Stöger',       pos: 'AM', age: 30, nat: 'AUT', ratingHint: 71, real: true,  youth: false },
          { name: 'Matúš Bero',         pos: 'CM', age: 28, nat: 'SVK', ratingHint: 68, real: true,  youth: false },
          { name: 'Takuma Asano',       pos: 'WG', age: 29, nat: 'JPN', ratingHint: 70, real: true,  youth: false },
          { name: 'Philipp Hofmann',    pos: 'ST', age: 31, nat: 'GER', ratingHint: 68, real: true,  youth: false },
          { name: 'Goncalo Paciência',  pos: 'ST', age: 30, nat: 'POR', ratingHint: 67, real: true,  youth: false },
          { name: 'Moritz Broschinski', pos: 'ST', age: 23, nat: 'GER', ratingHint: 64, real: true,  youth: false },
          { name: 'Lukas Daschner',     pos: 'AM', age: 25, nat: 'GER', ratingHint: 67, real: true,  youth: false },
          { name: 'Felix Passlack',     pos: 'FB', age: 26, nat: 'GER', ratingHint: 66, real: true,  youth: false },
          { name: 'Tobias Hellwig',     pos: 'CB', age: 23, nat: 'GER', ratingHint: 60, real: false, youth: false },
          { name: 'Dennis Brauer',      pos: 'CM', age: 22, nat: 'GER', ratingHint: 59, real: false, youth: false },
          { name: 'Marek Sander',       pos: 'GK', age: 18, nat: 'GER', ratingHint: 54, real: false, youth: true  },
          { name: 'Joel Ricken',        pos: 'WG', age: 17, nat: 'GER', ratingHint: 57, real: false, youth: true  },
          { name: 'Til Heinemann',      pos: 'ST', age: 18, nat: 'GER', ratingHint: 58, real: false, youth: true  }
        ]
      },
      /* ============================================================ #17 */
      {
        name: 'FC St. Pauli', short: 'STP', city: 'Hamburg',
        color1: '#624a2e', color2: '#e1000f', rep: 58,
        squad: [
          { name: 'Nikola Vasilj',      pos: 'GK', age: 28, nat: 'BIH', ratingHint: 71, real: true,  youth: false },
          { name: 'Sascha Burchert',    pos: 'GK', age: 34, nat: 'GER', ratingHint: 63, real: true,  youth: false },
          { name: 'Hauke Wahl',         pos: 'CB', age: 30, nat: 'GER', ratingHint: 69, real: true,  youth: false },
          { name: 'Karol Mets',         pos: 'CB', age: 31, nat: 'EST', ratingHint: 67, real: true,  youth: false },
          { name: 'Eric Smith',         pos: 'CB', age: 27, nat: 'SWE', ratingHint: 67, real: true,  youth: false },
          { name: 'Manolis Saliakas',   pos: 'FB', age: 28, nat: 'GRE', ratingHint: 66, real: true,  youth: false },
          { name: 'Philipp Treu',       pos: 'FB', age: 23, nat: 'GER', ratingHint: 65, real: true,  youth: false },
          { name: 'Jackson Irvine',     pos: 'CM', age: 31, nat: 'AUS', ratingHint: 70, real: true,  youth: false },
          { name: 'Eric da Silva Moreira', pos: 'CM', age: 19, nat: 'GER', ratingHint: 65, real: true,  youth: false },
          { name: 'Carlo Boukhalfa',    pos: 'DM', age: 25, nat: 'GER', ratingHint: 66, real: true,  youth: false },
          { name: 'Marcel Hartel',      pos: 'AM', age: 28, nat: 'GER', ratingHint: 71, real: true,  youth: false },
          { name: 'Elias Saad',         pos: 'WG', age: 24, nat: 'GER', ratingHint: 69, real: true,  youth: false },
          { name: 'Oladapo Afolayan',   pos: 'WG', age: 26, nat: 'ENG', ratingHint: 68, real: true,  youth: false },
          { name: 'Johannes Eggestein', pos: 'ST', age: 26, nat: 'GER', ratingHint: 69, real: true,  youth: false },
          { name: 'Morgan Guilavogui',  pos: 'ST', age: 26, nat: 'GUI', ratingHint: 66, real: true,  youth: false },
          { name: 'Andréas Hountondji',  pos: 'ST', age: 21, nat: 'BEN', ratingHint: 64, real: true,  youth: false },
          { name: 'Connor Metcalfe',    pos: 'CM', age: 24, nat: 'AUS', ratingHint: 67, real: true,  youth: false },
          { name: 'Tom Vahlbruch',      pos: 'CB', age: 23, nat: 'GER', ratingHint: 60, real: false, youth: false },
          { name: 'Lasse Wendt',        pos: 'FB', age: 22, nat: 'GER', ratingHint: 59, real: false, youth: false },
          { name: 'Janne Stüber',       pos: 'GK', age: 18, nat: 'GER', ratingHint: 54, real: false, youth: true  },
          { name: 'Mika Behrend',       pos: 'AM', age: 17, nat: 'GER', ratingHint: 57, real: false, youth: true  },
          { name: 'Cem Yildiz',         pos: 'WG', age: 18, nat: 'GER', ratingHint: 58, real: false, youth: true  }
        ]
      },
      /* ============================================================ #18 */
      {
        name: 'Holstein Kiel', short: 'KSV', city: 'Kiel',
        color1: '#003a70', color2: '#e2001a', rep: 56,
        squad: [
          { name: 'Timon Weiner',       pos: 'GK', age: 25, nat: 'GER', ratingHint: 68, real: true,  youth: false },
          { name: 'Thomas Dähne',       pos: 'GK', age: 30, nat: 'GER', ratingHint: 64, real: true,  youth: false },
          { name: 'Patrick Erras',      pos: 'CB', age: 29, nat: 'GER', ratingHint: 66, real: true,  youth: false },
          { name: 'Marco Komenda',      pos: 'CB', age: 27, nat: 'GER', ratingHint: 65, real: true,  youth: false },
          { name: 'Tom Rothe',          pos: 'FB', age: 19, nat: 'GER', ratingHint: 67, real: true,  youth: false },
          { name: 'Finn Porath',        pos: 'FB', age: 27, nat: 'GER', ratingHint: 65, real: true,  youth: false },
          { name: 'Lasse Rosenboom',    pos: 'FB', age: 22, nat: 'GER', ratingHint: 63, real: true,  youth: false },
          { name: 'Alexander Bernhardsson', pos: 'CM', age: 26, nat: 'SWE', ratingHint: 66, real: true,  youth: false },
          { name: 'Lewis Holtby',       pos: 'AM', age: 33, nat: 'GER', ratingHint: 68, real: true,  youth: false },
          { name: 'Phil Harres',        pos: 'ST', age: 23, nat: 'GER', ratingHint: 65, real: true,  youth: false },
          { name: 'Steven Skrzybski',   pos: 'AM', age: 31, nat: 'GER', ratingHint: 66, real: true,  youth: false },
          { name: 'Shuto Machino',      pos: 'ST', age: 24, nat: 'JPN', ratingHint: 68, real: true,  youth: false },
          { name: 'Benedikt Pichler',   pos: 'ST', age: 26, nat: 'AUT', ratingHint: 66, real: true,  youth: false },
          { name: 'Fiete Arp',          pos: 'ST', age: 24, nat: 'GER', ratingHint: 63, real: true,  youth: false },
          { name: 'Armin Gigović',      pos: 'CM', age: 22, nat: 'SWE', ratingHint: 64, real: true,  youth: false },
          { name: 'Carl Johansson',     pos: 'CB', age: 24, nat: 'SWE', ratingHint: 64, real: true,  youth: false },
          { name: 'Timo Becker',        pos: 'CB', age: 27, nat: 'GER', ratingHint: 65, real: true,  youth: false },
          { name: 'Nico Hempel',        pos: 'DM', age: 23, nat: 'GER', ratingHint: 59, real: false, youth: false },
          { name: 'Jannik Roloff',      pos: 'WG', age: 22, nat: 'GER', ratingHint: 58, real: false, youth: false },
          { name: 'Tjark Möller',       pos: 'GK', age: 18, nat: 'GER', ratingHint: 53, real: false, youth: true  },
          { name: 'Sören Wendt',        pos: 'CM', age: 17, nat: 'GER', ratingHint: 56, real: false, youth: true  },
          { name: 'Paul Lindemann',     pos: 'ST', age: 18, nat: 'GER', ratingHint: 58, real: false, youth: true  }
        ]
      }
    ]
  });
})();
