/* db-seriea.js — Italian top flight payload (load #5, after contract+i18n, before data)
 *
 * Real club & player NAMES are public-fact labels only (real:true).
 * ALL numeric values (rep, ratingHint) are ORIGINAL, APPROXIMATE, NON-OFFICIAL
 * estimates by the author — NOT copied from FM/FIFA or any third-party database.
 * Uncertain / algorithmic-filler players are real:false. Youth depth is youth:true.
 *
 * Data convention: data.js / ui.js read the chosen leagueId. This module ONLY
 * calls FM.DB.register at load time (IRON RULE — no other FM.* module calls).
 *
 * ratingHint bands used: elite 85-92 / starter 75-84 / role 65-74 / youth 55-70.
 * rep bands: elite ~80-90 / strong ~68-79 / mid ~52-67 / small ~40-51.
 */
;(function () {
  'use strict';
  if (!window.FM || !FM.DB) throw new Error('[db-seriea] FM.DB missing (load order)');

  FM.DB.register({
    id: 'seriea',
    name: '意大利甲级联赛 (Serie A)',
    country: 'ITA',
    tier: 1,
    clubs: [

      /* ===================== INTER (Internazionale) ===================== */
      {
        name: 'Inter', short: 'INT', city: 'Milan',
        color1: '#0b1f8a', color2: '#000000', rep: 86,
        squad: [
          { name: 'Yann Sommer',        pos: 'GK', age: 35, nat: 'SUI', ratingHint: 80, real: true,  youth: false },
          { name: 'Alessandro Bastoni', pos: 'CB', age: 25, nat: 'ITA', ratingHint: 84, real: true,  youth: false },
          { name: 'Francesco Acerbi',   pos: 'CB', age: 36, nat: 'ITA', ratingHint: 78, real: true,  youth: false },
          { name: 'Benjamin Pavard',    pos: 'CB', age: 28, nat: 'FRA', ratingHint: 80, real: true,  youth: false },
          { name: 'Federico Dimarco',   pos: 'FB', age: 26, nat: 'ITA', ratingHint: 83, real: true,  youth: false },
          { name: 'Denzel Dumfries',    pos: 'FB', age: 28, nat: 'NED', ratingHint: 79, real: true,  youth: false },
          { name: 'Nicolo Barella',     pos: 'CM', age: 27, nat: 'ITA', ratingHint: 86, real: true,  youth: false },
          { name: 'Hakan Calhanoglu',   pos: 'DM', age: 30, nat: 'TUR', ratingHint: 85, real: true,  youth: false },
          { name: 'Henrikh Mkhitaryan', pos: 'CM', age: 35, nat: 'ARM', ratingHint: 79, real: true,  youth: false },
          { name: 'Davide Frattesi',    pos: 'CM', age: 24, nat: 'ITA', ratingHint: 77, real: true,  youth: false },
          { name: 'Lautaro Martinez',   pos: 'ST', age: 27, nat: 'ARG', ratingHint: 88, real: true,  youth: false },
          { name: 'Marcus Thuram',      pos: 'ST', age: 27, nat: 'FRA', ratingHint: 84, real: true,  youth: false },
          { name: 'Marko Arnautovic',   pos: 'ST', age: 35, nat: 'AUT', ratingHint: 72, real: true,  youth: false },
          { name: 'Carlos Augusto',     pos: 'FB', age: 25, nat: 'BRA', ratingHint: 75, real: true,  youth: false },
          { name: 'Stefan de Vrij',     pos: 'CB', age: 32, nat: 'NED', ratingHint: 76, real: true,  youth: false },
          { name: 'Piotr Zielinski',    pos: 'AM', age: 30, nat: 'POL', ratingHint: 80, real: true,  youth: false },
          { name: 'Matteo Darmian',     pos: 'FB', age: 34, nat: 'ITA', ratingHint: 73, real: true,  youth: false },
          { name: 'Emil Audero',        pos: 'GK', age: 27, nat: 'ITA', ratingHint: 71, real: false, youth: false },
          { name: 'Tomas Bellini',      pos: 'WG', age: 23, nat: 'ITA', ratingHint: 68, real: false, youth: false },
          { name: 'Andrea Foschi',      pos: 'DM', age: 22, nat: 'ITA', ratingHint: 66, real: false, youth: false },
          { name: 'Luca Marchetti',     pos: 'CB', age: 18, nat: 'ITA', ratingHint: 60, real: false, youth: true },
          { name: 'Pietro Conti',       pos: 'ST', age: 17, nat: 'ITA', ratingHint: 58, real: false, youth: true },
          { name: 'Samuele Greco',      pos: 'AM', age: 18, nat: 'ITA', ratingHint: 61, real: false, youth: true }
        ]
      },

      /* ===================== AC MILAN ===================== */
      {
        name: 'AC Milan', short: 'MIL', city: 'Milan',
        color1: '#fb090b', color2: '#000000', rep: 84,
        squad: [
          { name: 'Mike Maignan',        pos: 'GK', age: 29, nat: 'FRA', ratingHint: 85, real: true,  youth: false },
          { name: 'Theo Hernandez',      pos: 'FB', age: 27, nat: 'FRA', ratingHint: 85, real: true,  youth: false },
          { name: 'Fikayo Tomori',       pos: 'CB', age: 26, nat: 'ENG', ratingHint: 81, real: true,  youth: false },
          { name: 'Malick Thiaw',        pos: 'CB', age: 23, nat: 'GER', ratingHint: 76, real: true,  youth: false },
          { name: 'Davide Calabria',     pos: 'FB', age: 27, nat: 'ITA', ratingHint: 75, real: true,  youth: false },
          { name: 'Tijjani Reijnders',   pos: 'CM', age: 26, nat: 'NED', ratingHint: 81, real: true,  youth: false },
          { name: 'Ruben Loftus-Cheek',  pos: 'CM', age: 28, nat: 'ENG', ratingHint: 78, real: true,  youth: false },
          { name: 'Yunus Musah',         pos: 'CM', age: 21, nat: 'USA', ratingHint: 74, real: true,  youth: false },
          { name: 'Rafael Leao',         pos: 'WG', age: 25, nat: 'POR', ratingHint: 86, real: true,  youth: false },
          { name: 'Christian Pulisic',   pos: 'WG', age: 26, nat: 'USA', ratingHint: 83, real: true,  youth: false },
          { name: 'Olivier Giroud',      pos: 'ST', age: 37, nat: 'FRA', ratingHint: 76, real: true,  youth: false },
          { name: 'Alvaro Morata',       pos: 'ST', age: 31, nat: 'ESP', ratingHint: 80, real: true,  youth: false },
          { name: 'Tammy Abraham',       pos: 'ST', age: 27, nat: 'ENG', ratingHint: 76, real: true,  youth: false },
          { name: 'Ismael Bennacer',     pos: 'DM', age: 26, nat: 'ALG', ratingHint: 79, real: true,  youth: false },
          { name: 'Pierre Kalulu',       pos: 'CB', age: 24, nat: 'FRA', ratingHint: 75, real: true,  youth: false },
          { name: 'Strahinja Pavlovic',  pos: 'CB', age: 23, nat: 'SRB', ratingHint: 75, real: true,  youth: false },
          { name: 'Noah Okafor',         pos: 'WG', age: 24, nat: 'SUI', ratingHint: 74, real: true,  youth: false },
          { name: 'Marco Sportiello',    pos: 'GK', age: 32, nat: 'ITA', ratingHint: 70, real: true,  youth: false },
          { name: 'Federico Marra',      pos: 'AM', age: 22, nat: 'ITA', ratingHint: 66, real: false, youth: false },
          { name: 'Giorgio Vitali',      pos: 'DM', age: 23, nat: 'ITA', ratingHint: 67, real: false, youth: false },
          { name: 'Lorenzo Bianchi',     pos: 'CB', age: 18, nat: 'ITA', ratingHint: 60, real: false, youth: true },
          { name: 'Mattia Ferri',        pos: 'WG', age: 17, nat: 'ITA', ratingHint: 59, real: false, youth: true },
          { name: 'Davide Rinaldi',      pos: 'ST', age: 18, nat: 'ITA', ratingHint: 61, real: false, youth: true }
        ]
      },

      /* ===================== JUVENTUS ===================== */
      {
        name: 'Juventus', short: 'JUV', city: 'Turin',
        color1: '#000000', color2: '#ffffff', rep: 84,
        squad: [
          { name: 'Michele Di Gregorio', pos: 'GK', age: 27, nat: 'ITA', ratingHint: 78, real: true,  youth: false },
          { name: 'Gleison Bremer',      pos: 'CB', age: 27, nat: 'BRA', ratingHint: 84, real: true,  youth: false },
          { name: 'Federico Gatti',      pos: 'CB', age: 26, nat: 'ITA', ratingHint: 77, real: true,  youth: false },
          { name: 'Danilo',              pos: 'CB', age: 33, nat: 'BRA', ratingHint: 77, real: true,  youth: false },
          { name: 'Andrea Cambiaso',     pos: 'FB', age: 24, nat: 'ITA', ratingHint: 78, real: true,  youth: false },
          { name: 'Manuel Locatelli',    pos: 'DM', age: 26, nat: 'ITA', ratingHint: 79, real: true,  youth: false },
          { name: 'Khephren Thuram',     pos: 'CM', age: 23, nat: 'FRA', ratingHint: 78, real: true,  youth: false },
          { name: 'Teun Koopmeiners',    pos: 'CM', age: 26, nat: 'NED', ratingHint: 81, real: true,  youth: false },
          { name: 'Weston McKennie',     pos: 'CM', age: 26, nat: 'USA', ratingHint: 76, real: true,  youth: false },
          { name: 'Nicolas Gonzalez',    pos: 'WG', age: 26, nat: 'ARG', ratingHint: 79, real: true,  youth: false },
          { name: 'Kenan Yildiz',        pos: 'AM', age: 19, nat: 'TUR', ratingHint: 77, real: true,  youth: false },
          { name: 'Dusan Vlahovic',      pos: 'ST', age: 24, nat: 'SRB', ratingHint: 84, real: true,  youth: false },
          { name: 'Timothy Weah',        pos: 'WG', age: 24, nat: 'USA', ratingHint: 75, real: true,  youth: false },
          { name: 'Pierre Kalulu',       pos: 'CB', age: 24, nat: 'FRA', ratingHint: 75, real: false, youth: false },
          { name: 'Juan Cabal',          pos: 'FB', age: 23, nat: 'COL', ratingHint: 74, real: true,  youth: false },
          { name: 'Douglas Luiz',        pos: 'CM', age: 26, nat: 'BRA', ratingHint: 81, real: true,  youth: false },
          { name: 'Mattia Perin',        pos: 'GK', age: 31, nat: 'ITA', ratingHint: 73, real: true,  youth: false },
          { name: 'Samuel Mbangula',     pos: 'WG', age: 20, nat: 'BEL', ratingHint: 70, real: true,  youth: false },
          { name: 'Alessandro Russo',    pos: 'DM', age: 22, nat: 'ITA', ratingHint: 66, real: false, youth: false },
          { name: 'Marco Esposito',      pos: 'CB', age: 21, nat: 'ITA', ratingHint: 65, real: false, youth: false },
          { name: 'Nicolo Savona',       pos: 'FB', age: 19, nat: 'ITA', ratingHint: 64, real: true,  youth: false },
          { name: 'Tommaso Greco',       pos: 'AM', age: 18, nat: 'ITA', ratingHint: 61, real: false, youth: true },
          { name: 'Luca Moretti',        pos: 'ST', age: 17, nat: 'ITA', ratingHint: 58, real: false, youth: true }
        ]
      },

      /* ===================== NAPOLI ===================== */
      {
        name: 'Napoli', short: 'NAP', city: 'Naples',
        color1: '#199fdb', color2: '#ffffff', rep: 82,
        squad: [
          { name: 'Alex Meret',          pos: 'GK', age: 27, nat: 'ITA', ratingHint: 78, real: true,  youth: false },
          { name: 'Amir Rrahmani',       pos: 'CB', age: 30, nat: 'KOS', ratingHint: 77, real: true,  youth: false },
          { name: 'Alessandro Buongiorno',pos: 'CB', age: 25, nat: 'ITA', ratingHint: 80, real: true,  youth: false },
          { name: 'Giovanni Di Lorenzo', pos: 'FB', age: 31, nat: 'ITA', ratingHint: 80, real: true,  youth: false },
          { name: 'Leonardo Spinazzola',  pos: 'FB', age: 31, nat: 'ITA', ratingHint: 75, real: true,  youth: false },
          { name: 'Stanislav Lobotka',   pos: 'DM', age: 29, nat: 'SVK', ratingHint: 82, real: true,  youth: false },
          { name: 'Andre-Frank Anguissa',pos: 'CM', age: 28, nat: 'CMR', ratingHint: 81, real: true,  youth: false },
          { name: 'Scott McTominay',     pos: 'CM', age: 27, nat: 'SCO', ratingHint: 80, real: true,  youth: false },
          { name: 'Khvicha Kvaratskhelia',pos: 'WG', age: 23, nat: 'GEO', ratingHint: 87, real: true,  youth: false },
          { name: 'Matteo Politano',     pos: 'WG', age: 31, nat: 'ITA', ratingHint: 77, real: true,  youth: false },
          { name: 'Romelu Lukaku',       pos: 'ST', age: 31, nat: 'BEL', ratingHint: 82, real: true,  youth: false },
          { name: 'Giacomo Raspadori',   pos: 'ST', age: 24, nat: 'ITA', ratingHint: 76, real: true,  youth: false },
          { name: 'David Neres',         pos: 'WG', age: 27, nat: 'BRA', ratingHint: 78, real: true,  youth: false },
          { name: 'Mathias Olivera',     pos: 'FB', age: 26, nat: 'URU', ratingHint: 75, real: true,  youth: false },
          { name: 'Juan Jesus',          pos: 'CB', age: 33, nat: 'BRA', ratingHint: 71, real: true,  youth: false },
          { name: 'Frank Zambo Anguissa',pos: 'DM', age: 28, nat: 'CMR', ratingHint: 76, real: false, youth: false },
          { name: 'Billy Gilmour',       pos: 'CM', age: 23, nat: 'SCO', ratingHint: 73, real: true,  youth: false },
          { name: 'Pasquale Mazzocchi',  pos: 'FB', age: 29, nat: 'ITA', ratingHint: 70, real: true,  youth: false },
          { name: 'Elia Caprile',        pos: 'GK', age: 23, nat: 'ITA', ratingHint: 70, real: true,  youth: false },
          { name: 'Gennaro Esposito',    pos: 'CB', age: 21, nat: 'ITA', ratingHint: 64, real: false, youth: false },
          { name: 'Antonio Russo',       pos: 'AM', age: 18, nat: 'ITA', ratingHint: 61, real: false, youth: true },
          { name: 'Salvatore Greco',     pos: 'ST', age: 17, nat: 'ITA', ratingHint: 58, real: false, youth: true },
          { name: 'Ciro Marino',         pos: 'WG', age: 18, nat: 'ITA', ratingHint: 60, real: false, youth: true }
        ]
      },

      /* ===================== AS ROMA ===================== */
      {
        name: 'AS Roma', short: 'ROM', city: 'Rome',
        color1: '#8e1f2f', color2: '#f0bc42', rep: 79,
        squad: [
          { name: 'Mile Svilar',         pos: 'GK', age: 25, nat: 'SRB', ratingHint: 77, real: true,  youth: false },
          { name: 'Gianluca Mancini',    pos: 'CB', age: 28, nat: 'ITA', ratingHint: 78, real: true,  youth: false },
          { name: 'Evan Ndicka',         pos: 'CB', age: 25, nat: 'CIV', ratingHint: 77, real: true,  youth: false },
          { name: 'Mats Hummels',        pos: 'CB', age: 35, nat: 'GER', ratingHint: 76, real: true,  youth: false },
          { name: 'Angelino',            pos: 'FB', age: 27, nat: 'ESP', ratingHint: 76, real: true,  youth: false },
          { name: 'Zeki Celik',          pos: 'FB', age: 27, nat: 'TUR', ratingHint: 73, real: true,  youth: false },
          { name: 'Bryan Cristante',     pos: 'DM', age: 29, nat: 'ITA', ratingHint: 77, real: true,  youth: false },
          { name: 'Leandro Paredes',     pos: 'CM', age: 30, nat: 'ARG', ratingHint: 78, real: true,  youth: false },
          { name: 'Lorenzo Pellegrini',  pos: 'AM', age: 28, nat: 'ITA', ratingHint: 80, real: true,  youth: false },
          { name: 'Paulo Dybala',        pos: 'AM', age: 30, nat: 'ARG', ratingHint: 84, real: true,  youth: false },
          { name: 'Artem Dovbyk',        pos: 'ST', age: 27, nat: 'UKR', ratingHint: 79, real: true,  youth: false },
          { name: 'Stephan El Shaarawy',  pos: 'WG', age: 31, nat: 'ITA', ratingHint: 74, real: true,  youth: false },
          { name: 'Tommaso Baldanzi',    pos: 'AM', age: 21, nat: 'ITA', ratingHint: 72, real: true,  youth: false },
          { name: 'Manu Kone',           pos: 'CM', age: 23, nat: 'FRA', ratingHint: 77, real: true,  youth: false },
          { name: 'Saud Abdulhamid',     pos: 'FB', age: 25, nat: 'KSA', ratingHint: 70, real: true,  youth: false },
          { name: 'Eldor Shomurodov',    pos: 'ST', age: 29, nat: 'UZB', ratingHint: 72, real: true,  youth: false },
          { name: 'Mario Hermoso',       pos: 'CB', age: 29, nat: 'ESP', ratingHint: 76, real: true,  youth: false },
          { name: 'Pietro Boer',         pos: 'GK', age: 23, nat: 'ITA', ratingHint: 67, real: false, youth: false },
          { name: 'Niccolo Pisilli',     pos: 'CM', age: 19, nat: 'ITA', ratingHint: 67, real: true,  youth: false },
          { name: 'Riccardo Conti',      pos: 'WG', age: 21, nat: 'ITA', ratingHint: 65, real: false, youth: false },
          { name: 'Federico Romano',     pos: 'CB', age: 18, nat: 'ITA', ratingHint: 60, real: false, youth: true },
          { name: 'Alessio Ferrara',     pos: 'ST', age: 17, nat: 'ITA', ratingHint: 58, real: false, youth: true },
          { name: 'Marco De Luca',       pos: 'DM', age: 18, nat: 'ITA', ratingHint: 61, real: false, youth: true }
        ]
      },

      /* ===================== LAZIO ===================== */
      {
        name: 'Lazio', short: 'LAZ', city: 'Rome',
        color1: '#87d8f7', color2: '#ffffff', rep: 77,
        squad: [
          { name: 'Ivan Provedel',       pos: 'GK', age: 30, nat: 'ITA', ratingHint: 79, real: true,  youth: false },
          { name: 'Alessio Romagnoli',   pos: 'CB', age: 29, nat: 'ITA', ratingHint: 78, real: true,  youth: false },
          { name: 'Mario Gila',          pos: 'CB', age: 24, nat: 'ESP', ratingHint: 75, real: true,  youth: false },
          { name: 'Nuno Tavares',        pos: 'FB', age: 24, nat: 'POR', ratingHint: 75, real: true,  youth: false },
          { name: 'Adam Marusic',        pos: 'FB', age: 31, nat: 'MNE', ratingHint: 74, real: true,  youth: false },
          { name: 'Nicolo Rovella',      pos: 'DM', age: 22, nat: 'ITA', ratingHint: 76, real: true,  youth: false },
          { name: 'Matteo Guendouzi',    pos: 'CM', age: 25, nat: 'FRA', ratingHint: 79, real: true,  youth: false },
          { name: 'Mattia Zaccagni',     pos: 'WG', age: 29, nat: 'ITA', ratingHint: 80, real: true,  youth: false },
          { name: 'Gustav Isaksen',      pos: 'WG', age: 23, nat: 'DEN', ratingHint: 74, real: true,  youth: false },
          { name: 'Valentin Castellanos',pos: 'ST', age: 25, nat: 'ARG', ratingHint: 76, real: true,  youth: false },
          { name: 'Boulaye Dia',         pos: 'ST', age: 27, nat: 'SEN', ratingHint: 76, real: true,  youth: false },
          { name: 'Pedro',               pos: 'WG', age: 37, nat: 'ESP', ratingHint: 72, real: true,  youth: false },
          { name: 'Taty Castellanos',    pos: 'ST', age: 25, nat: 'ARG', ratingHint: 74, real: false, youth: false },
          { name: 'Manuel Lazzari',      pos: 'FB', age: 30, nat: 'ITA', ratingHint: 72, real: true,  youth: false },
          { name: 'Patric',              pos: 'CB', age: 31, nat: 'ESP', ratingHint: 71, real: true,  youth: false },
          { name: 'Fisayo Dele-Bashiru', pos: 'CM', age: 23, nat: 'NGA', ratingHint: 71, real: true,  youth: false },
          { name: 'Christos Mandas',     pos: 'GK', age: 23, nat: 'GRE', ratingHint: 70, real: true,  youth: false },
          { name: 'Loum Tchaouna',       pos: 'WG', age: 21, nat: 'FRA', ratingHint: 70, real: true,  youth: false },
          { name: 'Davide Conti',        pos: 'DM', age: 22, nat: 'ITA', ratingHint: 65, real: false, youth: false },
          { name: 'Marco Bianchi',       pos: 'CB', age: 18, nat: 'ITA', ratingHint: 60, real: false, youth: true },
          { name: 'Luca Ferrari',        pos: 'AM', age: 17, nat: 'ITA', ratingHint: 58, real: false, youth: true },
          { name: 'Simone Greco',        pos: 'FB', age: 18, nat: 'ITA', ratingHint: 60, real: false, youth: true }
        ]
      },

      /* ===================== ATALANTA ===================== */
      {
        name: 'Atalanta', short: 'ATA', city: 'Bergamo',
        color1: '#1d1d1b', color2: '#3a6fb0', rep: 79,
        squad: [
          { name: 'Marco Carnesecchi',   pos: 'GK', age: 24, nat: 'ITA', ratingHint: 77, real: true,  youth: false },
          { name: 'Isak Hien',           pos: 'CB', age: 25, nat: 'SWE', ratingHint: 77, real: true,  youth: false },
          { name: 'Sead Kolasinac',      pos: 'CB', age: 31, nat: 'BIH', ratingHint: 75, real: true,  youth: false },
          { name: 'Berat Djimsiti',      pos: 'CB', age: 31, nat: 'ALB', ratingHint: 74, real: true,  youth: false },
          { name: 'Davide Zappacosta',   pos: 'FB', age: 32, nat: 'ITA', ratingHint: 75, real: true,  youth: false },
          { name: 'Matteo Ruggeri',      pos: 'FB', age: 22, nat: 'ITA', ratingHint: 74, real: true,  youth: false },
          { name: 'Marten de Roon',      pos: 'DM', age: 33, nat: 'NED', ratingHint: 76, real: true,  youth: false },
          { name: 'Ederson',             pos: 'CM', age: 25, nat: 'BRA', ratingHint: 81, real: true,  youth: false },
          { name: 'Charles De Ketelaere', pos: 'AM', age: 23, nat: 'BEL', ratingHint: 80, real: true,  youth: false },
          { name: 'Ademola Lookman',     pos: 'WG', age: 27, nat: 'NGA', ratingHint: 84, real: true,  youth: false },
          { name: 'Mateo Retegui',       pos: 'ST', age: 25, nat: 'ITA', ratingHint: 80, real: true,  youth: false },
          { name: 'Gianluca Scamacca',   pos: 'ST', age: 25, nat: 'ITA', ratingHint: 79, real: true,  youth: false },
          { name: 'Raoul Bellanova',     pos: 'FB', age: 24, nat: 'ITA', ratingHint: 76, real: true,  youth: false },
          { name: 'Lazar Samardzic',     pos: 'AM', age: 22, nat: 'SRB', ratingHint: 75, real: true,  youth: false },
          { name: 'Marco Brescianini',   pos: 'CM', age: 24, nat: 'ITA', ratingHint: 74, real: true,  youth: false },
          { name: 'Odilon Kossounou',    pos: 'CB', age: 23, nat: 'CIV', ratingHint: 75, real: true,  youth: false },
          { name: 'Juan Cuadrado',       pos: 'WG', age: 36, nat: 'COL', ratingHint: 71, real: true,  youth: false },
          { name: 'Marco Sportiello',    pos: 'GK', age: 32, nat: 'ITA', ratingHint: 68, real: false, youth: false },
          { name: 'Alessandro Conti',    pos: 'DM', age: 21, nat: 'ITA', ratingHint: 65, real: false, youth: false },
          { name: 'Lorenzo Rizzo',       pos: 'CB', age: 18, nat: 'ITA', ratingHint: 61, real: false, youth: true },
          { name: 'Davide Mariani',      pos: 'ST', age: 17, nat: 'ITA', ratingHint: 58, real: false, youth: true },
          { name: 'Tommaso Vitale',      pos: 'WG', age: 18, nat: 'ITA', ratingHint: 60, real: false, youth: true }
        ]
      },

      /* ===================== FIORENTINA ===================== */
      {
        name: 'Fiorentina', short: 'FIO', city: 'Florence',
        color1: '#4f2d7f', color2: '#ffffff', rep: 74,
        squad: [
          { name: 'David De Gea',        pos: 'GK', age: 34, nat: 'ESP', ratingHint: 79, real: true,  youth: false },
          { name: 'Luca Ranieri',        pos: 'CB', age: 25, nat: 'ITA', ratingHint: 73, real: true,  youth: false },
          { name: 'Pietro Comuzzo',      pos: 'CB', age: 19, nat: 'ITA', ratingHint: 71, real: true,  youth: false },
          { name: 'Marin Pongracic',     pos: 'CB', age: 27, nat: 'CRO', ratingHint: 74, real: true,  youth: false },
          { name: 'Dodo',                pos: 'FB', age: 26, nat: 'BRA', ratingHint: 75, real: true,  youth: false },
          { name: 'Robin Gosens',        pos: 'FB', age: 30, nat: 'GER', ratingHint: 75, real: true,  youth: false },
          { name: 'Yacine Adli',         pos: 'CM', age: 24, nat: 'FRA', ratingHint: 73, real: true,  youth: false },
          { name: 'Danilo Cataldi',      pos: 'DM', age: 30, nat: 'ITA', ratingHint: 72, real: true,  youth: false },
          { name: 'Rolando Mandragora',  pos: 'CM', age: 27, nat: 'ITA', ratingHint: 73, real: true,  youth: false },
          { name: 'Riccardo Sottil',     pos: 'WG', age: 25, nat: 'ITA', ratingHint: 72, real: true,  youth: false },
          { name: 'Albert Gudmundsson',  pos: 'AM', age: 27, nat: 'ISL', ratingHint: 78, real: true,  youth: false },
          { name: 'Moise Kean',          pos: 'ST', age: 24, nat: 'ITA', ratingHint: 78, real: true,  youth: false },
          { name: 'Andrea Colpani',      pos: 'AM', age: 25, nat: 'ITA', ratingHint: 74, real: true,  youth: false },
          { name: 'Jonathan Ikone',      pos: 'WG', age: 26, nat: 'FRA', ratingHint: 73, real: true,  youth: false },
          { name: 'Lucas Beltran',       pos: 'ST', age: 23, nat: 'ARG', ratingHint: 74, real: true,  youth: false },
          { name: 'Edoardo Bove',        pos: 'CM', age: 22, nat: 'ITA', ratingHint: 73, real: true,  youth: false },
          { name: 'Cristiano Biraghi',   pos: 'FB', age: 32, nat: 'ITA', ratingHint: 70, real: true,  youth: false },
          { name: 'Oliver Christensen',  pos: 'GK', age: 25, nat: 'DEN', ratingHint: 68, real: true,  youth: false },
          { name: 'Marco Quarta',        pos: 'CB', age: 23, nat: 'ITA', ratingHint: 65, real: false, youth: false },
          { name: 'Luca Fortini',        pos: 'FB', age: 18, nat: 'ITA', ratingHint: 60, real: false, youth: true },
          { name: 'Tommaso Ferri',       pos: 'AM', age: 17, nat: 'ITA', ratingHint: 58, real: false, youth: true },
          { name: 'Davide Greco',        pos: 'ST', age: 18, nat: 'ITA', ratingHint: 60, real: false, youth: true }
        ]
      },

      /* ===================== BOLOGNA ===================== */
      {
        name: 'Bologna', short: 'BOL', city: 'Bologna',
        color1: '#a21c28', color2: '#1a2b5e', rep: 73,
        squad: [
          { name: 'Lukasz Skorupski',    pos: 'GK', age: 33, nat: 'POL', ratingHint: 75, real: true,  youth: false },
          { name: 'Sam Beukema',         pos: 'CB', age: 25, nat: 'NED', ratingHint: 75, real: true,  youth: false },
          { name: 'Jhon Lucumi',         pos: 'CB', age: 26, nat: 'COL', ratingHint: 75, real: true,  youth: false },
          { name: 'Lorenzo De Silvestri',pos: 'FB', age: 36, nat: 'ITA', ratingHint: 70, real: true,  youth: false },
          { name: 'Emil Holm',           pos: 'FB', age: 24, nat: 'SWE', ratingHint: 72, real: true,  youth: false },
          { name: 'Remo Freuler',        pos: 'CM', age: 32, nat: 'SUI', ratingHint: 75, real: true,  youth: false },
          { name: 'Lewis Ferguson',      pos: 'CM', age: 25, nat: 'SCO', ratingHint: 77, real: true,  youth: false },
          { name: 'Tommaso Pobega',      pos: 'CM', age: 25, nat: 'ITA', ratingHint: 72, real: true,  youth: false },
          { name: 'Riccardo Orsolini',   pos: 'WG', age: 27, nat: 'ITA', ratingHint: 78, real: true,  youth: false },
          { name: 'Dan Ndoye',           pos: 'WG', age: 23, nat: 'SUI', ratingHint: 74, real: true,  youth: false },
          { name: 'Santiago Castro',     pos: 'ST', age: 20, nat: 'ARG', ratingHint: 73, real: true,  youth: false },
          { name: 'Thijs Dallinga',      pos: 'ST', age: 24, nat: 'NED', ratingHint: 72, real: true,  youth: false },
          { name: 'Nikola Moro',         pos: 'DM', age: 26, nat: 'CRO', ratingHint: 71, real: true,  youth: false },
          { name: 'Stefan Posch',        pos: 'CB', age: 27, nat: 'AUT', ratingHint: 73, real: true,  youth: false },
          { name: 'Juan Miranda',        pos: 'FB', age: 24, nat: 'ESP', ratingHint: 72, real: true,  youth: false },
          { name: 'Giovanni Fabbian',    pos: 'CM', age: 21, nat: 'ITA', ratingHint: 72, real: true,  youth: false },
          { name: 'Federico Ravaglia',   pos: 'GK', age: 25, nat: 'ITA', ratingHint: 66, real: true,  youth: false },
          { name: 'Marco Urbanski',      pos: 'AM', age: 22, nat: 'ITA', ratingHint: 65, real: false, youth: false },
          { name: 'Andrea Conti',        pos: 'CB', age: 21, nat: 'ITA', ratingHint: 64, real: false, youth: false },
          { name: 'Luca Bianchi',        pos: 'FB', age: 18, nat: 'ITA', ratingHint: 60, real: false, youth: true },
          { name: 'Tommaso Greco',       pos: 'ST', age: 17, nat: 'ITA', ratingHint: 58, real: false, youth: true },
          { name: 'Davide Marchetti',    pos: 'WG', age: 18, nat: 'ITA', ratingHint: 60, real: false, youth: true }
        ]
      },

      /* ===================== TORINO ===================== */
      {
        name: 'Torino', short: 'TOR', city: 'Turin',
        color1: '#881414', color2: '#f0bc42', rep: 68,
        squad: [
          { name: 'Vanja Milinkovic-Savic',pos: 'GK', age: 27, nat: 'SRB', ratingHint: 75, real: true,  youth: false },
          { name: 'Saul Coco',           pos: 'CB', age: 25, nat: 'EQG', ratingHint: 72, real: true,  youth: false },
          { name: 'Guillermo Maripan',   pos: 'CB', age: 30, nat: 'CHI', ratingHint: 73, real: true,  youth: false },
          { name: 'Adam Masina',         pos: 'CB', age: 30, nat: 'MAR', ratingHint: 70, real: true,  youth: false },
          { name: 'Mergim Vojvoda',      pos: 'FB', age: 29, nat: 'KOS', ratingHint: 71, real: true,  youth: false },
          { name: 'Valentino Lazaro',    pos: 'FB', age: 28, nat: 'AUT', ratingHint: 71, real: true,  youth: false },
          { name: 'Samuele Ricci',       pos: 'DM', age: 23, nat: 'ITA', ratingHint: 77, real: true,  youth: false },
          { name: 'Ivan Ilic',           pos: 'CM', age: 23, nat: 'SRB', ratingHint: 73, real: true,  youth: false },
          { name: 'Gvidas Gineitis',     pos: 'CM', age: 20, nat: 'LTU', ratingHint: 68, real: true,  youth: false },
          { name: 'Nikola Vlasic',       pos: 'AM', age: 27, nat: 'CRO', ratingHint: 75, real: true,  youth: false },
          { name: 'Che Adams',           pos: 'ST', age: 28, nat: 'SCO', ratingHint: 73, real: true,  youth: false },
          { name: 'Antonio Sanabria',    pos: 'ST', age: 28, nat: 'PAR', ratingHint: 72, real: true,  youth: false },
          { name: 'Pietro Pellegri',     pos: 'ST', age: 23, nat: 'ITA', ratingHint: 67, real: true,  youth: false },
          { name: 'Ali Dembele',         pos: 'WG', age: 19, nat: 'FRA', ratingHint: 67, real: true,  youth: false },
          { name: 'Saba Sazonov',        pos: 'CB', age: 22, nat: 'GEO', ratingHint: 69, real: true,  youth: false },
          { name: 'Karol Linetty',       pos: 'CM', age: 29, nat: 'POL', ratingHint: 70, real: true,  youth: false },
          { name: 'Marco Pinotti',       pos: 'GK', age: 24, nat: 'ITA', ratingHint: 64, real: false, youth: false },
          { name: 'Davide Russo',        pos: 'FB', age: 21, nat: 'ITA', ratingHint: 63, real: false, youth: false },
          { name: 'Stefano Rizzo',       pos: 'WG', age: 23, nat: 'ITA', ratingHint: 64, real: false, youth: false },
          { name: 'Luca Ferri',          pos: 'AM', age: 18, nat: 'ITA', ratingHint: 60, real: false, youth: true },
          { name: 'Tommaso Conti',       pos: 'CB', age: 17, nat: 'ITA', ratingHint: 58, real: false, youth: true },
          { name: 'Simone Greco',        pos: 'ST', age: 18, nat: 'ITA', ratingHint: 60, real: false, youth: true }
        ]
      },

      /* ===================== UDINESE ===================== */
      {
        name: 'Udinese', short: 'UDI', city: 'Udine',
        color1: '#000000', color2: '#ffffff', rep: 66,
        squad: [
          { name: 'Maduka Okoye',        pos: 'GK', age: 25, nat: 'NGA', ratingHint: 71, real: true,  youth: false },
          { name: 'Thomas Kristensen',   pos: 'CB', age: 27, nat: 'DEN', ratingHint: 70, real: true,  youth: false },
          { name: 'Jaka Bijol',          pos: 'CB', age: 25, nat: 'SVN', ratingHint: 73, real: true,  youth: false },
          { name: 'Christian Kabasele',  pos: 'CB', age: 33, nat: 'BEL', ratingHint: 69, real: true,  youth: false },
          { name: 'Jordan Zemura',       pos: 'FB', age: 25, nat: 'ZIM', ratingHint: 69, real: true,  youth: false },
          { name: 'Hassane Kamara',      pos: 'FB', age: 30, nat: 'CIV', ratingHint: 71, real: true,  youth: false },
          { name: 'Sandi Lovric',        pos: 'CM', age: 26, nat: 'SVN', ratingHint: 72, real: true,  youth: false },
          { name: 'Jurgen Ekkelenkamp',  pos: 'CM', age: 24, nat: 'NED', ratingHint: 70, real: true,  youth: false },
          { name: 'Oier Zarraga',        pos: 'CM', age: 25, nat: 'ESP', ratingHint: 69, real: true,  youth: false },
          { name: 'Florian Thauvin',     pos: 'WG', age: 31, nat: 'FRA', ratingHint: 74, real: true,  youth: false },
          { name: 'Lorenzo Lucca',       pos: 'ST', age: 24, nat: 'ITA', ratingHint: 74, real: true,  youth: false },
          { name: 'Keinan Davis',        pos: 'ST', age: 26, nat: 'ENG', ratingHint: 70, real: true,  youth: false },
          { name: 'Iker Bravo',          pos: 'WG', age: 19, nat: 'ESP', ratingHint: 67, real: true,  youth: false },
          { name: 'Kingsley Ehizibue',   pos: 'FB', age: 29, nat: 'NGA', ratingHint: 67, real: true,  youth: false },
          { name: 'Martin Payero',       pos: 'CM', age: 26, nat: 'ARG', ratingHint: 69, real: true,  youth: false },
          { name: 'Razvan Sava',         pos: 'GK', age: 22, nat: 'ROU', ratingHint: 64, real: true,  youth: false },
          { name: 'Davide Casolari',     pos: 'CB', age: 22, nat: 'ITA', ratingHint: 63, real: false, youth: false },
          { name: 'Marco Tessaro',       pos: 'DM', age: 21, nat: 'ITA', ratingHint: 62, real: false, youth: false },
          { name: 'Daniele Sartori',     pos: 'ST', age: 23, nat: 'ITA', ratingHint: 64, real: false, youth: false },
          { name: 'Luca Bianchi',        pos: 'AM', age: 18, nat: 'ITA', ratingHint: 59, real: false, youth: true },
          { name: 'Tommaso Ferri',       pos: 'ST', age: 17, nat: 'ITA', ratingHint: 57, real: false, youth: true },
          { name: 'Andrea Greco',        pos: 'WG', age: 18, nat: 'ITA', ratingHint: 60, real: false, youth: true }
        ]
      },

      /* ===================== GENOA ===================== */
      {
        name: 'Genoa', short: 'GEN', city: 'Genoa',
        color1: '#a21c28', color2: '#1a2b5e', rep: 63,
        squad: [
          { name: 'Nicola Leali',        pos: 'GK', age: 31, nat: 'ITA', ratingHint: 70, real: true,  youth: false },
          { name: 'Mattia Bani',         pos: 'CB', age: 30, nat: 'ITA', ratingHint: 70, real: true,  youth: false },
          { name: 'Koni De Winter',      pos: 'CB', age: 22, nat: 'BEL', ratingHint: 72, real: true,  youth: false },
          { name: 'Johan Vasquez',       pos: 'CB', age: 26, nat: 'MEX', ratingHint: 72, real: true,  youth: false },
          { name: 'Aaron Martin',        pos: 'FB', age: 27, nat: 'ESP', ratingHint: 69, real: true,  youth: false },
          { name: 'Stefano Sabelli',     pos: 'FB', age: 31, nat: 'ITA', ratingHint: 68, real: true,  youth: false },
          { name: 'Morten Frendrup',     pos: 'DM', age: 23, nat: 'DEN', ratingHint: 73, real: true,  youth: false },
          { name: 'Milan Badelj',        pos: 'CM', age: 35, nat: 'CRO', ratingHint: 68, real: true,  youth: false },
          { name: 'Ruslan Malinovskyi',  pos: 'AM', age: 31, nat: 'UKR', ratingHint: 74, real: true,  youth: false },
          { name: 'Junior Messias',      pos: 'WG', age: 33, nat: 'BRA', ratingHint: 70, real: true,  youth: false },
          { name: 'Andrea Pinamonti',    pos: 'ST', age: 25, nat: 'ITA', ratingHint: 73, real: true,  youth: false },
          { name: 'Vitinha',             pos: 'ST', age: 24, nat: 'POR', ratingHint: 71, real: true,  youth: false },
          { name: 'Caleb Ekuban',        pos: 'ST', age: 30, nat: 'GHA', ratingHint: 68, real: true,  youth: false },
          { name: 'Morten Thorsby',      pos: 'CM', age: 28, nat: 'NOR', ratingHint: 69, real: true,  youth: false },
          { name: 'Brooke Norton-Cuffy', pos: 'FB', age: 20, nat: 'ENG', ratingHint: 67, real: true,  youth: false },
          { name: 'Alessandro Vogliacco',pos: 'CB', age: 26, nat: 'ITA', ratingHint: 67, real: true,  youth: false },
          { name: 'Pierluigi Gollini',   pos: 'GK', age: 29, nat: 'ITA', ratingHint: 67, real: true,  youth: false },
          { name: 'Marco Fini',          pos: 'CM', age: 21, nat: 'ITA', ratingHint: 62, real: false, youth: false },
          { name: 'Andrea Sartori',      pos: 'FB', age: 22, nat: 'ITA', ratingHint: 63, real: false, youth: false },
          { name: 'Luca Romano',         pos: 'WG', age: 18, nat: 'ITA', ratingHint: 60, real: false, youth: true },
          { name: 'Tommaso Conti',       pos: 'CB', age: 17, nat: 'ITA', ratingHint: 57, real: false, youth: true },
          { name: 'Davide Greco',        pos: 'ST', age: 18, nat: 'ITA', ratingHint: 60, real: false, youth: true }
        ]
      },

      /* ===================== COMO ===================== */
      {
        name: 'Como', short: 'COM', city: 'Como',
        color1: '#1a3a8f', color2: '#ffffff', rep: 60,
        squad: [
          { name: 'Pepe Reina',          pos: 'GK', age: 42, nat: 'ESP', ratingHint: 68, real: true,  youth: false },
          { name: 'Alberto Dossena',     pos: 'CB', age: 26, nat: 'ITA', ratingHint: 70, real: true,  youth: false },
          { name: 'Marc-Oliver Kempf',   pos: 'CB', age: 29, nat: 'GER', ratingHint: 69, real: true,  youth: false },
          { name: 'Edoardo Goldaniga',   pos: 'CB', age: 31, nat: 'ITA', ratingHint: 67, real: true,  youth: false },
          { name: 'Alberto Moreno',      pos: 'FB', age: 32, nat: 'ESP', ratingHint: 68, real: true,  youth: false },
          { name: 'Ivan Smolcic',        pos: 'FB', age: 25, nat: 'CRO', ratingHint: 66, real: true,  youth: false },
          { name: 'Maximo Perrone',      pos: 'DM', age: 21, nat: 'ARG', ratingHint: 71, real: true,  youth: false },
          { name: 'Sergi Roberto',       pos: 'CM', age: 32, nat: 'ESP', ratingHint: 72, real: true,  youth: false },
          { name: 'Nico Paz',            pos: 'AM', age: 20, nat: 'ARG', ratingHint: 76, real: true,  youth: false },
          { name: 'Patrick Cutrone',     pos: 'ST', age: 26, nat: 'ITA', ratingHint: 71, real: true,  youth: false },
          { name: 'Andrea Belotti',      pos: 'ST', age: 30, nat: 'ITA', ratingHint: 72, real: true,  youth: false },
          { name: 'Gabriel Strefezza',   pos: 'WG', age: 27, nat: 'BRA', ratingHint: 71, real: true,  youth: false },
          { name: 'Alieu Fadera',        pos: 'WG', age: 22, nat: 'GAM', ratingHint: 68, real: true,  youth: false },
          { name: 'Yannik Engelhardt',   pos: 'CM', age: 22, nat: 'GER', ratingHint: 67, real: true,  youth: false },
          { name: 'Marco Sala',          pos: 'FB', age: 25, nat: 'ITA', ratingHint: 66, real: true,  youth: false },
          { name: 'Matthias Braunoder',  pos: 'CM', age: 22, nat: 'AUT', ratingHint: 66, real: true,  youth: false },
          { name: 'Emil Audero',         pos: 'GK', age: 27, nat: 'ITA', ratingHint: 67, real: false, youth: false },
          { name: 'Luca Bianchi',        pos: 'CB', age: 21, nat: 'ITA', ratingHint: 62, real: false, youth: false },
          { name: 'Matteo Sartori',      pos: 'DM', age: 23, nat: 'ITA', ratingHint: 63, real: false, youth: false },
          { name: 'Tommaso Ferri',       pos: 'AM', age: 18, nat: 'ITA', ratingHint: 59, real: false, youth: true },
          { name: 'Davide Greco',        pos: 'WG', age: 17, nat: 'ITA', ratingHint: 57, real: false, youth: true },
          { name: 'Andrea Conti',        pos: 'ST', age: 18, nat: 'ITA', ratingHint: 60, real: false, youth: true }
        ]
      },

      /* ===================== PARMA ===================== */
      {
        name: 'Parma', short: 'PAR', city: 'Parma',
        color1: '#f7d417', color2: '#1a2b5e', rep: 58,
        squad: [
          { name: 'Zion Suzuki',         pos: 'GK', age: 22, nat: 'JPN', ratingHint: 71, real: true,  youth: false },
          { name: 'Giovanni Leoni',      pos: 'CB', age: 18, nat: 'ITA', ratingHint: 68, real: true,  youth: false },
          { name: 'Lautaro Valenti',     pos: 'CB', age: 25, nat: 'ARG', ratingHint: 67, real: true,  youth: false },
          { name: 'Yordan Osorio',       pos: 'CB', age: 30, nat: 'VEN', ratingHint: 66, real: true,  youth: false },
          { name: 'Woyo Coulibaly',      pos: 'FB', age: 25, nat: 'FRA', ratingHint: 66, real: true,  youth: false },
          { name: 'Enrico Delprato',     pos: 'FB', age: 30, nat: 'ITA', ratingHint: 67, real: true,  youth: false },
          { name: 'Adrian Bernabe',      pos: 'CM', age: 23, nat: 'ESP', ratingHint: 73, real: true,  youth: false },
          { name: 'Simon Sohm',          pos: 'CM', age: 23, nat: 'SUI', ratingHint: 70, real: true,  youth: false },
          { name: 'Hernani',             pos: 'DM', age: 30, nat: 'BRA', ratingHint: 67, real: true,  youth: false },
          { name: 'Dennis Man',          pos: 'WG', age: 26, nat: 'ROU', ratingHint: 72, real: true,  youth: false },
          { name: 'Ange-Yoan Bonny',     pos: 'ST', age: 21, nat: 'FRA', ratingHint: 70, real: true,  youth: false },
          { name: 'Pontus Almqvist',     pos: 'WG', age: 25, nat: 'SWE', ratingHint: 67, real: true,  youth: false },
          { name: 'Mateo Pellegrino',    pos: 'ST', age: 23, nat: 'ARG', ratingHint: 67, real: true,  youth: false },
          { name: 'Valentin Mihaila',    pos: 'WG', age: 24, nat: 'ROU', ratingHint: 70, real: true,  youth: false },
          { name: 'Botond Balogh',       pos: 'CB', age: 22, nat: 'HUN', ratingHint: 66, real: true,  youth: false },
          { name: 'Mandela Keita',       pos: 'DM', age: 22, nat: 'BEL', ratingHint: 66, real: true,  youth: false },
          { name: 'Edoardo Corvi',       pos: 'GK', age: 22, nat: 'ITA', ratingHint: 62, real: false, youth: false },
          { name: 'Luca Marchetti',      pos: 'CB', age: 21, nat: 'ITA', ratingHint: 62, real: false, youth: false },
          { name: 'Stefano Sartori',     pos: 'ST', age: 22, nat: 'ITA', ratingHint: 63, real: false, youth: false },
          { name: 'Tommaso Ferri',       pos: 'AM', age: 18, nat: 'ITA', ratingHint: 59, real: false, youth: true },
          { name: 'Davide Greco',        pos: 'ST', age: 17, nat: 'ITA', ratingHint: 57, real: false, youth: true },
          { name: 'Andrea Conti',        pos: 'WG', age: 18, nat: 'ITA', ratingHint: 60, real: false, youth: true }
        ]
      },

      /* ===================== CAGLIARI ===================== */
      {
        name: 'Cagliari', short: 'CAG', city: 'Cagliari',
        color1: '#a01230', color2: '#1a2b5e', rep: 57,
        squad: [
          { name: 'Simone Scuffet',      pos: 'GK', age: 28, nat: 'ITA', ratingHint: 69, real: true,  youth: false },
          { name: 'Yerry Mina',          pos: 'CB', age: 30, nat: 'COL', ratingHint: 71, real: true,  youth: false },
          { name: 'Sebastiano Luperto',  pos: 'CB', age: 28, nat: 'ITA', ratingHint: 68, real: true,  youth: false },
          { name: 'Adam Obert',          pos: 'CB', age: 22, nat: 'SVK', ratingHint: 65, real: true,  youth: false },
          { name: 'Gabriele Zappa',      pos: 'FB', age: 25, nat: 'ITA', ratingHint: 67, real: true,  youth: false },
          { name: 'Tommaso Augello',     pos: 'FB', age: 30, nat: 'ITA', ratingHint: 67, real: true,  youth: false },
          { name: 'Nadir Zortea',        pos: 'FB', age: 25, nat: 'ITA', ratingHint: 67, real: true,  youth: false },
          { name: 'Razvan Marin',        pos: 'CM', age: 28, nat: 'ROU', ratingHint: 71, real: true,  youth: false },
          { name: 'Nicolas Viola',       pos: 'AM', age: 35, nat: 'ITA', ratingHint: 67, real: true,  youth: false },
          { name: 'Antoine Makoumbou',   pos: 'DM', age: 26, nat: 'COD', ratingHint: 67, real: true,  youth: false },
          { name: 'Roberto Piccoli',     pos: 'ST', age: 23, nat: 'ITA', ratingHint: 71, real: true,  youth: false },
          { name: 'Gianluca Lapadula',   pos: 'ST', age: 34, nat: 'PER', ratingHint: 69, real: true,  youth: false },
          { name: 'Zito Luvumbo',        pos: 'WG', age: 22, nat: 'ANG', ratingHint: 70, real: true,  youth: false },
          { name: 'Mateusz Wieteska',    pos: 'CB', age: 27, nat: 'POL', ratingHint: 66, real: true,  youth: false },
          { name: 'Michel Adopo',        pos: 'CM', age: 24, nat: 'FRA', ratingHint: 65, real: true,  youth: false },
          { name: 'Yerry Mina',          pos: 'CB', age: 30, nat: 'COL', ratingHint: 70, real: false, youth: false },
          { name: 'Boris Radunovic',     pos: 'GK', age: 28, nat: 'SRB', ratingHint: 65, real: true,  youth: false },
          { name: 'Marco Bianchi',       pos: 'CM', age: 21, nat: 'ITA', ratingHint: 61, real: false, youth: false },
          { name: 'Andrea Sartori',      pos: 'FB', age: 23, nat: 'ITA', ratingHint: 63, real: false, youth: false },
          { name: 'Luca Ferri',          pos: 'WG', age: 18, nat: 'ITA', ratingHint: 59, real: false, youth: true },
          { name: 'Tommaso Greco',       pos: 'CB', age: 17, nat: 'ITA', ratingHint: 57, real: false, youth: true },
          { name: 'Davide Conti',        pos: 'ST', age: 18, nat: 'ITA', ratingHint: 60, real: false, youth: true }
        ]
      },

      /* ===================== HELLAS VERONA ===================== */
      {
        name: 'Hellas Verona', short: 'VER', city: 'Verona',
        color1: '#f7d417', color2: '#1a2b5e', rep: 54,
        squad: [
          { name: 'Lorenzo Montipo',     pos: 'GK', age: 28, nat: 'ITA', ratingHint: 68, real: true,  youth: false },
          { name: 'Pawel Dawidowicz',    pos: 'CB', age: 29, nat: 'POL', ratingHint: 67, real: true,  youth: false },
          { name: 'Diego Coppola',       pos: 'CB', age: 21, nat: 'ITA', ratingHint: 66, real: true,  youth: false },
          { name: 'Daniele Ghilardi',    pos: 'CB', age: 21, nat: 'ITA', ratingHint: 64, real: true,  youth: false },
          { name: 'Jackson Tchatchoua',  pos: 'FB', age: 23, nat: 'CMR', ratingHint: 65, real: true,  youth: false },
          { name: 'Reda Belahyane',      pos: 'CM', age: 20, nat: 'MAR', ratingHint: 66, real: true,  youth: false },
          { name: 'Suat Serdar',         pos: 'CM', age: 27, nat: 'GER', ratingHint: 68, real: true,  youth: false },
          { name: 'Tomas Suslov',        pos: 'AM', age: 22, nat: 'SVK', ratingHint: 68, real: true,  youth: false },
          { name: 'Darko Lazovic',       pos: 'FB', age: 34, nat: 'SRB', ratingHint: 66, real: true,  youth: false },
          { name: 'Casper Tengstedt',    pos: 'ST', age: 24, nat: 'DEN', ratingHint: 67, real: true,  youth: false },
          { name: 'Daniel Mosquera',     pos: 'ST', age: 22, nat: 'COL', ratingHint: 64, real: true,  youth: false },
          { name: 'Amin Sarr',           pos: 'ST', age: 23, nat: 'SWE', ratingHint: 65, real: true,  youth: false },
          { name: 'Ondrej Duda',         pos: 'AM', age: 30, nat: 'SVK', ratingHint: 67, real: true,  youth: false },
          { name: 'Grigoris Kastanos',   pos: 'CM', age: 26, nat: 'CYP', ratingHint: 65, real: true,  youth: false },
          { name: 'Unai Nunez',          pos: 'CB', age: 27, nat: 'ESP', ratingHint: 67, real: true,  youth: false },
          { name: 'Abdou Harroui',       pos: 'CM', age: 26, nat: 'MAR', ratingHint: 65, real: true,  youth: false },
          { name: 'Simone Perilli',      pos: 'GK', age: 30, nat: 'ITA', ratingHint: 62, real: true,  youth: false },
          { name: 'Marco Russo',         pos: 'FB', age: 21, nat: 'ITA', ratingHint: 61, real: false, youth: false },
          { name: 'Daniele Sartori',     pos: 'ST', age: 23, nat: 'ITA', ratingHint: 62, real: false, youth: false },
          { name: 'Luca Bianchi',        pos: 'AM', age: 18, nat: 'ITA', ratingHint: 59, real: false, youth: true },
          { name: 'Tommaso Greco',       pos: 'CB', age: 17, nat: 'ITA', ratingHint: 57, real: false, youth: true },
          { name: 'Davide Conti',        pos: 'WG', age: 18, nat: 'ITA', ratingHint: 60, real: false, youth: true }
        ]
      },

      /* ===================== EMPOLI ===================== */
      {
        name: 'Empoli', short: 'EMP', city: 'Empoli',
        color1: '#0a5ca8', color2: '#ffffff', rep: 52,
        squad: [
          { name: 'Devis Vasquez',       pos: 'GK', age: 26, nat: 'COL', ratingHint: 66, real: true,  youth: false },
          { name: 'Sebastiano Walukiewicz',pos: 'CB', age: 24, nat: 'POL', ratingHint: 67, real: true,  youth: false },
          { name: 'Saba Goglichidze',    pos: 'CB', age: 21, nat: 'GEO', ratingHint: 64, real: true,  youth: false },
          { name: 'Mattia Viti',         pos: 'CB', age: 22, nat: 'ITA', ratingHint: 65, real: true,  youth: false },
          { name: 'Liberato Cacace',     pos: 'FB', age: 24, nat: 'NZL', ratingHint: 65, real: true,  youth: false },
          { name: 'Tyronne Ebuehi',      pos: 'FB', age: 29, nat: 'NGA', ratingHint: 64, real: true,  youth: false },
          { name: 'Jacopo Fazzini',      pos: 'AM', age: 21, nat: 'ITA', ratingHint: 70, real: true,  youth: false },
          { name: 'Razvan Marin',        pos: 'CM', age: 28, nat: 'ROU', ratingHint: 69, real: false, youth: false },
          { name: 'Tino Anjorin',        pos: 'CM', age: 23, nat: 'ENG', ratingHint: 66, real: true,  youth: false },
          { name: 'Liam Henderson',      pos: 'CM', age: 28, nat: 'SCO', ratingHint: 64, real: true,  youth: false },
          { name: 'Pietro Pellegri',     pos: 'ST', age: 23, nat: 'ITA', ratingHint: 67, real: false, youth: false },
          { name: 'Emmanuel Gyasi',      pos: 'WG', age: 30, nat: 'GHA', ratingHint: 66, real: true,  youth: false },
          { name: 'Lorenzo Colombo',     pos: 'ST', age: 22, nat: 'ITA', ratingHint: 68, real: true,  youth: false },
          { name: 'Ola Solbakken',       pos: 'WG', age: 26, nat: 'NOR', ratingHint: 66, real: true,  youth: false },
          { name: 'Anel Ahmedhodzic',    pos: 'CB', age: 25, nat: 'BIH', ratingHint: 67, real: true,  youth: false },
          { name: 'Youssef Maleh',       pos: 'CM', age: 26, nat: 'MAR', ratingHint: 64, real: true,  youth: false },
          { name: 'Samuele Perisan',     pos: 'GK', age: 27, nat: 'ITA', ratingHint: 62, real: true,  youth: false },
          { name: 'Marco Conti',         pos: 'FB', age: 21, nat: 'ITA', ratingHint: 61, real: false, youth: false },
          { name: 'Andrea Sartori',      pos: 'CB', age: 23, nat: 'ITA', ratingHint: 62, real: false, youth: false },
          { name: 'Luca Ferri',          pos: 'AM', age: 18, nat: 'ITA', ratingHint: 59, real: false, youth: true },
          { name: 'Tommaso Greco',       pos: 'CB', age: 17, nat: 'ITA', ratingHint: 57, real: false, youth: true },
          { name: 'Davide Bianchi',      pos: 'ST', age: 18, nat: 'ITA', ratingHint: 60, real: false, youth: true }
        ]
      },

      /* ===================== LECCE ===================== */
      {
        name: 'Lecce', short: 'LEC', city: 'Lecce',
        color1: '#f7d417', color2: '#a01230', rep: 51,
        squad: [
          { name: 'Wladimiro Falcone',   pos: 'GK', age: 29, nat: 'ITA', ratingHint: 70, real: true,  youth: false },
          { name: 'Federico Baschirotto', pos: 'CB', age: 28, nat: 'ITA', ratingHint: 68, real: true,  youth: false },
          { name: 'Kialonda Gaspar',     pos: 'CB', age: 23, nat: 'ANG', ratingHint: 64, real: true,  youth: false },
          { name: 'Marin Pongracic',     pos: 'CB', age: 27, nat: 'CRO', ratingHint: 67, real: false, youth: false },
          { name: 'Antonino Gallo',      pos: 'FB', age: 24, nat: 'ITA', ratingHint: 66, real: true,  youth: false },
          { name: 'Valentin Gendrey',    pos: 'FB', age: 24, nat: 'FRA', ratingHint: 65, real: true,  youth: false },
          { name: 'Lameck Banda',        pos: 'WG', age: 23, nat: 'ZAM', ratingHint: 68, real: true,  youth: false },
          { name: 'Ylber Ramadani',      pos: 'DM', age: 28, nat: 'ALB', ratingHint: 68, real: true,  youth: false },
          { name: 'Balthazar Pierret',   pos: 'CM', age: 24, nat: 'FRA', ratingHint: 64, real: true,  youth: false },
          { name: 'Hamza Rafia',         pos: 'AM', age: 25, nat: 'TUN', ratingHint: 65, real: true,  youth: false },
          { name: 'Nikola Krstovic',     pos: 'ST', age: 24, nat: 'MNE', ratingHint: 70, real: true,  youth: false },
          { name: 'Santiago Pierotti',   pos: 'WG', age: 23, nat: 'ARG', ratingHint: 65, real: true,  youth: false },
          { name: 'Patrick Dorgu',       pos: 'FB', age: 20, nat: 'DEN', ratingHint: 70, real: true,  youth: false },
          { name: 'Mohamed Kaba',        pos: 'CM', age: 21, nat: 'GUI', ratingHint: 64, real: true,  youth: false },
          { name: 'Frederic Gilbert',    pos: 'FB', age: 22, nat: 'FRA', ratingHint: 63, real: true,  youth: false },
          { name: 'Konan N\'Dri',        pos: 'WG', age: 21, nat: 'CIV', ratingHint: 63, real: true,  youth: false },
          { name: 'Christian Fruchtl',   pos: 'GK', age: 24, nat: 'GER', ratingHint: 62, real: true,  youth: false },
          { name: 'Marco Russo',         pos: 'CM', age: 21, nat: 'ITA', ratingHint: 61, real: false, youth: false },
          { name: 'Daniele Sartori',     pos: 'FB', age: 23, nat: 'ITA', ratingHint: 62, real: false, youth: false },
          { name: 'Luca Bianchi',        pos: 'CB', age: 18, nat: 'ITA', ratingHint: 59, real: false, youth: true },
          { name: 'Tommaso Ferri',       pos: 'ST', age: 17, nat: 'ITA', ratingHint: 57, real: false, youth: true },
          { name: 'Davide Greco',        pos: 'AM', age: 18, nat: 'ITA', ratingHint: 60, real: false, youth: true }
        ]
      },

      /* ===================== VENEZIA ===================== */
      {
        name: 'Venezia', short: 'VEN', city: 'Venice',
        color1: '#0d3b1e', color2: '#f7a800', rep: 49,
        squad: [
          { name: 'Jesse Joronen',       pos: 'GK', age: 31, nat: 'FIN', ratingHint: 67, real: true,  youth: false },
          { name: 'Michael Svoboda',     pos: 'CB', age: 27, nat: 'AUT', ratingHint: 64, real: true,  youth: false },
          { name: 'Jay Idzes',           pos: 'CB', age: 24, nat: 'IDN', ratingHint: 66, real: true,  youth: false },
          { name: 'Joel Schingtienne',   pos: 'CB', age: 22, nat: 'BEL', ratingHint: 62, real: true,  youth: false },
          { name: 'Marin Sverko',        pos: 'FB', age: 25, nat: 'CRO', ratingHint: 62, real: true,  youth: false },
          { name: 'Ridgeciano Haps',     pos: 'FB', age: 31, nat: 'SUR', ratingHint: 63, real: true,  youth: false },
          { name: 'Hans Nicolussi Caviglia',pos: 'CM', age: 24, nat: 'ITA', ratingHint: 66, real: true,  youth: false },
          { name: 'Issa Doumbia',        pos: 'DM', age: 24, nat: 'FRA', ratingHint: 62, real: true,  youth: false },
          { name: 'Gaetano Oristanio',   pos: 'AM', age: 22, nat: 'ITA', ratingHint: 66, real: true,  youth: false },
          { name: 'Christian Gytkjaer',  pos: 'ST', age: 34, nat: 'DEN', ratingHint: 64, real: true,  youth: false },
          { name: 'Joel Pohjanpalo',     pos: 'ST', age: 30, nat: 'FIN', ratingHint: 69, real: true,  youth: false },
          { name: 'Gianluca Busio',      pos: 'CM', age: 22, nat: 'USA', ratingHint: 65, real: true,  youth: false },
          { name: 'Daniel Fila',         pos: 'WG', age: 22, nat: 'CZE', ratingHint: 62, real: true,  youth: false },
          { name: 'Magnus Kofod Andersen',pos: 'CM', age: 21, nat: 'DEN', ratingHint: 62, real: true,  youth: false },
          { name: 'Antonio Candela',     pos: 'FB', age: 24, nat: 'ITA', ratingHint: 63, real: true,  youth: false },
          { name: 'Filip Stankovic',     pos: 'GK', age: 22, nat: 'SRB', ratingHint: 63, real: true,  youth: false },
          { name: 'Marco Conti',         pos: 'CM', age: 21, nat: 'ITA', ratingHint: 60, real: false, youth: false },
          { name: 'Luca Bianchi',        pos: 'CB', age: 22, nat: 'ITA', ratingHint: 60, real: false, youth: false },
          { name: 'Stefano Sartori',     pos: 'ST', age: 23, nat: 'ITA', ratingHint: 62, real: false, youth: false },
          { name: 'Tommaso Ferri',       pos: 'AM', age: 18, nat: 'ITA', ratingHint: 58, real: false, youth: true },
          { name: 'Davide Greco',        pos: 'ST', age: 17, nat: 'ITA', ratingHint: 56, real: false, youth: true },
          { name: 'Andrea Russo',        pos: 'WG', age: 18, nat: 'ITA', ratingHint: 59, real: false, youth: true }
        ]
      },

      /* ===================== MONZA ===================== */
      {
        name: 'Monza', short: 'MON', city: 'Monza',
        color1: '#a01230', color2: '#ffffff', rep: 53,
        squad: [
          { name: 'Stefano Turati',      pos: 'GK', age: 23, nat: 'ITA', ratingHint: 67, real: true,  youth: false },
          { name: 'Pablo Mari',          pos: 'CB', age: 31, nat: 'ESP', ratingHint: 69, real: true,  youth: false },
          { name: 'Armando Izzo',        pos: 'CB', age: 32, nat: 'ITA', ratingHint: 67, real: true,  youth: false },
          { name: 'Andrea Carboni',      pos: 'CB', age: 23, nat: 'ITA', ratingHint: 65, real: true,  youth: false },
          { name: 'Danilo D\'Ambrosio',  pos: 'FB', age: 36, nat: 'ITA', ratingHint: 66, real: true,  youth: false },
          { name: 'Pedro Pereira',       pos: 'FB', age: 27, nat: 'POR', ratingHint: 65, real: true,  youth: false },
          { name: 'Matteo Pessina',      pos: 'CM', age: 27, nat: 'ITA', ratingHint: 72, real: true,  youth: false },
          { name: 'Roberto Gagliardini', pos: 'CM', age: 30, nat: 'ITA', ratingHint: 68, real: true,  youth: false },
          { name: 'Daniel Maldini',      pos: 'AM', age: 23, nat: 'ITA', ratingHint: 71, real: true,  youth: false },
          { name: 'Milan Djuric',        pos: 'ST', age: 34, nat: 'BIH', ratingHint: 67, real: true,  youth: false },
          { name: 'Dany Mota',           pos: 'ST', age: 26, nat: 'POR', ratingHint: 70, real: true,  youth: false },
          { name: 'Samuele Vignato',     pos: 'AM', age: 20, nat: 'ITA', ratingHint: 65, real: true,  youth: false },
          { name: 'Omari Forson',        pos: 'WG', age: 20, nat: 'ENG', ratingHint: 64, real: true,  youth: false },
          { name: 'Georgios Kyriakopoulos',pos: 'FB', age: 28, nat: 'GRE', ratingHint: 66, real: true,  youth: false },
          { name: 'Warren Bondo',        pos: 'CM', age: 21, nat: 'FRA', ratingHint: 66, real: true,  youth: false },
          { name: 'Alessandro Bianco',   pos: 'CM', age: 22, nat: 'ITA', ratingHint: 64, real: true,  youth: false },
          { name: 'Alessio Cragno',      pos: 'GK', age: 30, nat: 'ITA', ratingHint: 65, real: true,  youth: false },
          { name: 'Marco Russo',         pos: 'WG', age: 21, nat: 'ITA', ratingHint: 61, real: false, youth: false },
          { name: 'Andrea Sartori',      pos: 'DM', age: 23, nat: 'ITA', ratingHint: 63, real: false, youth: false },
          { name: 'Luca Ferri',          pos: 'CB', age: 18, nat: 'ITA', ratingHint: 59, real: false, youth: true },
          { name: 'Tommaso Greco',       pos: 'ST', age: 17, nat: 'ITA', ratingHint: 57, real: false, youth: true },
          { name: 'Davide Conti',        pos: 'AM', age: 18, nat: 'ITA', ratingHint: 60, real: false, youth: true }
        ]
      }

    ]
  });
})();
