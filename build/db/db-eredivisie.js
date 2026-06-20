/* db-eredivisie.js — Dutch top flight payload (load #8, after contract+i18n, before data)
 *
 * IRON RULE: load-time may ONLY call FM.DB.register (pure container mutation).
 * No FM.data / FM.ratings / etc. calls. Reading FM constants is fine.
 *
 * IP & ACCURACY (per contract §16 / contract-v2 §8):
 *   - Real club & player names are PUBLIC-FACT LABELS only (real:true).
 *   - Every numeric value (ratingHint, rep) is an ORIGINAL, approximate,
 *     non-official estimate based on public perception + position. NONE are
 *     copied from FM/FIFA or any official/third-party rating database.
 *   - Uncertain entries are marked real:false or use algorithmic-style fictional
 *     names. Algorithmic fillers are always real:false.
 *   - Data is approximate, unofficial and possibly outdated; the game flags this
 *     prominently and lets the user edit/correct everything.
 *
 * Squads are intentionally shorter than FM.SQUAD_SIZE where needed — buildWorld
 * pads to 22 with algorithmic (real:false) fillers covering missing positions.
 * Each club includes 2-4 youth:true (age<19) academy depth players.
 */
;(function () {
  'use strict';
  if (!window.FM || !FM.DB) throw new Error('[db-eredivisie] FM.DB missing (load order)');

  FM.DB.register({
    id: 'eredivisie',
    name: '荷兰甲级联赛 (Eredivisie)',
    country: 'NED',
    tier: 1,
    clubs: [

      /* ===================================================================
       * AFC Ajax — Amsterdam. Most successful Dutch club; European pedigree.
       * =================================================================== */
      {
        name: 'AFC Ajax', short: 'AJA', city: 'Amsterdam',
        color1: '#d2122e', color2: '#ffffff', rep: 80,
        squad: [
          { name: 'Remko Pasveer', pos: 'GK', age: 41, nat: 'NED', ratingHint: 72, real: true, youth: false },
          { name: 'Jordan Henderson', pos: 'CM', age: 35, nat: 'ENG', ratingHint: 76, real: true, youth: false },
          { name: 'Steven Berghuis', pos: 'AM', age: 33, nat: 'NED', ratingHint: 77, real: true, youth: false },
          { name: 'Kenneth Taylor', pos: 'CM', age: 23, nat: 'NED', ratingHint: 77, real: true, youth: false },
          { name: 'Brian Brobbey', pos: 'ST', age: 23, nat: 'NED', ratingHint: 76, real: true, youth: false },
          { name: 'Devyne Rensch', pos: 'FB', age: 22, nat: 'NED', ratingHint: 74, real: true, youth: false },
          { name: 'Jorrel Hato', pos: 'CB', age: 19, nat: 'NED', ratingHint: 75, real: true, youth: false },
          { name: 'Youri Baas', pos: 'CB', age: 22, nat: 'NED', ratingHint: 71, real: true, youth: false },
          { name: 'Branco van den Boomen', pos: 'CM', age: 30, nat: 'NED', ratingHint: 73, real: true, youth: false },
          { name: 'Chuba Akpom', pos: 'ST', age: 30, nat: 'ENG', ratingHint: 72, real: true, youth: false },
          { name: 'Anton Gaaei', pos: 'FB', age: 23, nat: 'DEN', ratingHint: 70, real: true, youth: false },
          { name: 'Sam Vermeij', pos: 'GK', age: 18, nat: 'NED', ratingHint: 58, real: false, youth: true },
          { name: 'Joep Hartman', pos: 'AM', age: 17, nat: 'NED', ratingHint: 60, real: false, youth: true },
          { name: 'Tijs Veldkamp', pos: 'CB', age: 18, nat: 'NED', ratingHint: 61, real: false, youth: true }
        ]
      },

      /* ===================================================================
       * PSV Eindhoven — Eindhoven. Perennial title contender.
       * =================================================================== */
      {
        name: 'PSV Eindhoven', short: 'PSV', city: 'Eindhoven',
        color1: '#ed1c24', color2: '#ffffff', rep: 81,
        squad: [
          { name: 'Walter Benitez', pos: 'GK', age: 32, nat: 'ARG', ratingHint: 78, real: true, youth: false },
          { name: 'Luuk de Jong', pos: 'ST', age: 35, nat: 'NED', ratingHint: 78, real: true, youth: false },
          { name: 'Joey Veerman', pos: 'CM', age: 26, nat: 'NED', ratingHint: 80, real: true, youth: false },
          { name: 'Ismael Saibari', pos: 'AM', age: 24, nat: 'MAR', ratingHint: 79, real: true, youth: false },
          { name: 'Johan Bakayoko', pos: 'WG', age: 22, nat: 'BEL', ratingHint: 80, real: true, youth: false },
          { name: 'Malik Tillman', pos: 'AM', age: 23, nat: 'USA', ratingHint: 79, real: true, youth: false },
          { name: 'Sergino Dest', pos: 'FB', age: 25, nat: 'USA', ratingHint: 78, real: true, youth: false },
          { name: 'Olivier Boscagli', pos: 'CB', age: 28, nat: 'FRA', ratingHint: 77, real: true, youth: false },
          { name: 'Jerdy Schouten', pos: 'DM', age: 28, nat: 'NED', ratingHint: 79, real: true, youth: false },
          { name: 'Noa Lang', pos: 'WG', age: 26, nat: 'NED', ratingHint: 79, real: true, youth: false },
          { name: 'Guus Til', pos: 'CM', age: 27, nat: 'NED', ratingHint: 74, real: true, youth: false },
          { name: 'Ricardo Pepi', pos: 'ST', age: 22, nat: 'USA', ratingHint: 76, real: true, youth: false },
          { name: 'Mauro Junior', pos: 'FB', age: 26, nat: 'BRA', ratingHint: 72, real: true, youth: false },
          { name: 'Daan Roovers', pos: 'CM', age: 18, nat: 'NED', ratingHint: 60, real: false, youth: true },
          { name: 'Tygo Bekkers', pos: 'CB', age: 17, nat: 'NED', ratingHint: 59, real: false, youth: true },
          { name: 'Sem Klaassens', pos: 'GK', age: 18, nat: 'NED', ratingHint: 57, real: false, youth: true }
        ]
      },

      /* ===================================================================
       * Feyenoord — Rotterdam. One of the Dutch "big three".
       * =================================================================== */
      {
        name: 'Feyenoord', short: 'FEY', city: 'Rotterdam',
        color1: '#e30613', color2: '#ffffff', rep: 79,
        squad: [
          { name: 'Timon Wellenreuther', pos: 'GK', age: 30, nat: 'GER', ratingHint: 74, real: true, youth: false },
          { name: 'Quinten Timber', pos: 'CM', age: 24, nat: 'NED', ratingHint: 80, real: true, youth: false },
          { name: 'Anis Hadj Moussa', pos: 'WG', age: 23, nat: 'ALG', ratingHint: 76, real: true, youth: false },
          { name: 'Ayase Ueda', pos: 'ST', age: 27, nat: 'JPN', ratingHint: 76, real: true, youth: false },
          { name: 'Igor Paixao', pos: 'WG', age: 25, nat: 'BRA', ratingHint: 78, real: true, youth: false },
          { name: 'David Hancko', pos: 'CB', age: 28, nat: 'SVK', ratingHint: 79, real: true, youth: false },
          { name: 'Gernot Trauner', pos: 'CB', age: 33, nat: 'AUT', ratingHint: 75, real: true, youth: false },
          { name: 'Hugo Bueno', pos: 'FB', age: 23, nat: 'ESP', ratingHint: 72, real: true, youth: false },
          { name: 'In-beom Hwang', pos: 'CM', age: 29, nat: 'KOR', ratingHint: 75, real: true, youth: false },
          { name: 'Calvin Stengs', pos: 'AM', age: 26, nat: 'NED', ratingHint: 76, real: true, youth: false },
          { name: 'Bart Nieuwkoop', pos: 'FB', age: 29, nat: 'NED', ratingHint: 71, real: true, youth: false },
          { name: 'Chris-Kevin Nadje', pos: 'DM', age: 18, nat: 'NED', ratingHint: 61, real: false, youth: true },
          { name: 'Leo Sauer', pos: 'WG', age: 18, nat: 'SVK', ratingHint: 65, real: true, youth: true },
          { name: 'Joost van Aalst', pos: 'CB', age: 17, nat: 'NED', ratingHint: 58, real: false, youth: true }
        ]
      },

      /* ===================================================================
       * AZ Alkmaar — Alkmaar. Strong development side.
       * =================================================================== */
      {
        name: 'AZ Alkmaar', short: 'AZA', city: 'Alkmaar',
        color1: '#e3001b', color2: '#ffffff', rep: 72,
        squad: [
          { name: 'Rome-Jayden Owusu-Oduro', pos: 'GK', age: 20, nat: 'NED', ratingHint: 70, real: true, youth: false },
          { name: 'Jordy Clasie', pos: 'DM', age: 34, nat: 'NED', ratingHint: 73, real: true, youth: false },
          { name: 'Sven Mijnans', pos: 'AM', age: 25, nat: 'NED', ratingHint: 75, real: true, youth: false },
          { name: 'Ruben van Bommel', pos: 'WG', age: 21, nat: 'NED', ratingHint: 73, real: true, youth: false },
          { name: 'Troy Parrott', pos: 'ST', age: 23, nat: 'IRL', ratingHint: 74, real: true, youth: false },
          { name: 'Wouter Goes', pos: 'CB', age: 21, nat: 'NED', ratingHint: 73, real: true, youth: false },
          { name: 'Maxim Dekker', pos: 'CB', age: 22, nat: 'NED', ratingHint: 71, real: true, youth: false },
          { name: 'Mexx Meerdink', pos: 'ST', age: 22, nat: 'NED', ratingHint: 70, real: true, youth: false },
          { name: 'Peer Koopmeiners', pos: 'CM', age: 25, nat: 'NED', ratingHint: 71, real: true, youth: false },
          { name: 'Kees Smit', pos: 'CM', age: 19, nat: 'NED', ratingHint: 70, real: true, youth: false },
          { name: 'Seiya Maikuma', pos: 'FB', age: 28, nat: 'JPN', ratingHint: 69, real: true, youth: false },
          { name: 'Jayden Addai', pos: 'WG', age: 20, nat: 'NED', ratingHint: 71, real: true, youth: false },
          { name: 'Bram de Wit', pos: 'FB', age: 18, nat: 'NED', ratingHint: 59, real: false, youth: true },
          { name: 'Stijn Verhoeven', pos: 'AM', age: 17, nat: 'NED', ratingHint: 58, real: false, youth: true }
        ]
      },

      /* ===================================================================
       * FC Twente — Enschede.
       * =================================================================== */
      {
        name: 'FC Twente', short: 'TWE', city: 'Enschede',
        color1: '#e2001a', color2: '#000000', rep: 68,
        squad: [
          { name: 'Lars Unnerstall', pos: 'GK', age: 35, nat: 'GER', ratingHint: 74, real: true, youth: false },
          { name: 'Sem Steijn', pos: 'AM', age: 24, nat: 'NED', ratingHint: 76, real: true, youth: false },
          { name: 'Michel Vlap', pos: 'AM', age: 28, nat: 'NED', ratingHint: 72, real: true, youth: false },
          { name: 'Sam Lammers', pos: 'ST', age: 28, nat: 'NED', ratingHint: 72, real: true, youth: false },
          { name: 'Mees Hilgers', pos: 'CB', age: 24, nat: 'NED', ratingHint: 75, real: true, youth: false },
          { name: 'Max Bruns', pos: 'CB', age: 23, nat: 'NED', ratingHint: 69, real: true, youth: false },
          { name: 'Youri Regeer', pos: 'CM', age: 22, nat: 'NED', ratingHint: 71, real: true, youth: false },
          { name: 'Gijs Smal', pos: 'FB', age: 27, nat: 'NED', ratingHint: 70, real: true, youth: false },
          { name: 'Bart van Rooij', pos: 'FB', age: 24, nat: 'NED', ratingHint: 69, real: true, youth: false },
          { name: 'Daan Rots', pos: 'WG', age: 25, nat: 'NED', ratingHint: 69, real: true, youth: false },
          { name: 'Ricky van Wolfswinkel', pos: 'ST', age: 36, nat: 'NED', ratingHint: 68, real: true, youth: false },
          { name: 'Joran de Groot', pos: 'CM', age: 18, nat: 'NED', ratingHint: 58, real: false, youth: true },
          { name: 'Tijmen Bouwhuis', pos: 'GK', age: 17, nat: 'NED', ratingHint: 56, real: false, youth: true }
        ]
      },

      /* ===================================================================
       * FC Utrecht — Utrecht.
       * =================================================================== */
      {
        name: 'FC Utrecht', short: 'UTR', city: 'Utrecht',
        color1: '#e2001a', color2: '#ffffff', rep: 67,
        squad: [
          { name: 'Vasilios Barkas', pos: 'GK', age: 31, nat: 'GRE', ratingHint: 71, real: true, youth: false },
          { name: 'Can Bozdogan', pos: 'CM', age: 24, nat: 'TUR', ratingHint: 71, real: true, youth: false },
          { name: 'Yoann Cathline', pos: 'WG', age: 23, nat: 'FRA', ratingHint: 70, real: true, youth: false },
          { name: 'Miguel Rodriguez', pos: 'ST', age: 22, nat: 'ESP', ratingHint: 69, real: true, youth: false },
          { name: 'Nick Viergever', pos: 'CB', age: 36, nat: 'NED', ratingHint: 68, real: true, youth: false },
          { name: 'Mike van der Hoorn', pos: 'CB', age: 33, nat: 'NED', ratingHint: 69, real: true, youth: false },
          { name: 'Souffian El Karouani', pos: 'FB', age: 25, nat: 'MAR', ratingHint: 72, real: true, youth: false },
          { name: 'Sebastien Haller', pos: 'ST', age: 31, nat: 'CIV', ratingHint: 73, real: true, youth: false },
          { name: 'David Min', pos: 'WG', age: 24, nat: 'NED', ratingHint: 68, real: true, youth: false },
          { name: 'Alonzo Engwanda', pos: 'DM', age: 25, nat: 'FRA', ratingHint: 68, real: true, youth: false },
          { name: 'Niklas Vesterlund', pos: 'CM', age: 23, nat: 'DEN', ratingHint: 67, real: true, youth: false },
          { name: 'Lasse Vibe Pedersen', pos: 'AM', age: 18, nat: 'NED', ratingHint: 57, real: false, youth: true },
          { name: 'Florian Beekhof', pos: 'CB', age: 17, nat: 'NED', ratingHint: 56, real: false, youth: true }
        ]
      },

      /* ===================================================================
       * FC Groningen — Groningen.
       * =================================================================== */
      {
        name: 'FC Groningen', short: 'GRO', city: 'Groningen',
        color1: '#007a33', color2: '#ffffff', rep: 60,
        squad: [
          { name: 'Etienne Vaessen', pos: 'GK', age: 30, nat: 'NED', ratingHint: 69, real: true, youth: false },
          { name: 'Thom van Bergen', pos: 'WG', age: 22, nat: 'NED', ratingHint: 67, real: true, youth: false },
          { name: 'Brian de Keersmaecker', pos: 'AM', age: 26, nat: 'BEL', ratingHint: 66, real: true, youth: false },
          { name: 'Stije Resink', pos: 'CB', age: 22, nat: 'NED', ratingHint: 65, real: true, youth: false },
          { name: 'Marvin Peersman', pos: 'FB', age: 33, nat: 'BEL', ratingHint: 64, real: true, youth: false },
          { name: 'Leandro Bacuna', pos: 'CM', age: 34, nat: 'CUW', ratingHint: 67, real: true, youth: false },
          { name: 'Romano Postema', pos: 'ST', age: 23, nat: 'NED', ratingHint: 66, real: true, youth: false },
          { name: 'Luciano Valente', pos: 'CM', age: 21, nat: 'NED', ratingHint: 68, real: true, youth: false },
          { name: 'Jan Hoekstra', pos: 'FB', age: 24, nat: 'NED', ratingHint: 60, real: false, youth: false },
          { name: 'Tim Beekema', pos: 'DM', age: 26, nat: 'NED', ratingHint: 61, real: false, youth: false },
          { name: 'Dennis Wierda', pos: 'WG', age: 18, nat: 'NED', ratingHint: 56, real: false, youth: true },
          { name: 'Sander Talsma', pos: 'GK', age: 17, nat: 'NED', ratingHint: 54, real: false, youth: true }
        ]
      },

      /* ===================================================================
       * Sparta Rotterdam — Rotterdam.
       * =================================================================== */
      {
        name: 'Sparta Rotterdam', short: 'SPA', city: 'Rotterdam',
        color1: '#e30613', color2: '#ffffff', rep: 58,
        squad: [
          { name: 'Nick Olij', pos: 'GK', age: 30, nat: 'NED', ratingHint: 70, real: true, youth: false },
          { name: 'Tobias Lauritsen', pos: 'ST', age: 28, nat: 'NOR', ratingHint: 70, real: true, youth: false },
          { name: 'Charles-Andreas Brym', pos: 'WG', age: 27, nat: 'CAN', ratingHint: 66, real: true, youth: false },
          { name: 'Koki Saito', pos: 'WG', age: 24, nat: 'JPN', ratingHint: 68, real: true, youth: false },
          { name: 'Mike Eerdhuijzen', pos: 'CB', age: 24, nat: 'NED', ratingHint: 65, real: true, youth: false },
          { name: 'Bart Vriends', pos: 'CB', age: 34, nat: 'NED', ratingHint: 63, real: true, youth: false },
          { name: 'Pelle Clement', pos: 'CM', age: 29, nat: 'NED', ratingHint: 66, real: true, youth: false },
          { name: 'Shunsuke Mito', pos: 'AM', age: 26, nat: 'JPN', ratingHint: 64, real: true, youth: false },
          { name: 'Ruben Vinagre', pos: 'FB', age: 26, nat: 'POR', ratingHint: 65, real: false, youth: false },
          { name: 'Joris Kramer', pos: 'CB', age: 29, nat: 'NED', ratingHint: 63, real: false, youth: false },
          { name: 'Daan Meindersma', pos: 'CM', age: 18, nat: 'NED', ratingHint: 55, real: false, youth: true },
          { name: 'Rick van Doorn', pos: 'FB', age: 17, nat: 'NED', ratingHint: 54, real: false, youth: true }
        ]
      },

      /* ===================================================================
       * Go Ahead Eagles — Deventer. KNVB Cup winners 2025.
       * =================================================================== */
      {
        name: 'Go Ahead Eagles', short: 'GAE', city: 'Deventer',
        color1: '#fff200', color2: '#e2001a', rep: 60,
        squad: [
          { name: 'Jari De Busser', pos: 'GK', age: 24, nat: 'BEL', ratingHint: 68, real: true, youth: false },
          { name: 'Victor Edvardsen', pos: 'WG', age: 29, nat: 'SWE', ratingHint: 68, real: true, youth: false },
          { name: 'Mats Deijl', pos: 'FB', age: 29, nat: 'NED', ratingHint: 66, real: true, youth: false },
          { name: 'Gerrit Nauber', pos: 'CB', age: 33, nat: 'GER', ratingHint: 65, real: true, youth: false },
          { name: 'Mathis Suray', pos: 'AM', age: 27, nat: 'BEL', ratingHint: 65, real: true, youth: false },
          { name: 'Oliver Edvardsen', pos: 'WG', age: 26, nat: 'NOR', ratingHint: 67, real: true, youth: false },
          { name: 'Sylla Sow', pos: 'ST', age: 28, nat: 'NED', ratingHint: 65, real: true, youth: false },
          { name: 'Evert Linthorst', pos: 'CM', age: 28, nat: 'NED', ratingHint: 64, real: true, youth: false },
          { name: 'Joris Kramer', pos: 'CB', age: 24, nat: 'NED', ratingHint: 62, real: false, youth: false },
          { name: 'Tom Reijnders', pos: 'DM', age: 27, nat: 'NED', ratingHint: 63, real: false, youth: false },
          { name: 'Wessel Brunink', pos: 'AM', age: 18, nat: 'NED', ratingHint: 56, real: false, youth: true },
          { name: 'Bram Holtkamp', pos: 'CB', age: 17, nat: 'NED', ratingHint: 54, real: false, youth: true }
        ]
      },

      /* ===================================================================
       * NEC Nijmegen — Nijmegen.
       * =================================================================== */
      {
        name: 'NEC Nijmegen', short: 'NEC', city: 'Nijmegen',
        color1: '#e2001a', color2: '#1d1d1b', rep: 61,
        squad: [
          { name: 'Robin Roefs', pos: 'GK', age: 22, nat: 'NED', ratingHint: 71, real: true, youth: false },
          { name: 'Sontje Hansen', pos: 'WG', age: 23, nat: 'NED', ratingHint: 70, real: true, youth: false },
          { name: 'Kodai Sano', pos: 'CM', age: 27, nat: 'JPN', ratingHint: 68, real: true, youth: false },
          { name: 'Bryan Linssen', pos: 'ST', age: 35, nat: 'NED', ratingHint: 66, real: true, youth: false },
          { name: 'Calvin Verdonk', pos: 'FB', age: 28, nat: 'IDN', ratingHint: 69, real: true, youth: false },
          { name: 'Brayann Pereira', pos: 'FB', age: 24, nat: 'POR', ratingHint: 65, real: true, youth: false },
          { name: 'Philippe Sandler', pos: 'CB', age: 28, nat: 'NED', ratingHint: 66, real: true, youth: false },
          { name: 'Dirk Proper', pos: 'CM', age: 24, nat: 'NED', ratingHint: 67, real: true, youth: false },
          { name: 'Koki Ogawa', pos: 'ST', age: 28, nat: 'JPN', ratingHint: 68, real: true, youth: false },
          { name: 'Marcos Lopez', pos: 'CB', age: 26, nat: 'NED', ratingHint: 60, real: false, youth: false },
          { name: 'Stan Heerkens', pos: 'AM', age: 18, nat: 'NED', ratingHint: 56, real: false, youth: true },
          { name: 'Luuk Brouwers', pos: 'DM', age: 17, nat: 'NED', ratingHint: 55, real: false, youth: true }
        ]
      },

      /* ===================================================================
       * Heracles Almelo — Almelo.
       * =================================================================== */
      {
        name: 'Heracles Almelo', short: 'HER', city: 'Almelo',
        color1: '#000000', color2: '#fff200', rep: 55,
        squad: [
          { name: 'Fabian de Keijzer', pos: 'GK', age: 25, nat: 'NED', ratingHint: 66, real: true, youth: false },
          { name: 'Luka Kulenovic', pos: 'ST', age: 25, nat: 'BEL', ratingHint: 65, real: true, youth: false },
          { name: 'Jizz Hornkamp', pos: 'ST', age: 27, nat: 'NED', ratingHint: 64, real: true, youth: false },
          { name: 'Mario Engels', pos: 'WG', age: 31, nat: 'GER', ratingHint: 63, real: true, youth: false },
          { name: 'Antonis Martis', pos: 'CB', age: 24, nat: 'CYP', ratingHint: 62, real: true, youth: false },
          { name: 'Bryan Limbombe', pos: 'WG', age: 25, nat: 'BEL', ratingHint: 63, real: true, youth: false },
          { name: 'Thomas Bruns', pos: 'CM', age: 33, nat: 'NED', ratingHint: 62, real: true, youth: false },
          { name: 'Sven Sonneveld', pos: 'CB', age: 23, nat: 'NED', ratingHint: 60, real: false, youth: false },
          { name: 'Daan Bakx', pos: 'FB', age: 25, nat: 'NED', ratingHint: 60, real: false, youth: false },
          { name: 'Tygo Land', pos: 'DM', age: 24, nat: 'NED', ratingHint: 59, real: false, youth: false },
          { name: 'Niek Oude Wesselink', pos: 'AM', age: 18, nat: 'NED', ratingHint: 55, real: false, youth: true },
          { name: 'Jens Brinkman', pos: 'GK', age: 17, nat: 'NED', ratingHint: 53, real: false, youth: true }
        ]
      },

      /* ===================================================================
       * PEC Zwolle — Zwolle.
       * =================================================================== */
      {
        name: 'PEC Zwolle', short: 'PEC', city: 'Zwolle',
        color1: '#0a4ea2', color2: '#ffffff', rep: 56,
        squad: [
          { name: 'Jasper Schendelaar', pos: 'GK', age: 24, nat: 'NED', ratingHint: 66, real: true, youth: false },
          { name: 'Younes Taha', pos: 'AM', age: 25, nat: 'MAR', ratingHint: 67, real: true, youth: false },
          { name: 'Nicolas Lucassen', pos: 'WG', age: 24, nat: 'NED', ratingHint: 63, real: true, youth: false },
          { name: 'Davy van den Berg', pos: 'WG', age: 24, nat: 'NED', ratingHint: 63, real: true, youth: false },
          { name: 'Koen Kostons', pos: 'ST', age: 22, nat: 'NED', ratingHint: 63, real: true, youth: false },
          { name: 'Anselmo Garcia MacNulty', pos: 'CB', age: 23, nat: 'AUT', ratingHint: 64, real: true, youth: false },
          { name: 'Thomas van den Belt', pos: 'CM', age: 24, nat: 'NED', ratingHint: 64, real: true, youth: false },
          { name: 'Sam Kersten', pos: 'CB', age: 26, nat: 'NED', ratingHint: 62, real: true, youth: false },
          { name: 'Bram van Polen', pos: 'FB', age: 39, nat: 'NED', ratingHint: 58, real: true, youth: false },
          { name: 'Mees de Graaf', pos: 'DM', age: 24, nat: 'NED', ratingHint: 60, real: false, youth: false },
          { name: 'Stef Vos', pos: 'AM', age: 18, nat: 'NED', ratingHint: 55, real: false, youth: true },
          { name: 'Rens Dijkhuizen', pos: 'FB', age: 17, nat: 'NED', ratingHint: 53, real: false, youth: true }
        ]
      },

      /* ===================================================================
       * Fortuna Sittard — Sittard.
       * =================================================================== */
      {
        name: 'Fortuna Sittard', short: 'FOR', city: 'Sittard',
        color1: '#fff200', color2: '#e2001a', rep: 54,
        squad: [
          { name: 'Robbin Ruiter', pos: 'GK', age: 38, nat: 'NED', ratingHint: 63, real: true, youth: false },
          { name: 'Kaan Caliskaner', pos: 'ST', age: 24, nat: 'GER', ratingHint: 64, real: true, youth: false },
          { name: 'Iliass Bel Hassani', pos: 'AM', age: 33, nat: 'MAR', ratingHint: 63, real: true, youth: false },
          { name: 'Ivo Pinto', pos: 'FB', age: 35, nat: 'POR', ratingHint: 60, real: true, youth: false },
          { name: 'Alen Halilovic', pos: 'AM', age: 29, nat: 'CRO', ratingHint: 65, real: true, youth: false },
          { name: 'Inigo Cordoba', pos: 'WG', age: 28, nat: 'ESP', ratingHint: 63, real: true, youth: false },
          { name: 'Rodrigo Guth', pos: 'CB', age: 25, nat: 'BRA', ratingHint: 62, real: true, youth: false },
          { name: 'Jonas Boldt', pos: 'CB', age: 24, nat: 'GER', ratingHint: 59, real: false, youth: false },
          { name: 'Marco Rente', pos: 'FB', age: 25, nat: 'GER', ratingHint: 59, real: false, youth: false },
          { name: 'Pelle van Amersfoort', pos: 'CM', age: 28, nat: 'NED', ratingHint: 62, real: true, youth: false },
          { name: 'Tim Verschuren', pos: 'DM', age: 18, nat: 'NED', ratingHint: 54, real: false, youth: true },
          { name: 'Lucas Bongers', pos: 'WG', age: 17, nat: 'NED', ratingHint: 53, real: false, youth: true }
        ]
      },

      /* ===================================================================
       * Almere City FC — Almere.
       * =================================================================== */
      {
        name: 'Almere City FC', short: 'ALM', city: 'Almere',
        color1: '#000000', color2: '#e2001a', rep: 52,
        squad: [
          { name: 'Nordin Bakker', pos: 'GK', age: 28, nat: 'NED', ratingHint: 63, real: true, youth: false },
          { name: 'Stije Resink', pos: 'CB', age: 22, nat: 'NED', ratingHint: 61, real: false, youth: false },
          { name: 'Lance Duijvestijn', pos: 'WG', age: 27, nat: 'NED', ratingHint: 62, real: true, youth: false },
          { name: 'Theo Barbet', pos: 'CB', age: 30, nat: 'FRA', ratingHint: 61, real: true, youth: false },
          { name: 'Kornelius Hansen', pos: 'WG', age: 23, nat: 'NOR', ratingHint: 60, real: false, youth: false },
          { name: 'Joshua Brenet', pos: 'FB', age: 31, nat: 'NED', ratingHint: 63, real: true, youth: false },
          { name: 'Rajiv van La Parra', pos: 'AM', age: 34, nat: 'NED', ratingHint: 61, real: true, youth: false },
          { name: 'Daniel Hoegh', pos: 'CB', age: 34, nat: 'DEN', ratingHint: 60, real: true, youth: false },
          { name: 'Mees Bakker', pos: 'CM', age: 23, nat: 'NED', ratingHint: 58, real: false, youth: false },
          { name: 'Sven Braken', pos: 'ST', age: 31, nat: 'NED', ratingHint: 60, real: false, youth: false },
          { name: 'Wessel Dammers', pos: 'CB', age: 30, nat: 'NED', ratingHint: 60, real: true, youth: false },
          { name: 'Jurre Vreman', pos: 'AM', age: 18, nat: 'NED', ratingHint: 54, real: false, youth: true },
          { name: 'Tygo Hofman', pos: 'FB', age: 17, nat: 'NED', ratingHint: 52, real: false, youth: true }
        ]
      },

      /* ===================================================================
       * RKC Waalwijk — Waalwijk.
       * =================================================================== */
      {
        name: 'RKC Waalwijk', short: 'RKC', city: 'Waalwijk',
        color1: '#fff200', color2: '#0a4ea2', rep: 52,
        squad: [
          { name: 'Jordy Kuijer', pos: 'GK', age: 23, nat: 'NED', ratingHint: 62, real: false, youth: false },
          { name: 'Oskar Zawada', pos: 'ST', age: 28, nat: 'POL', ratingHint: 63, real: true, youth: false },
          { name: 'David Min', pos: 'WG', age: 24, nat: 'NED', ratingHint: 61, real: false, youth: false },
          { name: 'Daouda Weidmann', pos: 'WG', age: 22, nat: 'GER', ratingHint: 60, real: true, youth: false },
          { name: 'Dario van den Buijs', pos: 'CB', age: 30, nat: 'NED', ratingHint: 61, real: true, youth: false },
          { name: 'Liam van Gelderen', pos: 'FB', age: 24, nat: 'NED', ratingHint: 60, real: true, youth: false },
          { name: 'Mohamed Ihattaren', pos: 'AM', age: 23, nat: 'NED', ratingHint: 64, real: true, youth: false },
          { name: 'Yassin Oukili', pos: 'CM', age: 25, nat: 'MAR', ratingHint: 61, real: true, youth: false },
          { name: 'Lourens Kremers', pos: 'CB', age: 25, nat: 'NED', ratingHint: 58, real: false, youth: false },
          { name: 'Robin Snijders', pos: 'DM', age: 26, nat: 'NED', ratingHint: 58, real: false, youth: false },
          { name: 'Sander Hagedoorn', pos: 'AM', age: 18, nat: 'NED', ratingHint: 53, real: false, youth: true },
          { name: 'Pim van der Heijden', pos: 'FB', age: 17, nat: 'NED', ratingHint: 52, real: false, youth: true }
        ]
      },

      /* ===================================================================
       * NAC Breda — Breda.
       * =================================================================== */
      {
        name: 'NAC Breda', short: 'NAC', city: 'Breda',
        color1: '#fff200', color2: '#000000', rep: 53,
        squad: [
          { name: 'Daniel Bielica', pos: 'GK', age: 23, nat: 'POL', ratingHint: 62, real: false, youth: false },
          { name: 'Sydney van Hooijdonk', pos: 'ST', age: 25, nat: 'NED', ratingHint: 65, real: true, youth: false },
          { name: 'Cisse Sandra', pos: 'AM', age: 22, nat: 'BEL', ratingHint: 62, real: true, youth: false },
          { name: 'Leo Greiml', pos: 'CB', age: 24, nat: 'AUT', ratingHint: 62, real: true, youth: false },
          { name: 'Boyd Lucassen', pos: 'FB', age: 24, nat: 'NED', ratingHint: 60, real: true, youth: false },
          { name: 'Kacper Kostorz', pos: 'ST', age: 26, nat: 'POL', ratingHint: 60, real: false, youth: false },
          { name: 'Dominik Janosek', pos: 'CM', age: 27, nat: 'CZE', ratingHint: 61, real: true, youth: false },
          { name: 'Charles-Andreas Brym', pos: 'WG', age: 27, nat: 'CAN', ratingHint: 61, real: false, youth: false },
          { name: 'Fredrik Oldrup Jensen', pos: 'CM', age: 32, nat: 'NOR', ratingHint: 61, real: true, youth: false },
          { name: 'Mats Seuntjens', pos: 'AM', age: 33, nat: 'NED', ratingHint: 63, real: true, youth: false },
          { name: 'Joris Delle', pos: 'GK', age: 35, nat: 'FRA', ratingHint: 62, real: true, youth: false },
          { name: 'Tygo Mulder', pos: 'WG', age: 18, nat: 'NED', ratingHint: 53, real: false, youth: true },
          { name: 'Sven Akkermans', pos: 'CB', age: 17, nat: 'NED', ratingHint: 52, real: false, youth: true }
        ]
      },

      /* ===================================================================
       * Willem II — Tilburg.
       * =================================================================== */
      {
        name: 'Willem II', short: 'WIL', city: 'Tilburg',
        color1: '#e2001a', color2: '#0a4ea2', rep: 53,
        squad: [
          { name: 'Connor van den Berg', pos: 'GK', age: 23, nat: 'NED', ratingHint: 62, real: false, youth: false },
          { name: 'Jeremy Bokila', pos: 'ST', age: 36, nat: 'COD', ratingHint: 60, real: true, youth: false },
          { name: 'Kyan van Dorp', pos: 'AM', age: 23, nat: 'NED', ratingHint: 61, real: true, youth: false },
          { name: 'Max Svensson', pos: 'WG', age: 24, nat: 'ESP', ratingHint: 62, real: true, youth: false },
          { name: 'Jeremy Bokila', pos: 'CB', age: 27, nat: 'NED', ratingHint: 59, real: false, youth: false },
          { name: 'Ringo Meerveld', pos: 'CM', age: 24, nat: 'NED', ratingHint: 61, real: true, youth: false },
          { name: 'Jizz Hornkamp', pos: 'ST', age: 27, nat: 'NED', ratingHint: 62, real: false, youth: false },
          { name: 'Thijs Oosting', pos: 'AM', age: 26, nat: 'NED', ratingHint: 62, real: true, youth: false },
          { name: 'Runar Hauge', pos: 'WG', age: 24, nat: 'NOR', ratingHint: 61, real: true, youth: false },
          { name: 'Mees de Wit', pos: 'CB', age: 25, nat: 'NED', ratingHint: 58, real: false, youth: false },
          { name: 'Stan van Bladeren', pos: 'FB', age: 24, nat: 'NED', ratingHint: 58, real: false, youth: false },
          { name: 'Daan Reijnen', pos: 'DM', age: 18, nat: 'NED', ratingHint: 53, real: false, youth: true },
          { name: 'Luuk Smits', pos: 'GK', age: 17, nat: 'NED', ratingHint: 51, real: false, youth: true }
        ]
      },

      /* ===================================================================
       * Excelsior — Rotterdam.
       * =================================================================== */
      {
        name: 'Excelsior', short: 'EXC', city: 'Rotterdam',
        color1: '#e2001a', color2: '#000000', rep: 50,
        squad: [
          { name: 'Stijn van Gassel', pos: 'GK', age: 29, nat: 'NED', ratingHint: 62, real: true, youth: false },
          { name: 'Couhaib Driouech', pos: 'WG', age: 23, nat: 'MAR', ratingHint: 64, real: true, youth: false },
          { name: 'Troy Parrott', pos: 'ST', age: 23, nat: 'IRL', ratingHint: 60, real: false, youth: false },
          { name: 'Casper Widell', pos: 'CM', age: 25, nat: 'SWE', ratingHint: 61, real: true, youth: false },
          { name: 'Siebe Horemans', pos: 'FB', age: 25, nat: 'BEL', ratingHint: 60, real: true, youth: false },
          { name: 'Redouan El Yaakoubi', pos: 'CB', age: 29, nat: 'MAR', ratingHint: 62, real: true, youth: false },
          { name: 'Mike van Duinen', pos: 'ST', age: 33, nat: 'NED', ratingHint: 60, real: true, youth: false },
          { name: 'Julian Baas', pos: 'CM', age: 23, nat: 'NED', ratingHint: 59, real: true, youth: false },
          { name: 'Sven Nieuwpoort', pos: 'CB', age: 24, nat: 'NED', ratingHint: 58, real: false, youth: false },
          { name: 'Niek Hoogveld', pos: 'FB', age: 25, nat: 'NED', ratingHint: 57, real: false, youth: false },
          { name: 'Marouan Azarkan', pos: 'AM', age: 23, nat: 'NED', ratingHint: 60, real: true, youth: false },
          { name: 'Bram de Leeuw', pos: 'WG', age: 18, nat: 'NED', ratingHint: 52, real: false, youth: true },
          { name: 'Joost Kaners', pos: 'DM', age: 17, nat: 'NED', ratingHint: 51, real: false, youth: true }
        ]
      }

    ]
  });
})();
