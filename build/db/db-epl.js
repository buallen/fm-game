/* ===========================================================================
 * db-epl.js — English top flight world data (load #3: after contract+i18n,
 *             BEFORE data.js). Calls ONLY FM.DB.register at load time.
 *
 * IP & ACCURACY (per contract §16):
 *   - Real club/player NAMES are public-fact labels only (real:true).
 *   - ALL numeric values (rep, ratingHint, age) are ORIGINAL, approximate,
 *     non-official estimates by the author — NOT copied from FM/FIFA/any
 *     official or third-party rating database. Players we are unsure about,
 *     or pure roster fillers, are marked real:false.
 *   - No derogatory/private content; only name/pos/age/nat/club labels.
 *   - Approximate squads reflecting the ~2024-25 English top flight.
 *
 * Bands used (author's own scale):
 *   rep:        elite 80-92, strong 65-79, mid 50-64, small 35-49
 *   ratingHint: elite 85-92, starter 75-84, role 65-74, youth/prospect 55-70
 * ========================================================================= */
;(function () {
  'use strict';
  if (!window.FM || !FM.DB) throw new Error('[db-epl] FM.DB missing (load order)');

  FM.DB.register({
    id: 'epl',
    name: '英格兰超级联赛 (English Premier League)',
    country: 'ENG',
    tier: 1,
    clubs: [

      /* ===================== Manchester City ===================== */
      {
        name: 'Manchester City', short: 'MCI', city: 'Manchester',
        color1: '#6cabdd', color2: '#ffffff', rep: 92,
        squad: [
          { name: 'Ederson', pos: 'GK', age: 31, nat: 'BRA', ratingHint: 86, real: true, youth: false },
          { name: 'Stefan Ortega', pos: 'GK', age: 32, nat: 'GER', ratingHint: 76, real: true, youth: false },
          { name: 'Ruben Dias', pos: 'CB', age: 27, nat: 'POR', ratingHint: 87, real: true, youth: false },
          { name: 'John Stones', pos: 'CB', age: 30, nat: 'ENG', ratingHint: 84, real: true, youth: false },
          { name: 'Nathan Ake', pos: 'CB', age: 30, nat: 'NED', ratingHint: 82, real: true, youth: false },
          { name: 'Manuel Akanji', pos: 'CB', age: 29, nat: 'SUI', ratingHint: 83, real: true, youth: false },
          { name: 'Kyle Walker', pos: 'FB', age: 34, nat: 'ENG', ratingHint: 82, real: true, youth: false },
          { name: 'Josko Gvardiol', pos: 'FB', age: 23, nat: 'CRO', ratingHint: 85, real: true, youth: false },
          { name: 'Rico Lewis', pos: 'FB', age: 20, nat: 'ENG', ratingHint: 76, real: true, youth: false },
          { name: 'Rodri', pos: 'DM', age: 28, nat: 'ESP', ratingHint: 90, real: true, youth: false },
          { name: 'Mateo Kovacic', pos: 'CM', age: 30, nat: 'CRO', ratingHint: 82, real: true, youth: false },
          { name: 'Bernardo Silva', pos: 'CM', age: 30, nat: 'POR', ratingHint: 87, real: true, youth: false },
          { name: 'Kevin De Bruyne', pos: 'AM', age: 33, nat: 'BEL', ratingHint: 89, real: true, youth: false },
          { name: 'Phil Foden', pos: 'AM', age: 24, nat: 'ENG', ratingHint: 87, real: true, youth: false },
          { name: 'Jeremy Doku', pos: 'WG', age: 22, nat: 'BEL', ratingHint: 82, real: true, youth: false },
          { name: 'Jack Grealish', pos: 'WG', age: 29, nat: 'ENG', ratingHint: 82, real: true, youth: false },
          { name: 'Savinho', pos: 'WG', age: 20, nat: 'BRA', ratingHint: 78, real: true, youth: false },
          { name: 'Erling Haaland', pos: 'ST', age: 24, nat: 'NOR', ratingHint: 91, real: true, youth: false },
          { name: 'Oscar Bobb', pos: 'WG', age: 21, nat: 'NOR', ratingHint: 72, real: true, youth: false },
          { name: 'Nico Gonzalez', pos: 'DM', age: 22, nat: 'ESP', ratingHint: 75, real: true, youth: false },
          { name: 'James McAtee', pos: 'AM', age: 22, nat: 'ENG', ratingHint: 71, real: true, youth: false },
          { name: 'Jahmai Simpson-Pusey', pos: 'CB', age: 18, nat: 'ENG', ratingHint: 60, real: false, youth: true },
          { name: 'Ryan Holdsworth', pos: 'ST', age: 17, nat: 'ENG', ratingHint: 58, real: false, youth: true }
        ]
      },

      /* ===================== Arsenal ===================== */
      {
        name: 'Arsenal', short: 'ARS', city: 'London',
        color1: '#ef0107', color2: '#ffffff', rep: 88,
        squad: [
          { name: 'David Raya', pos: 'GK', age: 29, nat: 'ESP', ratingHint: 85, real: true, youth: false },
          { name: 'Neto', pos: 'GK', age: 35, nat: 'BRA', ratingHint: 73, real: true, youth: false },
          { name: 'William Saliba', pos: 'CB', age: 23, nat: 'FRA', ratingHint: 87, real: true, youth: false },
          { name: 'Gabriel Magalhaes', pos: 'CB', age: 27, nat: 'BRA', ratingHint: 86, real: true, youth: false },
          { name: 'Jakub Kiwior', pos: 'CB', age: 24, nat: 'POL', ratingHint: 77, real: true, youth: false },
          { name: 'Ben White', pos: 'FB', age: 27, nat: 'ENG', ratingHint: 83, real: true, youth: false },
          { name: 'Jurrien Timber', pos: 'FB', age: 23, nat: 'NED', ratingHint: 82, real: true, youth: false },
          { name: 'Riccardo Calafiori', pos: 'FB', age: 22, nat: 'ITA', ratingHint: 80, real: true, youth: false },
          { name: 'Oleksandr Zinchenko', pos: 'FB', age: 28, nat: 'UKR', ratingHint: 79, real: true, youth: false },
          { name: 'Declan Rice', pos: 'DM', age: 25, nat: 'ENG', ratingHint: 88, real: true, youth: false },
          { name: 'Jorginho', pos: 'DM', age: 33, nat: 'ITA', ratingHint: 78, real: true, youth: false },
          { name: 'Martin Odegaard', pos: 'AM', age: 25, nat: 'NOR', ratingHint: 88, real: true, youth: false },
          { name: 'Mikel Merino', pos: 'CM', age: 28, nat: 'ESP', ratingHint: 81, real: true, youth: false },
          { name: 'Kai Havertz', pos: 'ST', age: 25, nat: 'GER', ratingHint: 83, real: true, youth: false },
          { name: 'Bukayo Saka', pos: 'WG', age: 23, nat: 'ENG', ratingHint: 88, real: true, youth: false },
          { name: 'Gabriel Martinelli', pos: 'WG', age: 23, nat: 'BRA', ratingHint: 83, real: true, youth: false },
          { name: 'Leandro Trossard', pos: 'WG', age: 29, nat: 'BEL', ratingHint: 81, real: true, youth: false },
          { name: 'Gabriel Jesus', pos: 'ST', age: 27, nat: 'BRA', ratingHint: 81, real: true, youth: false },
          { name: 'Raheem Sterling', pos: 'WG', age: 30, nat: 'ENG', ratingHint: 78, real: true, youth: false },
          { name: 'Ethan Nwaneri', pos: 'AM', age: 17, nat: 'ENG', ratingHint: 66, real: true, youth: true },
          { name: 'Myles Lewis-Skelly', pos: 'FB', age: 18, nat: 'ENG', ratingHint: 67, real: true, youth: true },
          { name: 'Tommy Setford', pos: 'GK', age: 18, nat: 'ENG', ratingHint: 58, real: false, youth: true }
        ]
      },

      /* ===================== Liverpool ===================== */
      {
        name: 'Liverpool', short: 'LIV', city: 'Liverpool',
        color1: '#c8102e', color2: '#ffffff', rep: 89,
        squad: [
          { name: 'Alisson', pos: 'GK', age: 32, nat: 'BRA', ratingHint: 88, real: true, youth: false },
          { name: 'Caoimhin Kelleher', pos: 'GK', age: 26, nat: 'IRL', ratingHint: 76, real: true, youth: false },
          { name: 'Virgil van Dijk', pos: 'CB', age: 33, nat: 'NED', ratingHint: 88, real: true, youth: false },
          { name: 'Ibrahima Konate', pos: 'CB', age: 25, nat: 'FRA', ratingHint: 84, real: true, youth: false },
          { name: 'Joe Gomez', pos: 'CB', age: 27, nat: 'ENG', ratingHint: 79, real: true, youth: false },
          { name: 'Jarell Quansah', pos: 'CB', age: 21, nat: 'ENG', ratingHint: 75, real: true, youth: false },
          { name: 'Trent Alexander-Arnold', pos: 'FB', age: 26, nat: 'ENG', ratingHint: 86, real: true, youth: false },
          { name: 'Andrew Robertson', pos: 'FB', age: 30, nat: 'SCO', ratingHint: 84, real: true, youth: false },
          { name: 'Kostas Tsimikas', pos: 'FB', age: 28, nat: 'GRE', ratingHint: 76, real: true, youth: false },
          { name: 'Ryan Gravenberch', pos: 'DM', age: 22, nat: 'NED', ratingHint: 82, real: true, youth: false },
          { name: 'Wataru Endo', pos: 'DM', age: 31, nat: 'JPN', ratingHint: 77, real: true, youth: false },
          { name: 'Alexis Mac Allister', pos: 'CM', age: 25, nat: 'ARG', ratingHint: 85, real: true, youth: false },
          { name: 'Dominik Szoboszlai', pos: 'CM', age: 24, nat: 'HUN', ratingHint: 83, real: true, youth: false },
          { name: 'Curtis Jones', pos: 'CM', age: 23, nat: 'ENG', ratingHint: 79, real: true, youth: false },
          { name: 'Mohamed Salah', pos: 'WG', age: 32, nat: 'EGY', ratingHint: 89, real: true, youth: false },
          { name: 'Luis Diaz', pos: 'WG', age: 27, nat: 'COL', ratingHint: 84, real: true, youth: false },
          { name: 'Cody Gakpo', pos: 'WG', age: 25, nat: 'NED', ratingHint: 82, real: true, youth: false },
          { name: 'Diogo Jota', pos: 'ST', age: 27, nat: 'POR', ratingHint: 83, real: true, youth: false },
          { name: 'Darwin Nunez', pos: 'ST', age: 25, nat: 'URU', ratingHint: 81, real: true, youth: false },
          { name: 'Harvey Elliott', pos: 'AM', age: 21, nat: 'ENG', ratingHint: 76, real: true, youth: false },
          { name: 'Conor Bradley', pos: 'FB', age: 21, nat: 'NIR', ratingHint: 74, real: true, youth: false },
          { name: 'Trey Nyoni', pos: 'CM', age: 17, nat: 'ENG', ratingHint: 60, real: false, youth: true },
          { name: 'Mateo Fenwick', pos: 'CB', age: 18, nat: 'ENG', ratingHint: 58, real: false, youth: true }
        ]
      },

      /* ===================== Manchester United ===================== */
      {
        name: 'Manchester United', short: 'MUN', city: 'Manchester',
        color1: '#da291c', color2: '#fbe122', rep: 85,
        squad: [
          { name: 'Andre Onana', pos: 'GK', age: 28, nat: 'CMR', ratingHint: 82, real: true, youth: false },
          { name: 'Altay Bayindir', pos: 'GK', age: 26, nat: 'TUR', ratingHint: 72, real: true, youth: false },
          { name: 'Lisandro Martinez', pos: 'CB', age: 26, nat: 'ARG', ratingHint: 83, real: true, youth: false },
          { name: 'Matthijs de Ligt', pos: 'CB', age: 25, nat: 'NED', ratingHint: 83, real: true, youth: false },
          { name: 'Harry Maguire', pos: 'CB', age: 31, nat: 'ENG', ratingHint: 78, real: true, youth: false },
          { name: 'Leny Yoro', pos: 'CB', age: 19, nat: 'FRA', ratingHint: 76, real: true, youth: false },
          { name: 'Diogo Dalot', pos: 'FB', age: 25, nat: 'POR', ratingHint: 80, real: true, youth: false },
          { name: 'Noussair Mazraoui', pos: 'FB', age: 27, nat: 'MAR', ratingHint: 79, real: true, youth: false },
          { name: 'Luke Shaw', pos: 'FB', age: 29, nat: 'ENG', ratingHint: 80, real: true, youth: false },
          { name: 'Tyrell Malacia', pos: 'FB', age: 25, nat: 'NED', ratingHint: 73, real: true, youth: false },
          { name: 'Casemiro', pos: 'DM', age: 32, nat: 'BRA', ratingHint: 80, real: true, youth: false },
          { name: 'Manuel Ugarte', pos: 'DM', age: 23, nat: 'URU', ratingHint: 79, real: true, youth: false },
          { name: 'Kobbie Mainoo', pos: 'CM', age: 19, nat: 'ENG', ratingHint: 80, real: true, youth: false },
          { name: 'Bruno Fernandes', pos: 'AM', age: 30, nat: 'POR', ratingHint: 87, real: true, youth: false },
          { name: 'Mason Mount', pos: 'AM', age: 25, nat: 'ENG', ratingHint: 78, real: true, youth: false },
          { name: 'Amad Diallo', pos: 'WG', age: 22, nat: 'CIV', ratingHint: 77, real: true, youth: false },
          { name: 'Alejandro Garnacho', pos: 'WG', age: 20, nat: 'ARG', ratingHint: 81, real: true, youth: false },
          { name: 'Marcus Rashford', pos: 'WG', age: 27, nat: 'ENG', ratingHint: 82, real: true, youth: false },
          { name: 'Rasmus Hojlund', pos: 'ST', age: 21, nat: 'DEN', ratingHint: 80, real: true, youth: false },
          { name: 'Joshua Zirkzee', pos: 'ST', age: 23, nat: 'NED', ratingHint: 78, real: true, youth: false },
          { name: 'Toby Collyer', pos: 'CM', age: 20, nat: 'ENG', ratingHint: 66, real: false, youth: false },
          { name: 'Harry Amass', pos: 'FB', age: 17, nat: 'ENG', ratingHint: 60, real: false, youth: true },
          { name: 'Jacob Devlin', pos: 'GK', age: 18, nat: 'IRL', ratingHint: 56, real: false, youth: true }
        ]
      },

      /* ===================== Chelsea ===================== */
      {
        name: 'Chelsea', short: 'CHE', city: 'London',
        color1: '#034694', color2: '#ffffff', rep: 84,
        squad: [
          { name: 'Robert Sanchez', pos: 'GK', age: 27, nat: 'ESP', ratingHint: 78, real: true, youth: false },
          { name: 'Filip Jorgensen', pos: 'GK', age: 22, nat: 'DEN', ratingHint: 72, real: true, youth: false },
          { name: 'Levi Colwill', pos: 'CB', age: 21, nat: 'ENG', ratingHint: 81, real: true, youth: false },
          { name: 'Wesley Fofana', pos: 'CB', age: 23, nat: 'FRA', ratingHint: 81, real: true, youth: false },
          { name: 'Benoit Badiashile', pos: 'CB', age: 23, nat: 'FRA', ratingHint: 78, real: true, youth: false },
          { name: 'Tosin Adarabioyo', pos: 'CB', age: 27, nat: 'ENG', ratingHint: 77, real: true, youth: false },
          { name: 'Reece James', pos: 'FB', age: 24, nat: 'ENG', ratingHint: 83, real: true, youth: false },
          { name: 'Malo Gusto', pos: 'FB', age: 21, nat: 'FRA', ratingHint: 78, real: true, youth: false },
          { name: 'Marc Cucurella', pos: 'FB', age: 26, nat: 'ESP', ratingHint: 80, real: true, youth: false },
          { name: 'Moises Caicedo', pos: 'DM', age: 23, nat: 'ECU', ratingHint: 84, real: true, youth: false },
          { name: 'Romeo Lavia', pos: 'DM', age: 20, nat: 'BEL', ratingHint: 78, real: true, youth: false },
          { name: 'Enzo Fernandez', pos: 'CM', age: 23, nat: 'ARG', ratingHint: 84, real: true, youth: false },
          { name: 'Cole Palmer', pos: 'AM', age: 22, nat: 'ENG', ratingHint: 87, real: true, youth: false },
          { name: 'Noni Madueke', pos: 'WG', age: 22, nat: 'ENG', ratingHint: 79, real: true, youth: false },
          { name: 'Pedro Neto', pos: 'WG', age: 24, nat: 'POR', ratingHint: 80, real: true, youth: false },
          { name: 'Mykhailo Mudryk', pos: 'WG', age: 23, nat: 'UKR', ratingHint: 76, real: true, youth: false },
          { name: 'Jadon Sancho', pos: 'WG', age: 24, nat: 'ENG', ratingHint: 78, real: true, youth: false },
          { name: 'Nicolas Jackson', pos: 'ST', age: 23, nat: 'SEN', ratingHint: 80, real: true, youth: false },
          { name: 'Christopher Nkunku', pos: 'ST', age: 27, nat: 'FRA', ratingHint: 82, real: true, youth: false },
          { name: 'Marc Guiu', pos: 'ST', age: 18, nat: 'ESP', ratingHint: 68, real: true, youth: true },
          { name: 'Kiernan Dewsbury-Hall', pos: 'CM', age: 26, nat: 'ENG', ratingHint: 76, real: true, youth: false },
          { name: 'Josh Acheampong', pos: 'CB', age: 18, nat: 'ENG', ratingHint: 62, real: false, youth: true }
        ]
      },

      /* ===================== Tottenham Hotspur ===================== */
      {
        name: 'Tottenham Hotspur', short: 'TOT', city: 'London',
        color1: '#ffffff', color2: '#132257', rep: 82,
        squad: [
          { name: 'Guglielmo Vicario', pos: 'GK', age: 28, nat: 'ITA', ratingHint: 82, real: true, youth: false },
          { name: 'Fraser Forster', pos: 'GK', age: 36, nat: 'ENG', ratingHint: 71, real: true, youth: false },
          { name: 'Cristian Romero', pos: 'CB', age: 26, nat: 'ARG', ratingHint: 85, real: true, youth: false },
          { name: 'Micky van de Ven', pos: 'CB', age: 23, nat: 'NED', ratingHint: 83, real: true, youth: false },
          { name: 'Radu Dragusin', pos: 'CB', age: 22, nat: 'ROU', ratingHint: 76, real: true, youth: false },
          { name: 'Ben Davies', pos: 'CB', age: 31, nat: 'WAL', ratingHint: 76, real: true, youth: false },
          { name: 'Pedro Porro', pos: 'FB', age: 25, nat: 'ESP', ratingHint: 82, real: true, youth: false },
          { name: 'Destiny Udogie', pos: 'FB', age: 21, nat: 'ITA', ratingHint: 80, real: true, youth: false },
          { name: 'Djed Spence', pos: 'FB', age: 24, nat: 'ENG', ratingHint: 73, real: true, youth: false },
          { name: 'Rodrigo Bentancur', pos: 'DM', age: 27, nat: 'URU', ratingHint: 80, real: true, youth: false },
          { name: 'Yves Bissouma', pos: 'DM', age: 28, nat: 'MLI', ratingHint: 79, real: true, youth: false },
          { name: 'Pape Matar Sarr', pos: 'CM', age: 22, nat: 'SEN', ratingHint: 79, real: true, youth: false },
          { name: 'James Maddison', pos: 'AM', age: 27, nat: 'ENG', ratingHint: 83, real: true, youth: false },
          { name: 'Dejan Kulusevski', pos: 'AM', age: 24, nat: 'SWE', ratingHint: 82, real: true, youth: false },
          { name: 'Son Heung-min', pos: 'WG', age: 32, nat: 'KOR', ratingHint: 85, real: true, youth: false },
          { name: 'Brennan Johnson', pos: 'WG', age: 23, nat: 'WAL', ratingHint: 78, real: true, youth: false },
          { name: 'Timo Werner', pos: 'WG', age: 28, nat: 'GER', ratingHint: 76, real: true, youth: false },
          { name: 'Dominic Solanke', pos: 'ST', age: 27, nat: 'ENG', ratingHint: 81, real: true, youth: false },
          { name: 'Richarlison', pos: 'ST', age: 27, nat: 'BRA', ratingHint: 79, real: true, youth: false },
          { name: 'Wilson Odobert', pos: 'WG', age: 19, nat: 'FRA', ratingHint: 71, real: true, youth: false },
          { name: 'Archie Gray', pos: 'DM', age: 18, nat: 'ENG', ratingHint: 70, real: true, youth: true },
          { name: 'Mikey Moore', pos: 'WG', age: 17, nat: 'ENG', ratingHint: 64, real: true, youth: true }
        ]
      },

      /* ===================== Newcastle United ===================== */
      {
        name: 'Newcastle United', short: 'NEW', city: 'Newcastle',
        color1: '#241f20', color2: '#ffffff', rep: 79,
        squad: [
          { name: 'Nick Pope', pos: 'GK', age: 32, nat: 'ENG', ratingHint: 81, real: true, youth: false },
          { name: 'Martin Dubravka', pos: 'GK', age: 35, nat: 'SVK', ratingHint: 74, real: true, youth: false },
          { name: 'Sven Botman', pos: 'CB', age: 24, nat: 'NED', ratingHint: 81, real: true, youth: false },
          { name: 'Fabian Schar', pos: 'CB', age: 32, nat: 'SUI', ratingHint: 80, real: true, youth: false },
          { name: 'Dan Burn', pos: 'CB', age: 32, nat: 'ENG', ratingHint: 76, real: true, youth: false },
          { name: 'Lloyd Kelly', pos: 'CB', age: 26, nat: 'ENG', ratingHint: 74, real: true, youth: false },
          { name: 'Kieran Trippier', pos: 'FB', age: 34, nat: 'ENG', ratingHint: 80, real: true, youth: false },
          { name: 'Tino Livramento', pos: 'FB', age: 22, nat: 'ENG', ratingHint: 77, real: true, youth: false },
          { name: 'Lewis Hall', pos: 'FB', age: 20, nat: 'ENG', ratingHint: 74, real: true, youth: false },
          { name: 'Bruno Guimaraes', pos: 'DM', age: 26, nat: 'BRA', ratingHint: 85, real: true, youth: false },
          { name: 'Sandro Tonali', pos: 'CM', age: 24, nat: 'ITA', ratingHint: 81, real: true, youth: false },
          { name: 'Joelinton', pos: 'CM', age: 28, nat: 'BRA', ratingHint: 81, real: true, youth: false },
          { name: 'Sean Longstaff', pos: 'CM', age: 27, nat: 'ENG', ratingHint: 75, real: true, youth: false },
          { name: 'Anthony Gordon', pos: 'WG', age: 23, nat: 'ENG', ratingHint: 82, real: true, youth: false },
          { name: 'Jacob Murphy', pos: 'WG', age: 29, nat: 'ENG', ratingHint: 76, real: true, youth: false },
          { name: 'Harvey Barnes', pos: 'WG', age: 26, nat: 'ENG', ratingHint: 78, real: true, youth: false },
          { name: 'Miguel Almiron', pos: 'WG', age: 30, nat: 'PAR', ratingHint: 76, real: true, youth: false },
          { name: 'Alexander Isak', pos: 'ST', age: 25, nat: 'SWE', ratingHint: 86, real: true, youth: false },
          { name: 'Callum Wilson', pos: 'ST', age: 32, nat: 'ENG', ratingHint: 77, real: true, youth: false },
          { name: 'Joe Willock', pos: 'CM', age: 25, nat: 'ENG', ratingHint: 75, real: true, youth: false },
          { name: 'Lewis Miley', pos: 'CM', age: 18, nat: 'ENG', ratingHint: 67, real: true, youth: true },
          { name: 'Sean Albright', pos: 'WG', age: 17, nat: 'ENG', ratingHint: 57, real: false, youth: true }
        ]
      },

      /* ===================== Aston Villa ===================== */
      {
        name: 'Aston Villa', short: 'AVL', city: 'Birmingham',
        color1: '#670e36', color2: '#95bfe5', rep: 77,
        squad: [
          { name: 'Emiliano Martinez', pos: 'GK', age: 32, nat: 'ARG', ratingHint: 85, real: true, youth: false },
          { name: 'Robin Olsen', pos: 'GK', age: 34, nat: 'SWE', ratingHint: 71, real: true, youth: false },
          { name: 'Ezri Konsa', pos: 'CB', age: 27, nat: 'ENG', ratingHint: 80, real: true, youth: false },
          { name: 'Pau Torres', pos: 'CB', age: 27, nat: 'ESP', ratingHint: 81, real: true, youth: false },
          { name: 'Tyrone Mings', pos: 'CB', age: 31, nat: 'ENG', ratingHint: 77, real: true, youth: false },
          { name: 'Diego Carlos', pos: 'CB', age: 31, nat: 'BRA', ratingHint: 75, real: true, youth: false },
          { name: 'Matty Cash', pos: 'FB', age: 27, nat: 'POL', ratingHint: 77, real: true, youth: false },
          { name: 'Lucas Digne', pos: 'FB', age: 31, nat: 'FRA', ratingHint: 77, real: true, youth: false },
          { name: 'Ian Maatsen', pos: 'FB', age: 22, nat: 'NED', ratingHint: 75, real: true, youth: false },
          { name: 'Boubacar Kamara', pos: 'DM', age: 24, nat: 'FRA', ratingHint: 81, real: true, youth: false },
          { name: 'Amadou Onana', pos: 'DM', age: 23, nat: 'BEL', ratingHint: 80, real: true, youth: false },
          { name: 'Youri Tielemans', pos: 'CM', age: 27, nat: 'BEL', ratingHint: 81, real: true, youth: false },
          { name: 'John McGinn', pos: 'CM', age: 30, nat: 'SCO', ratingHint: 80, real: true, youth: false },
          { name: 'Ross Barkley', pos: 'AM', age: 30, nat: 'ENG', ratingHint: 77, real: true, youth: false },
          { name: 'Morgan Rogers', pos: 'AM', age: 22, nat: 'ENG', ratingHint: 78, real: true, youth: false },
          { name: 'Leon Bailey', pos: 'WG', age: 27, nat: 'JAM', ratingHint: 80, real: true, youth: false },
          { name: 'Ollie Watkins', pos: 'ST', age: 28, nat: 'ENG', ratingHint: 84, real: true, youth: false },
          { name: 'Jhon Duran', pos: 'ST', age: 20, nat: 'COL', ratingHint: 77, real: true, youth: false },
          { name: 'Jacob Ramsey', pos: 'CM', age: 23, nat: 'ENG', ratingHint: 75, real: true, youth: false },
          { name: 'Cameron Archer', pos: 'ST', age: 22, nat: 'ENG', ratingHint: 71, real: false, youth: false },
          { name: 'Kosta Nedeljkovic', pos: 'FB', age: 18, nat: 'SRB', ratingHint: 66, real: false, youth: true },
          { name: 'Lamare Bogarde', pos: 'DM', age: 18, nat: 'NED', ratingHint: 60, real: false, youth: true }
        ]
      },

      /* ===================== Brighton & Hove Albion ===================== */
      {
        name: 'Brighton & Hove Albion', short: 'BHA', city: 'Brighton',
        color1: '#0057b8', color2: '#ffffff', rep: 73,
        squad: [
          { name: 'Bart Verbruggen', pos: 'GK', age: 22, nat: 'NED', ratingHint: 78, real: true, youth: false },
          { name: 'Jason Steele', pos: 'GK', age: 34, nat: 'ENG', ratingHint: 70, real: true, youth: false },
          { name: 'Lewis Dunk', pos: 'CB', age: 32, nat: 'ENG', ratingHint: 80, real: true, youth: false },
          { name: 'Jan Paul van Hecke', pos: 'CB', age: 24, nat: 'NED', ratingHint: 77, real: true, youth: false },
          { name: 'Adam Webster', pos: 'CB', age: 29, nat: 'ENG', ratingHint: 74, real: true, youth: false },
          { name: 'Tariq Lamptey', pos: 'FB', age: 24, nat: 'GHA', ratingHint: 75, real: true, youth: false },
          { name: 'Pervis Estupinan', pos: 'FB', age: 26, nat: 'ECU', ratingHint: 79, real: true, youth: false },
          { name: 'Joel Veltman', pos: 'FB', age: 32, nat: 'NED', ratingHint: 76, real: true, youth: false },
          { name: 'Carlos Baleba', pos: 'DM', age: 20, nat: 'CMR', ratingHint: 78, real: true, youth: false },
          { name: 'Mats Wieffer', pos: 'DM', age: 24, nat: 'NED', ratingHint: 77, real: true, youth: false },
          { name: 'James Milner', pos: 'CM', age: 38, nat: 'ENG', ratingHint: 70, real: true, youth: false },
          { name: 'Kaoru Mitoma', pos: 'WG', age: 27, nat: 'JPN', ratingHint: 82, real: true, youth: false },
          { name: 'Yankuba Minteh', pos: 'WG', age: 20, nat: 'GAM', ratingHint: 75, real: true, youth: false },
          { name: 'Solly March', pos: 'WG', age: 30, nat: 'ENG', ratingHint: 76, real: true, youth: false },
          { name: 'Simon Adingra', pos: 'WG', age: 22, nat: 'CIV', ratingHint: 76, real: true, youth: false },
          { name: 'Joao Pedro', pos: 'ST', age: 23, nat: 'BRA', ratingHint: 80, real: true, youth: false },
          { name: 'Danny Welbeck', pos: 'ST', age: 33, nat: 'ENG', ratingHint: 75, real: true, youth: false },
          { name: 'Georginio Rutter', pos: 'AM', age: 22, nat: 'FRA', ratingHint: 76, real: true, youth: false },
          { name: 'Brajan Gruda', pos: 'AM', age: 20, nat: 'GER', ratingHint: 71, real: true, youth: false },
          { name: 'Ferdi Kadioglu', pos: 'FB', age: 25, nat: 'TUR', ratingHint: 76, real: true, youth: false },
          { name: 'Jack Hinshelwood', pos: 'CM', age: 18, nat: 'ENG', ratingHint: 67, real: true, youth: true },
          { name: 'Harry Stratton', pos: 'CB', age: 17, nat: 'ENG', ratingHint: 56, real: false, youth: true }
        ]
      },

      /* ===================== West Ham United ===================== */
      {
        name: 'West Ham United', short: 'WHU', city: 'London',
        color1: '#7a263a', color2: '#1bb1e7', rep: 73,
        squad: [
          { name: 'Lukasz Fabianski', pos: 'GK', age: 39, nat: 'POL', ratingHint: 73, real: true, youth: false },
          { name: 'Alphonse Areola', pos: 'GK', age: 31, nat: 'FRA', ratingHint: 78, real: true, youth: false },
          { name: 'Kurt Zouma', pos: 'CB', age: 30, nat: 'FRA', ratingHint: 76, real: true, youth: false },
          { name: 'Max Kilman', pos: 'CB', age: 27, nat: 'ENG', ratingHint: 77, real: true, youth: false },
          { name: 'Jean-Clair Todibo', pos: 'CB', age: 24, nat: 'FRA', ratingHint: 79, real: true, youth: false },
          { name: 'Konstantinos Mavropanos', pos: 'CB', age: 26, nat: 'GRE', ratingHint: 75, real: true, youth: false },
          { name: 'Vladimir Coufal', pos: 'FB', age: 32, nat: 'CZE', ratingHint: 74, real: true, youth: false },
          { name: 'Emerson Palmieri', pos: 'FB', age: 30, nat: 'ITA', ratingHint: 77, real: true, youth: false },
          { name: 'Aaron Wan-Bissaka', pos: 'FB', age: 26, nat: 'ENG', ratingHint: 78, real: true, youth: false },
          { name: 'Edson Alvarez', pos: 'DM', age: 26, nat: 'MEX', ratingHint: 79, real: true, youth: false },
          { name: 'Tomas Soucek', pos: 'CM', age: 29, nat: 'CZE', ratingHint: 78, real: true, youth: false },
          { name: 'Guido Rodriguez', pos: 'DM', age: 30, nat: 'ARG', ratingHint: 76, real: true, youth: false },
          { name: 'Lucas Paqueta', pos: 'AM', age: 27, nat: 'BRA', ratingHint: 82, real: true, youth: false },
          { name: 'James Ward-Prowse', pos: 'CM', age: 29, nat: 'ENG', ratingHint: 79, real: true, youth: false },
          { name: 'Mohammed Kudus', pos: 'WG', age: 24, nat: 'GHA', ratingHint: 81, real: true, youth: false },
          { name: 'Jarrod Bowen', pos: 'WG', age: 27, nat: 'ENG', ratingHint: 82, real: true, youth: false },
          { name: 'Crysencio Summerville', pos: 'WG', age: 23, nat: 'NED', ratingHint: 78, real: true, youth: false },
          { name: 'Niclas Fullkrug', pos: 'ST', age: 31, nat: 'GER', ratingHint: 79, real: true, youth: false },
          { name: 'Michail Antonio', pos: 'ST', age: 34, nat: 'JAM', ratingHint: 73, real: true, youth: false },
          { name: 'Luis Guilherme', pos: 'WG', age: 18, nat: 'BRA', ratingHint: 67, real: true, youth: true },
          { name: 'Ollie Scarles', pos: 'FB', age: 18, nat: 'ENG', ratingHint: 62, real: false, youth: true }
        ]
      },

      /* ===================== Crystal Palace ===================== */
      {
        name: 'Crystal Palace', short: 'CRY', city: 'London',
        color1: '#1b458f', color2: '#c4122e', rep: 69,
        squad: [
          { name: 'Dean Henderson', pos: 'GK', age: 27, nat: 'ENG', ratingHint: 78, real: true, youth: false },
          { name: 'Remi Matthews', pos: 'GK', age: 30, nat: 'ENG', ratingHint: 67, real: true, youth: false },
          { name: 'Marc Guehi', pos: 'CB', age: 24, nat: 'ENG', ratingHint: 82, real: true, youth: false },
          { name: 'Joachim Andersen', pos: 'CB', age: 28, nat: 'DEN', ratingHint: 78, real: true, youth: false },
          { name: 'Maxence Lacroix', pos: 'CB', age: 24, nat: 'FRA', ratingHint: 77, real: true, youth: false },
          { name: 'Chris Richards', pos: 'CB', age: 24, nat: 'USA', ratingHint: 74, real: true, youth: false },
          { name: 'Daniel Munoz', pos: 'FB', age: 28, nat: 'COL', ratingHint: 77, real: true, youth: false },
          { name: 'Tyrick Mitchell', pos: 'FB', age: 25, nat: 'ENG', ratingHint: 76, real: true, youth: false },
          { name: 'Nathaniel Clyne', pos: 'FB', age: 33, nat: 'ENG', ratingHint: 70, real: true, youth: false },
          { name: 'Cheick Doucoure', pos: 'DM', age: 24, nat: 'MLI', ratingHint: 78, real: true, youth: false },
          { name: 'Will Hughes', pos: 'CM', age: 29, nat: 'ENG', ratingHint: 74, real: true, youth: false },
          { name: 'Adam Wharton', pos: 'DM', age: 20, nat: 'ENG', ratingHint: 78, real: true, youth: false },
          { name: 'Daichi Kamada', pos: 'AM', age: 28, nat: 'JPN', ratingHint: 78, real: true, youth: false },
          { name: 'Eberechi Eze', pos: 'AM', age: 26, nat: 'ENG', ratingHint: 83, real: true, youth: false },
          { name: 'Ismaila Sarr', pos: 'WG', age: 26, nat: 'SEN', ratingHint: 78, real: true, youth: false },
          { name: 'Daniel Akpa', pos: 'WG', age: 24, nat: 'CIV', ratingHint: 68, real: false, youth: false },
          { name: 'Jean-Philippe Mateta', pos: 'ST', age: 27, nat: 'FRA', ratingHint: 80, real: true, youth: false },
          { name: 'Odsonne Edouard', pos: 'ST', age: 26, nat: 'FRA', ratingHint: 75, real: true, youth: false },
          { name: 'Jefferson Lerma', pos: 'DM', age: 29, nat: 'COL', ratingHint: 76, real: true, youth: false },
          { name: 'Justin Devenny', pos: 'CM', age: 20, nat: 'NIR', ratingHint: 65, real: false, youth: false },
          { name: 'Asher Agbinone', pos: 'WG', age: 17, nat: 'ENG', ratingHint: 58, real: false, youth: true },
          { name: 'Reiss Caulker', pos: 'CB', age: 18, nat: 'ENG', ratingHint: 57, real: false, youth: true }
        ]
      },

      /* ===================== Fulham ===================== */
      {
        name: 'Fulham', short: 'FUL', city: 'London',
        color1: '#ffffff', color2: '#000000', rep: 67,
        squad: [
          { name: 'Bernd Leno', pos: 'GK', age: 32, nat: 'GER', ratingHint: 80, real: true, youth: false },
          { name: 'Steven Benda', pos: 'GK', age: 26, nat: 'GER', ratingHint: 67, real: true, youth: false },
          { name: 'Calvin Bassey', pos: 'CB', age: 24, nat: 'NGA', ratingHint: 77, real: true, youth: false },
          { name: 'Joachim Andersen', pos: 'CB', age: 28, nat: 'DEN', ratingHint: 78, real: false, youth: false },
          { name: 'Issa Diop', pos: 'CB', age: 27, nat: 'FRA', ratingHint: 74, real: true, youth: false },
          { name: 'Timothy Castagne', pos: 'FB', age: 28, nat: 'BEL', ratingHint: 77, real: true, youth: false },
          { name: 'Antonee Robinson', pos: 'FB', age: 27, nat: 'USA', ratingHint: 79, real: true, youth: false },
          { name: 'Kenny Tete', pos: 'FB', age: 28, nat: 'NED', ratingHint: 75, real: true, youth: false },
          { name: 'Sasa Lukic', pos: 'DM', age: 28, nat: 'SRB', ratingHint: 76, real: true, youth: false },
          { name: 'Sander Berge', pos: 'CM', age: 26, nat: 'NOR', ratingHint: 77, real: true, youth: false },
          { name: 'Tom Cairney', pos: 'CM', age: 33, nat: 'SCO', ratingHint: 74, real: true, youth: false },
          { name: 'Andreas Pereira', pos: 'AM', age: 28, nat: 'BRA', ratingHint: 78, real: true, youth: false },
          { name: 'Emile Smith Rowe', pos: 'AM', age: 24, nat: 'ENG', ratingHint: 77, real: true, youth: false },
          { name: 'Harry Wilson', pos: 'WG', age: 27, nat: 'WAL', ratingHint: 75, real: true, youth: false },
          { name: 'Adama Traore', pos: 'WG', age: 28, nat: 'ESP', ratingHint: 76, real: true, youth: false },
          { name: 'Alex Iwobi', pos: 'WG', age: 28, nat: 'NGA', ratingHint: 78, real: true, youth: false },
          { name: 'Raul Jimenez', pos: 'ST', age: 33, nat: 'MEX', ratingHint: 76, real: true, youth: false },
          { name: 'Rodrigo Muniz', pos: 'ST', age: 23, nat: 'BRA', ratingHint: 76, real: true, youth: false },
          { name: 'Reiss Nelson', pos: 'WG', age: 24, nat: 'ENG', ratingHint: 73, real: true, youth: false },
          { name: 'Jorge Cuenca', pos: 'CB', age: 24, nat: 'ESP', ratingHint: 67, real: false, youth: false },
          { name: 'Martial Godo', pos: 'WG', age: 18, nat: 'ENG', ratingHint: 60, real: false, youth: true },
          { name: 'Ollie Pickup', pos: 'DM', age: 17, nat: 'ENG', ratingHint: 56, real: false, youth: true }
        ]
      },

      /* ===================== Brentford ===================== */
      {
        name: 'Brentford', short: 'BRE', city: 'London',
        color1: '#e30613', color2: '#ffffff', rep: 66,
        squad: [
          { name: 'Mark Flekken', pos: 'GK', age: 31, nat: 'NED', ratingHint: 77, real: true, youth: false },
          { name: 'Hakon Valdimarsson', pos: 'GK', age: 23, nat: 'ISL', ratingHint: 68, real: true, youth: false },
          { name: 'Ethan Pinnock', pos: 'CB', age: 31, nat: 'JAM', ratingHint: 76, real: true, youth: false },
          { name: 'Nathan Collins', pos: 'CB', age: 23, nat: 'IRL', ratingHint: 78, real: true, youth: false },
          { name: 'Kristoffer Ajer', pos: 'CB', age: 26, nat: 'NOR', ratingHint: 75, real: true, youth: false },
          { name: 'Sepp van den Berg', pos: 'CB', age: 22, nat: 'NED', ratingHint: 73, real: true, youth: false },
          { name: 'Aaron Hickey', pos: 'FB', age: 22, nat: 'SCO', ratingHint: 74, real: true, youth: false },
          { name: 'Rico Henry', pos: 'FB', age: 27, nat: 'ENG', ratingHint: 76, real: true, youth: false },
          { name: 'Mads Roerslev', pos: 'FB', age: 25, nat: 'DEN', ratingHint: 72, real: true, youth: false },
          { name: 'Christian Norgaard', pos: 'DM', age: 30, nat: 'DEN', ratingHint: 78, real: true, youth: false },
          { name: 'Vitaly Janelt', pos: 'CM', age: 26, nat: 'GER', ratingHint: 75, real: true, youth: false },
          { name: 'Mathias Jensen', pos: 'CM', age: 28, nat: 'DEN', ratingHint: 76, real: true, youth: false },
          { name: 'Yegor Yarmolyuk', pos: 'DM', age: 20, nat: 'UKR', ratingHint: 71, real: true, youth: false },
          { name: 'Mikkel Damsgaard', pos: 'AM', age: 24, nat: 'DEN', ratingHint: 77, real: true, youth: false },
          { name: 'Bryan Mbeumo', pos: 'WG', age: 25, nat: 'CMR', ratingHint: 82, real: true, youth: false },
          { name: 'Keane Lewis-Potter', pos: 'WG', age: 23, nat: 'ENG', ratingHint: 73, real: true, youth: false },
          { name: 'Kevin Schade', pos: 'WG', age: 23, nat: 'GER', ratingHint: 74, real: true, youth: false },
          { name: 'Yoane Wissa', pos: 'ST', age: 28, nat: 'COD', ratingHint: 79, real: true, youth: false },
          { name: 'Igor Thiago', pos: 'ST', age: 23, nat: 'BRA', ratingHint: 74, real: true, youth: false },
          { name: 'Fabio Carvalho', pos: 'AM', age: 22, nat: 'POR', ratingHint: 72, real: true, youth: false },
          { name: 'Ryan Trevitt', pos: 'CM', age: 21, nat: 'ENG', ratingHint: 64, real: false, youth: false },
          { name: 'Tobias Larsson', pos: 'CB', age: 17, nat: 'DEN', ratingHint: 58, real: false, youth: true },
          { name: 'Callan Whitford', pos: 'WG', age: 18, nat: 'ENG', ratingHint: 60, real: false, youth: true }
        ]
      },

      /* ===================== Wolverhampton Wanderers ===================== */
      {
        name: 'Wolverhampton Wanderers', short: 'WOL', city: 'Wolverhampton',
        color1: '#fdb913', color2: '#231f20', rep: 65,
        squad: [
          { name: 'Jose Sa', pos: 'GK', age: 31, nat: 'POR', ratingHint: 78, real: true, youth: false },
          { name: 'Daniel Bentley', pos: 'GK', age: 31, nat: 'ENG', ratingHint: 68, real: true, youth: false },
          { name: 'Craig Dawson', pos: 'CB', age: 34, nat: 'ENG', ratingHint: 73, real: true, youth: false },
          { name: 'Toti Gomes', pos: 'CB', age: 25, nat: 'POR', ratingHint: 75, real: true, youth: false },
          { name: 'Yerson Mosquera', pos: 'CB', age: 23, nat: 'COL', ratingHint: 72, real: true, youth: false },
          { name: 'Santiago Bueno', pos: 'CB', age: 25, nat: 'URU', ratingHint: 73, real: true, youth: false },
          { name: 'Nelson Semedo', pos: 'FB', age: 30, nat: 'POR', ratingHint: 77, real: true, youth: false },
          { name: 'Rayan Ait-Nouri', pos: 'FB', age: 23, nat: 'ALG', ratingHint: 78, real: true, youth: false },
          { name: 'Matt Doherty', pos: 'FB', age: 32, nat: 'IRL', ratingHint: 72, real: true, youth: false },
          { name: 'Joao Gomes', pos: 'DM', age: 23, nat: 'BRA', ratingHint: 79, real: true, youth: false },
          { name: 'Mario Lemina', pos: 'DM', age: 31, nat: 'GAB', ratingHint: 77, real: true, youth: false },
          { name: 'Tommy Doyle', pos: 'CM', age: 23, nat: 'ENG', ratingHint: 72, real: true, youth: false },
          { name: 'Jean-Ricner Bellegarde', pos: 'AM', age: 26, nat: 'FRA', ratingHint: 75, real: true, youth: false },
          { name: 'Pablo Sarabia', pos: 'AM', age: 32, nat: 'ESP', ratingHint: 76, real: true, youth: false },
          { name: 'Matheus Cunha', pos: 'WG', age: 25, nat: 'BRA', ratingHint: 81, real: true, youth: false },
          { name: 'Hwang Hee-chan', pos: 'WG', age: 28, nat: 'KOR', ratingHint: 77, real: true, youth: false },
          { name: 'Goncalo Guedes', pos: 'WG', age: 27, nat: 'POR', ratingHint: 74, real: true, youth: false },
          { name: 'Jorgen Strand Larsen', pos: 'ST', age: 24, nat: 'NOR', ratingHint: 76, real: true, youth: false },
          { name: 'Enso Gonzalez', pos: 'WG', age: 18, nat: 'PAR', ratingHint: 66, real: true, youth: true },
          { name: 'Leon Chiwome', pos: 'ST', age: 18, nat: 'ENG', ratingHint: 60, real: false, youth: true }
        ]
      },

      /* ===================== Everton ===================== */
      {
        name: 'Everton', short: 'EVE', city: 'Liverpool',
        color1: '#003399', color2: '#ffffff', rep: 66,
        squad: [
          { name: 'Jordan Pickford', pos: 'GK', age: 30, nat: 'ENG', ratingHint: 82, real: true, youth: false },
          { name: 'Joao Virginia', pos: 'GK', age: 25, nat: 'POR', ratingHint: 67, real: true, youth: false },
          { name: 'James Tarkowski', pos: 'CB', age: 31, nat: 'ENG', ratingHint: 78, real: true, youth: false },
          { name: 'Jarrad Branthwaite', pos: 'CB', age: 22, nat: 'ENG', ratingHint: 80, real: true, youth: false },
          { name: 'Michael Keane', pos: 'CB', age: 31, nat: 'ENG', ratingHint: 73, real: true, youth: false },
          { name: 'Vitaliy Mykolenko', pos: 'FB', age: 25, nat: 'UKR', ratingHint: 75, real: true, youth: false },
          { name: 'Nathan Patterson', pos: 'FB', age: 22, nat: 'SCO', ratingHint: 72, real: true, youth: false },
          { name: 'Ashley Young', pos: 'FB', age: 39, nat: 'ENG', ratingHint: 70, real: true, youth: false },
          { name: 'Seamus Coleman', pos: 'FB', age: 35, nat: 'IRL', ratingHint: 70, real: true, youth: false },
          { name: 'Idrissa Gueye', pos: 'DM', age: 35, nat: 'SEN', ratingHint: 75, real: true, youth: false },
          { name: 'James Garner', pos: 'CM', age: 23, nat: 'ENG', ratingHint: 74, real: true, youth: false },
          { name: 'Orel Mangala', pos: 'CM', age: 26, nat: 'BEL', ratingHint: 75, real: true, youth: false },
          { name: 'Abdoulaye Doucoure', pos: 'CM', age: 31, nat: 'MLI', ratingHint: 77, real: true, youth: false },
          { name: 'Dwight McNeil', pos: 'WG', age: 24, nat: 'ENG', ratingHint: 76, real: true, youth: false },
          { name: 'Jack Harrison', pos: 'WG', age: 27, nat: 'ENG', ratingHint: 74, real: true, youth: false },
          { name: 'Iliman Ndiaye', pos: 'WG', age: 24, nat: 'SEN', ratingHint: 76, real: true, youth: false },
          { name: 'Dominic Calvert-Lewin', pos: 'ST', age: 27, nat: 'ENG', ratingHint: 77, real: true, youth: false },
          { name: 'Beto', pos: 'ST', age: 26, nat: 'POR', ratingHint: 73, real: true, youth: false },
          { name: 'Tim Iroegbunam', pos: 'DM', age: 21, nat: 'ENG', ratingHint: 69, real: true, youth: false },
          { name: 'Jenson Metcalfe', pos: 'CM', age: 18, nat: 'ENG', ratingHint: 59, real: false, youth: true },
          { name: 'Coby Ravenscroft', pos: 'ST', age: 17, nat: 'ENG', ratingHint: 57, real: false, youth: true }
        ]
      },

      /* ===================== Nottingham Forest ===================== */
      {
        name: 'Nottingham Forest', short: 'NFO', city: 'Nottingham',
        color1: '#dd0000', color2: '#ffffff', rep: 64,
        squad: [
          { name: 'Matz Sels', pos: 'GK', age: 32, nat: 'BEL', ratingHint: 77, real: true, youth: false },
          { name: 'Carlos Miguel', pos: 'GK', age: 26, nat: 'BRA', ratingHint: 68, real: true, youth: false },
          { name: 'Murillo', pos: 'CB', age: 22, nat: 'BRA', ratingHint: 79, real: true, youth: false },
          { name: 'Nikola Milenkovic', pos: 'CB', age: 26, nat: 'SRB', ratingHint: 79, real: true, youth: false },
          { name: 'Morato', pos: 'CB', age: 23, nat: 'BRA', ratingHint: 72, real: true, youth: false },
          { name: 'Willy Boly', pos: 'CB', age: 33, nat: 'CIV', ratingHint: 71, real: true, youth: false },
          { name: 'Neco Williams', pos: 'FB', age: 23, nat: 'WAL', ratingHint: 75, real: true, youth: false },
          { name: 'Ola Aina', pos: 'FB', age: 28, nat: 'NGA', ratingHint: 76, real: true, youth: false },
          { name: 'Alex Moreno', pos: 'FB', age: 31, nat: 'ESP', ratingHint: 73, real: true, youth: false },
          { name: 'Ibrahim Sangare', pos: 'DM', age: 26, nat: 'CIV', ratingHint: 78, real: true, youth: false },
          { name: 'Nicolas Dominguez', pos: 'CM', age: 26, nat: 'ARG', ratingHint: 75, real: true, youth: false },
          { name: 'Ryan Yates', pos: 'CM', age: 26, nat: 'ENG', ratingHint: 73, real: true, youth: false },
          { name: 'Danilo', pos: 'CM', age: 23, nat: 'BRA', ratingHint: 74, real: true, youth: false },
          { name: 'Morgan Gibbs-White', pos: 'AM', age: 24, nat: 'ENG', ratingHint: 80, real: true, youth: false },
          { name: 'Elliot Anderson', pos: 'CM', age: 21, nat: 'ENG', ratingHint: 76, real: true, youth: false },
          { name: 'Anthony Elanga', pos: 'WG', age: 22, nat: 'SWE', ratingHint: 78, real: true, youth: false },
          { name: 'Callum Hudson-Odoi', pos: 'WG', age: 23, nat: 'ENG', ratingHint: 76, real: true, youth: false },
          { name: 'Chris Wood', pos: 'ST', age: 32, nat: 'NZL', ratingHint: 78, real: true, youth: false },
          { name: 'Taiwo Awoniyi', pos: 'ST', age: 27, nat: 'NGA', ratingHint: 76, real: true, youth: false },
          { name: 'Ramon Sosa', pos: 'WG', age: 24, nat: 'PAR', ratingHint: 72, real: true, youth: false },
          { name: 'Zach Abbott', pos: 'CB', age: 18, nat: 'ENG', ratingHint: 60, real: false, youth: true },
          { name: 'Eli Marriott', pos: 'AM', age: 17, nat: 'ENG', ratingHint: 57, real: false, youth: true }
        ]
      },

      /* ===================== AFC Bournemouth ===================== */
      {
        name: 'AFC Bournemouth', short: 'BOU', city: 'Bournemouth',
        color1: '#da291c', color2: '#000000', rep: 63,
        squad: [
          { name: 'Kepa Arrizabalaga', pos: 'GK', age: 30, nat: 'ESP', ratingHint: 77, real: true, youth: false },
          { name: 'Mark Travers', pos: 'GK', age: 25, nat: 'IRL', ratingHint: 70, real: true, youth: false },
          { name: 'Illia Zabarnyi', pos: 'CB', age: 22, nat: 'UKR', ratingHint: 78, real: true, youth: false },
          { name: 'Marcos Senesi', pos: 'CB', age: 27, nat: 'ARG', ratingHint: 77, real: true, youth: false },
          { name: 'Dean Huijsen', pos: 'CB', age: 19, nat: 'ESP', ratingHint: 75, real: true, youth: false },
          { name: 'Max Aarons', pos: 'FB', age: 24, nat: 'ENG', ratingHint: 73, real: true, youth: false },
          { name: 'Milos Kerkez', pos: 'FB', age: 20, nat: 'HUN', ratingHint: 78, real: true, youth: false },
          { name: 'Adam Smith', pos: 'FB', age: 33, nat: 'ENG', ratingHint: 71, real: true, youth: false },
          { name: 'Lewis Cook', pos: 'DM', age: 27, nat: 'ENG', ratingHint: 76, real: true, youth: false },
          { name: 'Ryan Christie', pos: 'CM', age: 29, nat: 'SCO', ratingHint: 75, real: true, youth: false },
          { name: 'Tyler Adams', pos: 'DM', age: 25, nat: 'USA', ratingHint: 76, real: true, youth: false },
          { name: 'Alex Scott', pos: 'CM', age: 21, nat: 'ENG', ratingHint: 73, real: true, youth: false },
          { name: 'Marcus Tavernier', pos: 'WG', age: 25, nat: 'ENG', ratingHint: 76, real: true, youth: false },
          { name: 'Justin Kluivert', pos: 'WG', age: 25, nat: 'NED', ratingHint: 78, real: true, youth: false },
          { name: 'Antoine Semenyo', pos: 'WG', age: 24, nat: 'GHA', ratingHint: 78, real: true, youth: false },
          { name: 'Dango Ouattara', pos: 'WG', age: 22, nat: 'BFA', ratingHint: 75, real: true, youth: false },
          { name: 'Evanilson', pos: 'ST', age: 24, nat: 'BRA', ratingHint: 78, real: true, youth: false },
          { name: 'Enes Unal', pos: 'ST', age: 27, nat: 'TUR', ratingHint: 73, real: true, youth: false },
          { name: 'David Brooks', pos: 'AM', age: 27, nat: 'WAL', ratingHint: 73, real: true, youth: false },
          { name: 'Luis Sinisterra', pos: 'WG', age: 25, nat: 'COL', ratingHint: 76, real: true, youth: false },
          { name: 'Marco Behrens', pos: 'GK', age: 18, nat: 'GER', ratingHint: 57, real: false, youth: true },
          { name: 'Reece Hartwell', pos: 'CM', age: 17, nat: 'ENG', ratingHint: 59, real: false, youth: true }
        ]
      },

      /* ===================== Leicester City ===================== */
      {
        name: 'Leicester City', short: 'LEI', city: 'Leicester',
        color1: '#003090', color2: '#fdbe11', rep: 60,
        squad: [
          { name: 'Mads Hermansen', pos: 'GK', age: 24, nat: 'DEN', ratingHint: 75, real: true, youth: false },
          { name: 'Danny Ward', pos: 'GK', age: 31, nat: 'WAL', ratingHint: 68, real: true, youth: false },
          { name: 'Wout Faes', pos: 'CB', age: 26, nat: 'BEL', ratingHint: 75, real: true, youth: false },
          { name: 'Conor Coady', pos: 'CB', age: 31, nat: 'ENG', ratingHint: 73, real: true, youth: false },
          { name: 'Caleb Okoli', pos: 'CB', age: 23, nat: 'ITA', ratingHint: 72, real: true, youth: false },
          { name: 'James Justin', pos: 'FB', age: 26, nat: 'ENG', ratingHint: 74, real: true, youth: false },
          { name: 'Victor Kristiansen', pos: 'FB', age: 22, nat: 'DEN', ratingHint: 72, real: true, youth: false },
          { name: 'Ricardo Pereira', pos: 'FB', age: 31, nat: 'POR', ratingHint: 74, real: true, youth: false },
          { name: 'Harry Winks', pos: 'DM', age: 28, nat: 'ENG', ratingHint: 74, real: true, youth: false },
          { name: 'Wilfred Ndidi', pos: 'DM', age: 27, nat: 'NGA', ratingHint: 78, real: true, youth: false },
          { name: 'Boubakary Soumare', pos: 'CM', age: 25, nat: 'FRA', ratingHint: 73, real: true, youth: false },
          { name: 'Oliver Skipp', pos: 'CM', age: 24, nat: 'ENG', ratingHint: 73, real: true, youth: false },
          { name: 'Bilal El Khannouss', pos: 'AM', age: 20, nat: 'MAR', ratingHint: 74, real: true, youth: false },
          { name: 'Facundo Buonanotte', pos: 'AM', age: 19, nat: 'ARG', ratingHint: 72, real: true, youth: false },
          { name: 'Abdul Fatawu', pos: 'WG', age: 20, nat: 'GHA', ratingHint: 74, real: true, youth: false },
          { name: 'Stephy Mavididi', pos: 'WG', age: 26, nat: 'ENG', ratingHint: 74, real: true, youth: false },
          { name: 'Jamie Vardy', pos: 'ST', age: 37, nat: 'ENG', ratingHint: 74, real: true, youth: false },
          { name: 'Patson Daka', pos: 'ST', age: 25, nat: 'ZAM', ratingHint: 73, real: true, youth: false },
          { name: 'Kasey McAteer', pos: 'WG', age: 22, nat: 'ENG', ratingHint: 69, real: true, youth: false },
          { name: 'Ben Nelson', pos: 'CB', age: 18, nat: 'ENG', ratingHint: 62, real: false, youth: true },
          { name: 'Tom Birkett', pos: 'FB', age: 17, nat: 'ENG', ratingHint: 56, real: false, youth: true }
        ]
      },

      /* ===================== Ipswich Town ===================== */
      {
        name: 'Ipswich Town', short: 'IPS', city: 'Ipswich',
        color1: '#0044a9', color2: '#ffffff', rep: 56,
        squad: [
          { name: 'Arijanet Muric', pos: 'GK', age: 25, nat: 'KOS', ratingHint: 73, real: true, youth: false },
          { name: 'Christian Walton', pos: 'GK', age: 29, nat: 'ENG', ratingHint: 68, real: true, youth: false },
          { name: 'Dara O\'Shea', pos: 'CB', age: 25, nat: 'IRL', ratingHint: 73, real: true, youth: false },
          { name: 'Jacob Greaves', pos: 'CB', age: 24, nat: 'ENG', ratingHint: 71, real: true, youth: false },
          { name: 'Luke Woolfenden', pos: 'CB', age: 25, nat: 'ENG', ratingHint: 70, real: true, youth: false },
          { name: 'Axel Tuanzebe', pos: 'CB', age: 26, nat: 'ENG', ratingHint: 69, real: true, youth: false },
          { name: 'Leif Davis', pos: 'FB', age: 24, nat: 'ENG', ratingHint: 72, real: true, youth: false },
          { name: 'Harry Clarke', pos: 'FB', age: 23, nat: 'ENG', ratingHint: 69, real: true, youth: false },
          { name: 'Ben Johnson', pos: 'FB', age: 24, nat: 'ENG', ratingHint: 71, real: true, youth: false },
          { name: 'Kalvin Phillips', pos: 'DM', age: 28, nat: 'ENG', ratingHint: 75, real: true, youth: false },
          { name: 'Sam Morsy', pos: 'DM', age: 32, nat: 'EGY', ratingHint: 71, real: true, youth: false },
          { name: 'Massimo Luongo', pos: 'CM', age: 31, nat: 'AUS', ratingHint: 69, real: true, youth: false },
          { name: 'Jens Cajuste', pos: 'CM', age: 24, nat: 'SWE', ratingHint: 73, real: true, youth: false },
          { name: 'Omari Hutchinson', pos: 'AM', age: 20, nat: 'ENG', ratingHint: 73, real: true, youth: false },
          { name: 'Conor Chaplin', pos: 'AM', age: 27, nat: 'ENG', ratingHint: 70, real: true, youth: false },
          { name: 'Wes Burns', pos: 'WG', age: 29, nat: 'WAL', ratingHint: 70, real: true, youth: false },
          { name: 'Jack Clarke', pos: 'WG', age: 23, nat: 'ENG', ratingHint: 72, real: true, youth: false },
          { name: 'Liam Delap', pos: 'ST', age: 21, nat: 'ENG', ratingHint: 75, real: true, youth: false },
          { name: 'George Hirst', pos: 'ST', age: 25, nat: 'ENG', ratingHint: 69, real: true, youth: false },
          { name: 'Marcus Harness', pos: 'WG', age: 27, nat: 'ENG', ratingHint: 68, real: false, youth: false },
          { name: 'Cory Ashworth', pos: 'FB', age: 18, nat: 'ENG', ratingHint: 57, real: false, youth: true },
          { name: 'Daniel Voss', pos: 'AM', age: 17, nat: 'GER', ratingHint: 58, real: false, youth: true }
        ]
      },

      /* ===================== Southampton ===================== */
      {
        name: 'Southampton', short: 'SOU', city: 'Southampton',
        color1: '#d71920', color2: '#ffffff', rep: 55,
        squad: [
          { name: 'Aaron Ramsdale', pos: 'GK', age: 26, nat: 'ENG', ratingHint: 77, real: true, youth: false },
          { name: 'Alex McCarthy', pos: 'GK', age: 34, nat: 'ENG', ratingHint: 67, real: true, youth: false },
          { name: 'Jan Bednarek', pos: 'CB', age: 28, nat: 'POL', ratingHint: 73, real: true, youth: false },
          { name: 'Taylor Harwood-Bellis', pos: 'CB', age: 22, nat: 'ENG', ratingHint: 72, real: true, youth: false },
          { name: 'Jack Stephens', pos: 'CB', age: 30, nat: 'ENG', ratingHint: 70, real: true, youth: false },
          { name: 'Kyle Walker-Peters', pos: 'FB', age: 27, nat: 'ENG', ratingHint: 74, real: true, youth: false },
          { name: 'Charlie Taylor', pos: 'FB', age: 30, nat: 'ENG', ratingHint: 70, real: true, youth: false },
          { name: 'Yukinari Sugawara', pos: 'FB', age: 24, nat: 'JPN', ratingHint: 71, real: true, youth: false },
          { name: 'Flynn Downes', pos: 'DM', age: 25, nat: 'ENG', ratingHint: 72, real: true, youth: false },
          { name: 'Will Smallbone', pos: 'CM', age: 24, nat: 'IRL', ratingHint: 70, real: true, youth: false },
          { name: 'Mateus Fernandes', pos: 'CM', age: 20, nat: 'POR', ratingHint: 72, real: true, youth: false },
          { name: 'Joe Aribo', pos: 'CM', age: 28, nat: 'NGA', ratingHint: 72, real: true, youth: false },
          { name: 'Adam Lallana', pos: 'AM', age: 36, nat: 'ENG', ratingHint: 69, real: true, youth: false },
          { name: 'Tyler Dibling', pos: 'AM', age: 18, nat: 'ENG', ratingHint: 71, real: true, youth: true },
          { name: 'Kamaldeen Sulemana', pos: 'WG', age: 22, nat: 'GHA', ratingHint: 73, real: true, youth: false },
          { name: 'Ryan Fraser', pos: 'WG', age: 30, nat: 'SCO', ratingHint: 69, real: true, youth: false },
          { name: 'Cameron Archer', pos: 'ST', age: 22, nat: 'ENG', ratingHint: 71, real: false, youth: false },
          { name: 'Paul Onuachu', pos: 'ST', age: 30, nat: 'NGA', ratingHint: 71, real: true, youth: false },
          { name: 'Ben Brereton Diaz', pos: 'ST', age: 25, nat: 'CHI', ratingHint: 71, real: true, youth: false },
          { name: 'Samuel Edozie', pos: 'WG', age: 21, nat: 'ENG', ratingHint: 69, real: true, youth: false },
          { name: 'Lewis Payne', pos: 'AM', age: 18, nat: 'ENG', ratingHint: 58, real: false, youth: true },
          { name: 'Joshua Stride', pos: 'CB', age: 17, nat: 'ENG', ratingHint: 56, real: false, youth: true }
        ]
      }

    ]
  });
})();
