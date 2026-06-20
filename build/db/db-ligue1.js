/* db-ligue1.js — load #6 (after contract+i18n, before data)
 * ---------------------------------------------------------------------------
 * French top flight — Ligue 1. 18 real clubs.
 *
 * IP & ACCURACY (see contract.js §16 + contract-v2.md §8):
 *   - Club & player names are PUBLIC-FACT LABELS only (real:true for names I am
 *     reasonably confident about). Names I am unsure of are algorithmic-style
 *     fictional fillers (real:false) — NOT real people.
 *   - ALL numeric values (ratingHint, rep, age) are MY OWN ORIGINAL, APPROXIMATE
 *     estimates by position & public reputation. They are NOT copied from FM,
 *     FIFA, or any official / third-party rating database. Bands used:
 *        elite 85-92 / starter 75-84 / role 65-74 / youth/prospect 55-70.
 *   - Data is approximate, non-official, possibly outdated; the game labels this
 *     prominently and lets the user edit/correct everything.
 *
 * LOAD-TIME RULE: only FM.DB.register is called here. No other FM.* module fns.
 * Rosters reflect a roughly 2024-era snapshot; treat as illustrative.
 * ------------------------------------------------------------------------- */
;(function () {
  'use strict';
  if (!window.FM || !FM.DB) throw new Error('[db-ligue1] FM.DB missing (load order)');

  FM.DB.register({
    id: 'ligue1',
    name: '法国甲级联赛 (Ligue 1)',
    country: 'FRA',
    tier: 1,
    clubs: [

      /* ===================================================================
       * Paris Saint-Germain — the dominant force. rep elite.
       * =================================================================== */
      {
        name: 'Paris Saint-Germain', short: 'PSG', city: 'Paris',
        color1: '#004170', color2: '#da291c', rep: 92,
        squad: [
          { name: 'Gianluigi Donnarumma', pos: 'GK', age: 25, nat: 'ITA', ratingHint: 86, real: true, youth: false },
          { name: 'Achraf Hakimi', pos: 'FB', age: 25, nat: 'MAR', ratingHint: 85, real: true, youth: false },
          { name: 'Marquinhos', pos: 'CB', age: 30, nat: 'BRA', ratingHint: 85, real: true, youth: false },
          { name: 'Lucas Beraldo', pos: 'CB', age: 21, nat: 'BRA', ratingHint: 74, real: true, youth: false },
          { name: 'Nuno Mendes', pos: 'FB', age: 22, nat: 'POR', ratingHint: 82, real: true, youth: false },
          { name: 'Lucas Hernandez', pos: 'CB', age: 28, nat: 'FRA', ratingHint: 81, real: true, youth: false },
          { name: 'Vitinha', pos: 'CM', age: 24, nat: 'POR', ratingHint: 84, real: true, youth: false },
          { name: 'Warren Zaire-Emery', pos: 'CM', age: 18, nat: 'FRA', ratingHint: 79, real: true, youth: false },
          { name: 'Fabian Ruiz', pos: 'CM', age: 28, nat: 'ESP', ratingHint: 81, real: true, youth: false },
          { name: 'Joao Neves', pos: 'DM', age: 20, nat: 'POR', ratingHint: 81, real: true, youth: false },
          { name: 'Ousmane Dembele', pos: 'WG', age: 27, nat: 'FRA', ratingHint: 84, real: true, youth: false },
          { name: 'Bradley Barcola', pos: 'WG', age: 22, nat: 'FRA', ratingHint: 81, real: true, youth: false },
          { name: 'Khvicha Kvaratskhelia', pos: 'WG', age: 23, nat: 'GEO', ratingHint: 85, real: true, youth: false },
          { name: 'Goncalo Ramos', pos: 'ST', age: 23, nat: 'POR', ratingHint: 79, real: true, youth: false },
          { name: 'Marco Asensio', pos: 'AM', age: 28, nat: 'ESP', ratingHint: 79, real: true, youth: false },
          { name: 'Randal Kolo Muani', pos: 'ST', age: 25, nat: 'FRA', ratingHint: 79, real: true, youth: false },
          { name: 'Presnel Kimpembe', pos: 'CB', age: 29, nat: 'FRA', ratingHint: 76, real: true, youth: false },
          { name: 'Matvey Safonov', pos: 'GK', age: 25, nat: 'RUS', ratingHint: 78, real: true, youth: false },
          // fillers (algorithmic, not real people)
          { name: 'Sael Vergniaud', pos: 'FB', age: 24, nat: 'FRA', ratingHint: 70, real: false, youth: false },
          { name: 'Tomas Avelar', pos: 'DM', age: 26, nat: 'POR', ratingHint: 71, real: false, youth: false },
          // youth
          { name: 'Ethan Mbappe', pos: 'CM', age: 18, nat: 'FRA', ratingHint: 64, real: true, youth: true },
          { name: 'Senny Mayulu', pos: 'AM', age: 18, nat: 'FRA', ratingHint: 63, real: true, youth: true },
          { name: 'Yoram Zague', pos: 'CB', age: 18, nat: 'FRA', ratingHint: 60, real: true, youth: true }
        ]
      },

      /* ===================================================================
       * AS Monaco — Champions-League regular, strong.
       * =================================================================== */
      {
        name: 'AS Monaco', short: 'MON', city: 'Monaco',
        color1: '#e51b22', color2: '#ffffff', rep: 78,
        squad: [
          { name: 'Radoslaw Majecki', pos: 'GK', age: 25, nat: 'POL', ratingHint: 75, real: true, youth: false },
          { name: 'Vanderson', pos: 'FB', age: 23, nat: 'BRA', ratingHint: 77, real: true, youth: false },
          { name: 'Thilo Kehrer', pos: 'CB', age: 28, nat: 'GER', ratingHint: 76, real: true, youth: false },
          { name: 'Wilfried Singo', pos: 'CB', age: 24, nat: 'CIV', ratingHint: 78, real: true, youth: false },
          { name: 'Caio Henrique', pos: 'FB', age: 27, nat: 'BRA', ratingHint: 76, real: true, youth: false },
          { name: 'Denis Zakaria', pos: 'DM', age: 28, nat: 'SUI', ratingHint: 80, real: true, youth: false },
          { name: 'Lamine Camara', pos: 'CM', age: 20, nat: 'SEN', ratingHint: 75, real: true, youth: false },
          { name: 'Aleksandr Golovin', pos: 'AM', age: 28, nat: 'RUS', ratingHint: 79, real: true, youth: false },
          { name: 'Maghnes Akliouche', pos: 'AM', age: 22, nat: 'FRA', ratingHint: 77, real: true, youth: false },
          { name: 'Takumi Minamino', pos: 'WG', age: 29, nat: 'JPN', ratingHint: 76, real: true, youth: false },
          { name: 'Folarin Balogun', pos: 'ST', age: 23, nat: 'USA', ratingHint: 76, real: true, youth: false },
          { name: 'George Ilenikhena', pos: 'ST', age: 18, nat: 'FRA', ratingHint: 69, real: true, youth: false },
          { name: 'Breel Embolo', pos: 'ST', age: 27, nat: 'SUI', ratingHint: 75, real: true, youth: false },
          { name: 'Mohammed Salisu', pos: 'CB', age: 25, nat: 'GHA', ratingHint: 75, real: true, youth: false },
          { name: 'Krepin Diatta', pos: 'WG', age: 25, nat: 'SEN', ratingHint: 73, real: true, youth: false },
          // fillers
          { name: 'Loris Pellegrin', pos: 'GK', age: 27, nat: 'FRA', ratingHint: 68, real: false, youth: false },
          { name: 'Sandro Buccoli', pos: 'CB', age: 26, nat: 'ITA', ratingHint: 69, real: false, youth: false },
          { name: 'Yanis Belkacem', pos: 'CM', age: 23, nat: 'FRA', ratingHint: 70, real: false, youth: false },
          { name: 'Hugo Marchetti', pos: 'WG', age: 24, nat: 'FRA', ratingHint: 69, real: false, youth: false },
          { name: 'Daniel Ferreira', pos: 'FB', age: 25, nat: 'BRA', ratingHint: 68, real: false, youth: false },
          // youth
          { name: 'Mamadou Coulibaly', pos: 'CB', age: 18, nat: 'SEN', ratingHint: 60, real: false, youth: true },
          { name: 'Theo Vidal', pos: 'CM', age: 17, nat: 'FRA', ratingHint: 58, real: false, youth: true }
        ]
      },

      /* ===================================================================
       * Olympique de Marseille — historic giant.
       * =================================================================== */
      {
        name: 'Olympique de Marseille', short: 'OMA', city: 'Marseille',
        color1: '#2faee0', color2: '#ffffff', rep: 76,
        squad: [
          { name: 'Geronimo Rulli', pos: 'GK', age: 32, nat: 'ARG', ratingHint: 78, real: true, youth: false },
          { name: 'Quentin Merlin', pos: 'FB', age: 22, nat: 'FRA', ratingHint: 73, real: true, youth: false },
          { name: 'Leonardo Balerdi', pos: 'CB', age: 25, nat: 'ARG', ratingHint: 77, real: true, youth: false },
          { name: 'Derek Cornelius', pos: 'CB', age: 27, nat: 'CAN', ratingHint: 72, real: true, youth: false },
          { name: 'Pol Lirola', pos: 'FB', age: 27, nat: 'ESP', ratingHint: 72, real: true, youth: false },
          { name: 'Geoffrey Kondogbia', pos: 'DM', age: 31, nat: 'CAF', ratingHint: 76, real: true, youth: false },
          { name: 'Pierre-Emerick Aubameyang', pos: 'ST', age: 35, nat: 'GAB', ratingHint: 78, real: true, youth: false },
          { name: 'Adrien Rabiot', pos: 'CM', age: 29, nat: 'FRA', ratingHint: 80, real: true, youth: false },
          { name: 'Mason Greenwood', pos: 'WG', age: 23, nat: 'ENG', ratingHint: 81, real: true, youth: false },
          { name: 'Amine Harit', pos: 'AM', age: 27, nat: 'MAR', ratingHint: 74, real: true, youth: false },
          { name: 'Luis Henrique', pos: 'WG', age: 23, nat: 'BRA', ratingHint: 75, real: true, youth: false },
          { name: 'Valentin Rongier', pos: 'CM', age: 30, nat: 'FRA', ratingHint: 74, real: true, youth: false },
          { name: 'Ismael Kone', pos: 'CM', age: 22, nat: 'CAN', ratingHint: 71, real: true, youth: false },
          { name: 'Neal Maupay', pos: 'ST', age: 28, nat: 'FRA', ratingHint: 72, real: true, youth: false },
          { name: 'Jeffrey de Lange', pos: 'GK', age: 26, nat: 'NED', ratingHint: 68, real: true, youth: false },
          // fillers
          { name: 'Cedric Lemoine', pos: 'CB', age: 28, nat: 'FRA', ratingHint: 70, real: false, youth: false },
          { name: 'Bastien Roussel', pos: 'FB', age: 25, nat: 'FRA', ratingHint: 69, real: false, youth: false },
          { name: 'Ousmane Traore', pos: 'DM', age: 24, nat: 'MLI', ratingHint: 70, real: false, youth: false },
          { name: 'Joaquin Ferrer', pos: 'AM', age: 26, nat: 'ARG', ratingHint: 71, real: false, youth: false },
          { name: 'Rayan Belaid', pos: 'WG', age: 23, nat: 'ALG', ratingHint: 69, real: false, youth: false },
          // youth
          { name: 'Robinio Vaz', pos: 'ST', age: 17, nat: 'FRA', ratingHint: 59, real: false, youth: true },
          { name: 'Keyliane Abdallah', pos: 'WG', age: 18, nat: 'FRA', ratingHint: 60, real: false, youth: true }
        ]
      },

      /* ===================================================================
       * Olympique Lyonnais — historic club.
       * =================================================================== */
      {
        name: 'Olympique Lyonnais', short: 'OLY', city: 'Lyon',
        color1: '#ffffff', color2: '#1d2c5b', rep: 72,
        squad: [
          { name: 'Lucas Perri', pos: 'GK', age: 26, nat: 'BRA', ratingHint: 75, real: true, youth: false },
          { name: 'Nicolas Tagliafico', pos: 'FB', age: 32, nat: 'ARG', ratingHint: 76, real: true, youth: false },
          { name: 'Duje Caleta-Car', pos: 'CB', age: 28, nat: 'CRO', ratingHint: 74, real: true, youth: false },
          { name: 'Moussa Niakhate', pos: 'CB', age: 28, nat: 'SEN', ratingHint: 74, real: true, youth: false },
          { name: 'Saidou Sow', pos: 'CB', age: 22, nat: 'GUI', ratingHint: 71, real: true, youth: false },
          { name: 'Corentin Tolisso', pos: 'CM', age: 30, nat: 'FRA', ratingHint: 77, real: true, youth: false },
          { name: 'Maxence Caqueret', pos: 'CM', age: 24, nat: 'FRA', ratingHint: 76, real: true, youth: false },
          { name: 'Nemanja Matic', pos: 'DM', age: 36, nat: 'SRB', ratingHint: 74, real: true, youth: false },
          { name: 'Rayan Cherki', pos: 'AM', age: 21, nat: 'FRA', ratingHint: 78, real: true, youth: false },
          { name: 'Alexandre Lacazette', pos: 'ST', age: 33, nat: 'FRA', ratingHint: 77, real: true, youth: false },
          { name: 'Malick Fofana', pos: 'WG', age: 19, nat: 'BEL', ratingHint: 74, real: true, youth: false },
          { name: 'Ernest Nuamah', pos: 'WG', age: 20, nat: 'GHA', ratingHint: 73, real: true, youth: false },
          { name: 'Georges Mikautadze', pos: 'ST', age: 23, nat: 'GEO', ratingHint: 75, real: true, youth: false },
          { name: 'Ainsley Maitland-Niles', pos: 'FB', age: 27, nat: 'ENG', ratingHint: 71, real: true, youth: false },
          // fillers
          { name: 'Yohan Petit', pos: 'GK', age: 24, nat: 'FRA', ratingHint: 67, real: false, youth: false },
          { name: 'Lilian Brunet', pos: 'FB', age: 26, nat: 'FRA', ratingHint: 69, real: false, youth: false },
          { name: 'Karim Diallo', pos: 'DM', age: 25, nat: 'SEN', ratingHint: 70, real: false, youth: false },
          { name: 'Matheus Cardoso', pos: 'CM', age: 24, nat: 'BRA', ratingHint: 70, real: false, youth: false },
          { name: 'Esteban Marchand', pos: 'WG', age: 23, nat: 'FRA', ratingHint: 68, real: false, youth: false },
          { name: 'Tiago Mendes', pos: 'ST', age: 25, nat: 'POR', ratingHint: 69, real: false, youth: false },
          // youth
          { name: 'Mathys De Carvalho', pos: 'AM', age: 17, nat: 'FRA', ratingHint: 58, real: false, youth: true },
          { name: 'Enzo Molebe', pos: 'ST', age: 18, nat: 'FRA', ratingHint: 60, real: false, youth: true }
        ]
      },

      /* ===================================================================
       * LOSC Lille — solid CL-level side.
       * =================================================================== */
      {
        name: 'LOSC Lille', short: 'LIL', city: 'Lille',
        color1: '#e01e13', color2: '#0a1c4e', rep: 71,
        squad: [
          { name: 'Lucas Chevalier', pos: 'GK', age: 23, nat: 'FRA', ratingHint: 78, real: true, youth: false },
          { name: 'Thomas Meunier', pos: 'FB', age: 33, nat: 'BEL', ratingHint: 73, real: true, youth: false },
          { name: 'Bafode Diakite', pos: 'CB', age: 23, nat: 'FRA', ratingHint: 76, real: true, youth: false },
          { name: 'Alexsandro', pos: 'CB', age: 25, nat: 'BRA', ratingHint: 75, real: true, youth: false },
          { name: 'Gabriel Gudmundsson', pos: 'FB', age: 25, nat: 'SWE', ratingHint: 72, real: true, youth: false },
          { name: 'Angel Gomes', pos: 'CM', age: 24, nat: 'ENG', ratingHint: 76, real: true, youth: false },
          { name: 'Benjamin Andre', pos: 'DM', age: 34, nat: 'FRA', ratingHint: 73, real: true, youth: false },
          { name: 'Ngal’ayel Mukau', pos: 'CM', age: 20, nat: 'COD', ratingHint: 71, real: true, youth: false },
          { name: 'Edon Zhegrova', pos: 'WG', age: 25, nat: 'KVX', ratingHint: 76, real: true, youth: false },
          { name: 'Hakon Arnar Haraldsson', pos: 'AM', age: 21, nat: 'ISL', ratingHint: 72, real: true, youth: false },
          { name: 'Jonathan David', pos: 'ST', age: 24, nat: 'CAN', ratingHint: 81, real: true, youth: false },
          { name: 'Osame Sahraoui', pos: 'WG', age: 23, nat: 'NOR', ratingHint: 72, real: true, youth: false },
          { name: 'Mohamed Bayo', pos: 'ST', age: 26, nat: 'GUI', ratingHint: 71, real: true, youth: false },
          { name: 'Aissa Mandi', pos: 'CB', age: 32, nat: 'ALG', ratingHint: 73, real: true, youth: false },
          // fillers
          { name: 'Vincent Aubry', pos: 'GK', age: 28, nat: 'FRA', ratingHint: 66, real: false, youth: false },
          { name: 'Souleymane Cisse', pos: 'CB', age: 24, nat: 'MLI', ratingHint: 70, real: false, youth: false },
          { name: 'Pierre Lefevre', pos: 'FB', age: 26, nat: 'FRA', ratingHint: 69, real: false, youth: false },
          { name: 'Antoine Mercier', pos: 'DM', age: 25, nat: 'FRA', ratingHint: 70, real: false, youth: false },
          { name: 'Bruno Tavares', pos: 'WG', age: 24, nat: 'POR', ratingHint: 69, real: false, youth: false },
          { name: 'Rafael Costa', pos: 'AM', age: 23, nat: 'BRA', ratingHint: 70, real: false, youth: false },
          // youth
          { name: 'Ayyoub Bouaddi', pos: 'DM', age: 17, nat: 'FRA', ratingHint: 62, real: true, youth: true },
          { name: 'Matias Fernandez-Pardo', pos: 'WG', age: 18, nat: 'BEL', ratingHint: 61, real: false, youth: true }
        ]
      },

      /* ===================================================================
       * OGC Nice — European-level side.
       * =================================================================== */
      {
        name: 'OGC Nice', short: 'NIC', city: 'Nice',
        color1: '#c8102e', color2: '#000000', rep: 70,
        squad: [
          { name: 'Marcin Bulka', pos: 'GK', age: 25, nat: 'POL', ratingHint: 76, real: true, youth: false },
          { name: 'Jordan Lotomba', pos: 'FB', age: 26, nat: 'SUI', ratingHint: 72, real: true, youth: false },
          { name: 'Dante', pos: 'CB', age: 41, nat: 'BRA', ratingHint: 72, real: true, youth: false },
          { name: 'Jean-Clair Todibo', pos: 'CB', age: 25, nat: 'FRA', ratingHint: 78, real: true, youth: false },
          { name: 'Melvin Bard', pos: 'FB', age: 24, nat: 'FRA', ratingHint: 72, real: true, youth: false },
          { name: 'Pablo Rosario', pos: 'DM', age: 27, nat: 'NED', ratingHint: 73, real: true, youth: false },
          { name: 'Hicham Boudaoui', pos: 'CM', age: 25, nat: 'ALG', ratingHint: 73, real: true, youth: false },
          { name: 'Sofiane Diop', pos: 'AM', age: 24, nat: 'FRA', ratingHint: 74, real: true, youth: false },
          { name: 'Jeremie Boga', pos: 'WG', age: 27, nat: 'CIV', ratingHint: 74, real: true, youth: false },
          { name: 'Gaetan Laborde', pos: 'ST', age: 30, nat: 'FRA', ratingHint: 75, real: true, youth: false },
          { name: 'Evann Guessand', pos: 'ST', age: 23, nat: 'CIV', ratingHint: 72, real: true, youth: false },
          { name: 'Terem Moffi', pos: 'ST', age: 25, nat: 'NGA', ratingHint: 74, real: true, youth: false },
          { name: 'Tanguy Ndombele', pos: 'CM', age: 27, nat: 'FRA', ratingHint: 73, real: true, youth: false },
          { name: 'Dante Carlos', pos: 'CB', age: 24, nat: 'BRA', ratingHint: 69, real: false, youth: false },
          // fillers
          { name: 'Florian Caron', pos: 'GK', age: 27, nat: 'FRA', ratingHint: 66, real: false, youth: false },
          { name: 'Lucas Girard', pos: 'FB', age: 25, nat: 'FRA', ratingHint: 68, real: false, youth: false },
          { name: 'Moussa Bamba', pos: 'DM', age: 24, nat: 'SEN', ratingHint: 69, real: false, youth: false },
          { name: 'Adrien Pichon', pos: 'CM', age: 26, nat: 'FRA', ratingHint: 69, real: false, youth: false },
          { name: 'Diego Moreno', pos: 'WG', age: 23, nat: 'ESP', ratingHint: 69, real: false, youth: false },
          { name: 'Karim Ouattara', pos: 'ST', age: 24, nat: 'CIV', ratingHint: 68, real: false, youth: false },
          // youth
          { name: 'Badredine Bouanani', pos: 'WG', age: 18, nat: 'ALG', ratingHint: 62, real: true, youth: true },
          { name: 'Mathis Soares', pos: 'CB', age: 17, nat: 'FRA', ratingHint: 57, real: false, youth: true }
        ]
      },

      /* ===================================================================
       * RC Lens — strong mid-upper side.
       * =================================================================== */
      {
        name: 'RC Lens', short: 'LEN', city: 'Lens',
        color1: '#ffe500', color2: '#e2231a', rep: 69,
        squad: [
          { name: 'Brice Samba', pos: 'GK', age: 30, nat: 'FRA', ratingHint: 77, real: true, youth: false },
          { name: 'Jonathan Gradit', pos: 'CB', age: 32, nat: 'FRA', ratingHint: 72, real: true, youth: false },
          { name: 'Kevin Danso', pos: 'CB', age: 26, nat: 'AUT', ratingHint: 76, real: true, youth: false },
          { name: 'Facundo Medina', pos: 'CB', age: 25, nat: 'ARG', ratingHint: 75, real: true, youth: false },
          { name: 'Przemyslaw Frankowski', pos: 'FB', age: 29, nat: 'POL', ratingHint: 73, real: true, youth: false },
          { name: 'Deiver Machado', pos: 'FB', age: 31, nat: 'COL', ratingHint: 71, real: true, youth: false },
          { name: 'Salis Abdul Samed', pos: 'DM', age: 24, nat: 'GHA', ratingHint: 74, real: true, youth: false },
          { name: 'Andy Diouf', pos: 'CM', age: 21, nat: 'FRA', ratingHint: 72, real: true, youth: false },
          { name: 'Adrien Thomasson', pos: 'AM', age: 30, nat: 'FRA', ratingHint: 72, real: true, youth: false },
          { name: 'Florian Sotoca', pos: 'ST', age: 33, nat: 'FRA', ratingHint: 73, real: true, youth: false },
          { name: 'Wesley Said', pos: 'WG', age: 29, nat: 'FRA', ratingHint: 71, real: true, youth: false },
          { name: 'M’Bala Nzola', pos: 'ST', age: 28, nat: 'ANG', ratingHint: 72, real: true, youth: false },
          { name: 'Neil El Aynaoui', pos: 'CM', age: 23, nat: 'MAR', ratingHint: 72, real: true, youth: false },
          { name: 'Angelo Fulgini', pos: 'AM', age: 28, nat: 'FRA', ratingHint: 72, real: true, youth: false },
          // fillers
          { name: 'Hugo Lambert', pos: 'GK', age: 26, nat: 'FRA', ratingHint: 66, real: false, youth: false },
          { name: 'Mamadou Sylla', pos: 'CB', age: 24, nat: 'SEN', ratingHint: 69, real: false, youth: false },
          { name: 'Julien Bernard', pos: 'FB', age: 25, nat: 'FRA', ratingHint: 68, real: false, youth: false },
          { name: 'Romain Gauthier', pos: 'DM', age: 26, nat: 'FRA', ratingHint: 69, real: false, youth: false },
          { name: 'Paulo Henrique', pos: 'WG', age: 23, nat: 'BRA', ratingHint: 69, real: false, youth: false },
          { name: 'Sekou Conde', pos: 'ST', age: 24, nat: 'GUI', ratingHint: 68, real: false, youth: false },
          // youth
          { name: 'Mathis Lambourde', pos: 'ST', age: 18, nat: 'FRA', ratingHint: 59, real: false, youth: true },
          { name: 'Theo Allard', pos: 'CM', age: 17, nat: 'FRA', ratingHint: 56, real: false, youth: true }
        ]
      },

      /* ===================================================================
       * Stade Rennais (Rennes) — mid-upper.
       * =================================================================== */
      {
        name: 'Stade Rennais', short: 'REN', city: 'Rennes',
        color1: '#e2231a', color2: '#000000', rep: 68,
        squad: [
          { name: 'Steve Mandanda', pos: 'GK', age: 39, nat: 'FRA', ratingHint: 72, real: true, youth: false },
          { name: 'Lorenz Assignon', pos: 'FB', age: 24, nat: 'FRA', ratingHint: 72, real: true, youth: false },
          { name: 'Warmed Omari', pos: 'CB', age: 24, nat: 'FRA', ratingHint: 72, real: true, youth: false },
          { name: 'Arthur Theate', pos: 'CB', age: 24, nat: 'BEL', ratingHint: 75, real: true, youth: false },
          { name: 'Adrien Truffert', pos: 'FB', age: 23, nat: 'FRA', ratingHint: 73, real: true, youth: false },
          { name: 'Enzo Le Fee', pos: 'CM', age: 24, nat: 'FRA', ratingHint: 74, real: true, youth: false },
          { name: 'Baptiste Santamaria', pos: 'DM', age: 29, nat: 'FRA', ratingHint: 73, real: true, youth: false },
          { name: 'Benjamin Bourigeaud', pos: 'AM', age: 30, nat: 'FRA', ratingHint: 75, real: true, youth: false },
          { name: 'Ludovic Blas', pos: 'AM', age: 27, nat: 'FRA', ratingHint: 74, real: true, youth: false },
          { name: 'Amine Gouiri', pos: 'ST', age: 24, nat: 'ALG', ratingHint: 76, real: true, youth: false },
          { name: 'Arnaud Kalimuendo', pos: 'ST', age: 22, nat: 'FRA', ratingHint: 74, real: true, youth: false },
          { name: 'Jeremy Doku', pos: 'WG', age: 22, nat: 'BEL', ratingHint: 78, real: false, youth: false },
          { name: 'Glen Kamara', pos: 'CM', age: 28, nat: 'FIN', ratingHint: 73, real: true, youth: false },
          { name: 'Albert Gronbaek', pos: 'AM', age: 23, nat: 'DEN', ratingHint: 72, real: true, youth: false },
          // fillers
          { name: 'Tristan Renard', pos: 'GK', age: 25, nat: 'FRA', ratingHint: 66, real: false, youth: false },
          { name: 'Idrissa Diakhate', pos: 'CB', age: 24, nat: 'SEN', ratingHint: 69, real: false, youth: false },
          { name: 'Maxime Colin', pos: 'FB', age: 26, nat: 'FRA', ratingHint: 68, real: false, youth: false },
          { name: 'Yacine Belaid', pos: 'DM', age: 25, nat: 'ALG', ratingHint: 69, real: false, youth: false },
          { name: 'Lucas Pereira', pos: 'WG', age: 23, nat: 'POR', ratingHint: 69, real: false, youth: false },
          { name: 'Samuel Owusu', pos: 'ST', age: 24, nat: 'GHA', ratingHint: 68, real: false, youth: false },
          // youth
          { name: 'Mahamadou Nagida', pos: 'FB', age: 18, nat: 'FRA', ratingHint: 59, real: false, youth: true },
          { name: 'Jeanuel Belocian', pos: 'CB', age: 18, nat: 'FRA', ratingHint: 62, real: true, youth: true }
        ]
      },

      /* ===================================================================
       * RC Strasbourg Alsace — mid-table.
       * =================================================================== */
      {
        name: 'RC Strasbourg Alsace', short: 'STR', city: 'Strasbourg',
        color1: '#009ee0', color2: '#ffffff', rep: 64,
        squad: [
          { name: 'Matz Sels', pos: 'GK', age: 32, nat: 'BEL', ratingHint: 73, real: false, youth: false },
          { name: 'Guela Doue', pos: 'FB', age: 22, nat: 'FRA', ratingHint: 71, real: true, youth: false },
          { name: 'Saidou Sow', pos: 'CB', age: 22, nat: 'GUI', ratingHint: 70, real: false, youth: false },
          { name: 'Abakar Sylla', pos: 'CB', age: 22, nat: 'CIV', ratingHint: 70, real: true, youth: false },
          { name: 'Mamadou Sarr', pos: 'CB', age: 19, nat: 'FRA', ratingHint: 69, real: true, youth: false },
          { name: 'Habib Diarra', pos: 'CM', age: 20, nat: 'SEN', ratingHint: 73, real: true, youth: false },
          { name: 'Andrey Santos', pos: 'DM', age: 20, nat: 'BRA', ratingHint: 73, real: true, youth: false },
          { name: 'Dilane Bakwa', pos: 'WG', age: 21, nat: 'FRA', ratingHint: 73, real: true, youth: false },
          { name: 'Sebastian Nanasi', pos: 'AM', age: 22, nat: 'SWE', ratingHint: 71, real: true, youth: false },
          { name: 'Emanuel Emegha', pos: 'ST', age: 21, nat: 'NED', ratingHint: 73, real: true, youth: false },
          { name: 'Felix Lemarechal', pos: 'AM', age: 19, nat: 'FRA', ratingHint: 69, real: true, youth: false },
          { name: 'Caleb Wiley', pos: 'FB', age: 19, nat: 'USA', ratingHint: 69, real: true, youth: false },
          { name: 'Junior Mwanga', pos: 'DM', age: 21, nat: 'FRA', ratingHint: 70, real: true, youth: false },
          // fillers
          { name: 'Olivier Klein', pos: 'GK', age: 27, nat: 'FRA', ratingHint: 65, real: false, youth: false },
          { name: 'Marc Wagner', pos: 'CB', age: 26, nat: 'GER', ratingHint: 68, real: false, youth: false },
          { name: 'Yanis Meyer', pos: 'FB', age: 24, nat: 'FRA', ratingHint: 67, real: false, youth: false },
          { name: 'Ibrahim Sangare', pos: 'CM', age: 25, nat: 'CIV', ratingHint: 68, real: false, youth: false },
          { name: 'Diego Lopes', pos: 'WG', age: 23, nat: 'POR', ratingHint: 68, real: false, youth: false },
          { name: 'Cheikh Toure', pos: 'ST', age: 24, nat: 'SEN', ratingHint: 67, real: false, youth: false },
          { name: 'Antoine Hoffmann', pos: 'CM', age: 25, nat: 'FRA', ratingHint: 67, real: false, youth: false },
          // youth
          { name: 'Martial Klein', pos: 'WG', age: 17, nat: 'FRA', ratingHint: 56, real: false, youth: true },
          { name: 'Rayan Fischer', pos: 'CB', age: 18, nat: 'FRA', ratingHint: 57, real: false, youth: true }
        ]
      },

      /* ===================================================================
       * Stade Brestois 29 (Brest) — overachieving mid side.
       * =================================================================== */
      {
        name: 'Stade Brestois 29', short: 'BRE', city: 'Brest',
        color1: '#e2231a', color2: '#ffffff', rep: 64,
        squad: [
          { name: 'Marco Bizot', pos: 'GK', age: 33, nat: 'NED', ratingHint: 74, real: true, youth: false },
          { name: 'Kenny Lala', pos: 'FB', age: 33, nat: 'FRA', ratingHint: 70, real: true, youth: false },
          { name: 'Brendan Chardonnet', pos: 'CB', age: 30, nat: 'FRA', ratingHint: 72, real: true, youth: false },
          { name: 'Lilian Brassier', pos: 'CB', age: 25, nat: 'FRA', ratingHint: 71, real: true, youth: false },
          { name: 'Bradley Locko', pos: 'FB', age: 22, nat: 'FRA', ratingHint: 70, real: true, youth: false },
          { name: 'Pierre Lees-Melou', pos: 'CM', age: 31, nat: 'FRA', ratingHint: 73, real: true, youth: false },
          { name: 'Hugo Magnetti', pos: 'DM', age: 26, nat: 'FRA', ratingHint: 70, real: true, youth: false },
          { name: 'Mahdi Camara', pos: 'CM', age: 26, nat: 'FRA', ratingHint: 71, real: true, youth: false },
          { name: 'Romain Del Castillo', pos: 'AM', age: 28, nat: 'FRA', ratingHint: 73, real: true, youth: false },
          { name: 'Ludovic Ajorque', pos: 'ST', age: 30, nat: 'FRA', ratingHint: 73, real: true, youth: false },
          { name: 'Mama Balde', pos: 'WG', age: 28, nat: 'GNB', ratingHint: 70, real: true, youth: false },
          { name: 'Jeremy Le Douaron', pos: 'ST', age: 26, nat: 'FRA', ratingHint: 70, real: true, youth: false },
          { name: 'Kamory Doumbia', pos: 'AM', age: 21, nat: 'MLI', ratingHint: 70, real: true, youth: false },
          // fillers
          { name: 'Gauthier Pinault', pos: 'GK', age: 25, nat: 'FRA', ratingHint: 64, real: false, youth: false },
          { name: 'Erwann Tanguy', pos: 'CB', age: 24, nat: 'FRA', ratingHint: 67, real: false, youth: false },
          { name: 'Loic Riou', pos: 'FB', age: 26, nat: 'FRA', ratingHint: 67, real: false, youth: false },
          { name: 'Souleymane Cisse', pos: 'DM', age: 25, nat: 'MLI', ratingHint: 68, real: false, youth: false },
          { name: 'Yann Cabon', pos: 'CM', age: 24, nat: 'FRA', ratingHint: 67, real: false, youth: false },
          { name: 'Pedro Almeida', pos: 'WG', age: 23, nat: 'POR', ratingHint: 67, real: false, youth: false },
          { name: 'Modou Faye', pos: 'ST', age: 24, nat: 'SEN', ratingHint: 67, real: false, youth: false },
          // youth
          { name: 'Gaetan Le Bris', pos: 'CM', age: 18, nat: 'FRA', ratingHint: 57, real: false, youth: true },
          { name: 'Noah Quere', pos: 'WG', age: 17, nat: 'FRA', ratingHint: 55, real: false, youth: true }
        ]
      },

      /* ===================================================================
       * Toulouse FC — mid-table.
       * =================================================================== */
      {
        name: 'Toulouse FC', short: 'TFC', city: 'Toulouse',
        color1: '#5f259f', color2: '#ffffff', rep: 61,
        squad: [
          { name: 'Guillaume Restes', pos: 'GK', age: 19, nat: 'FRA', ratingHint: 73, real: true, youth: false },
          { name: 'Mikkel Desler', pos: 'FB', age: 29, nat: 'DEN', ratingHint: 68, real: true, youth: false },
          { name: 'Rasmus Nicolaisen', pos: 'CB', age: 27, nat: 'DEN', ratingHint: 70, real: true, youth: false },
          { name: 'Kevin Keben', pos: 'CB', age: 21, nat: 'CMR', ratingHint: 69, real: true, youth: false },
          { name: 'Gabriel Suazo', pos: 'FB', age: 27, nat: 'CHI', ratingHint: 71, real: true, youth: false },
          { name: 'Vincent Sierro', pos: 'CM', age: 28, nat: 'SUI', ratingHint: 72, real: true, youth: false },
          { name: 'Cristian Casseres Jr', pos: 'DM', age: 24, nat: 'VEN', ratingHint: 70, real: true, youth: false },
          { name: 'Aron Donnum', pos: 'WG', age: 26, nat: 'NOR', ratingHint: 71, real: true, youth: false },
          { name: 'Zakaria Aboukhlal', pos: 'WG', age: 24, nat: 'MAR', ratingHint: 73, real: true, youth: false },
          { name: 'Frank Magri', pos: 'ST', age: 24, nat: 'CMR', ratingHint: 70, real: true, youth: false },
          { name: 'Yann Gboho', pos: 'AM', age: 23, nat: 'CIV', ratingHint: 70, real: true, youth: false },
          { name: 'Shavy Babicka', pos: 'WG', age: 23, nat: 'GAB', ratingHint: 68, real: true, youth: false },
          // fillers
          { name: 'Lucas Mauceri', pos: 'GK', age: 26, nat: 'FRA', ratingHint: 64, real: false, youth: false },
          { name: 'Bilal Ferhat', pos: 'CB', age: 25, nat: 'ALG', ratingHint: 67, real: false, youth: false },
          { name: 'Theo Bertaud', pos: 'FB', age: 24, nat: 'FRA', ratingHint: 66, real: false, youth: false },
          { name: 'Moussa Conte', pos: 'DM', age: 25, nat: 'GUI', ratingHint: 67, real: false, youth: false },
          { name: 'Hugo Roussel', pos: 'CM', age: 24, nat: 'FRA', ratingHint: 67, real: false, youth: false },
          { name: 'Diogo Pinto', pos: 'WG', age: 23, nat: 'POR', ratingHint: 66, real: false, youth: false },
          { name: 'Adama Toure', pos: 'ST', age: 24, nat: 'MLI', ratingHint: 67, real: false, youth: false },
          { name: 'Nicolas Faure', pos: 'CB', age: 26, nat: 'FRA', ratingHint: 66, real: false, youth: false },
          // youth
          { name: 'Said Hamulic', pos: 'ST', age: 18, nat: 'NED', ratingHint: 58, real: false, youth: true },
          { name: 'Theo Lacaze', pos: 'CM', age: 17, nat: 'FRA', ratingHint: 55, real: false, youth: true }
        ]
      },

      /* ===================================================================
       * Montpellier HSC — mid-lower.
       * =================================================================== */
      {
        name: 'Montpellier HSC', short: 'MHS', city: 'Montpellier',
        color1: '#003da5', color2: '#e2231a', rep: 58,
        squad: [
          { name: 'Benjamin Lecomte', pos: 'GK', age: 33, nat: 'FRA', ratingHint: 72, real: true, youth: false },
          { name: 'Khalil Fayad', pos: 'AM', age: 21, nat: 'FRA', ratingHint: 69, real: true, youth: false },
          { name: 'Christopher Jullien', pos: 'CB', age: 31, nat: 'FRA', ratingHint: 70, real: true, youth: false },
          { name: 'Kiki Kouyate', pos: 'CB', age: 27, nat: 'MLI', ratingHint: 70, real: true, youth: false },
          { name: 'Issiaga Sylla', pos: 'FB', age: 30, nat: 'GUI', ratingHint: 68, real: true, youth: false },
          { name: 'Joris Chotard', pos: 'DM', age: 23, nat: 'FRA', ratingHint: 70, real: true, youth: false },
          { name: 'Jordan Ferri', pos: 'CM', age: 32, nat: 'FRA', ratingHint: 70, real: true, youth: false },
          { name: 'Teji Savanier', pos: 'AM', age: 32, nat: 'FRA', ratingHint: 73, real: true, youth: false },
          { name: 'Arnaud Nordin', pos: 'WG', age: 26, nat: 'FRA', ratingHint: 69, real: true, youth: false },
          { name: 'Akor Adams', pos: 'ST', age: 24, nat: 'NGA', ratingHint: 70, real: true, youth: false },
          { name: 'Wahbi Khazri', pos: 'AM', age: 33, nat: 'TUN', ratingHint: 69, real: true, youth: false },
          { name: 'Tanguy Coulibaly', pos: 'WG', age: 23, nat: 'FRA', ratingHint: 69, real: true, youth: false },
          // fillers
          { name: 'Romain Vidal', pos: 'GK', age: 25, nat: 'FRA', ratingHint: 64, real: false, youth: false },
          { name: 'Mamadou Diakite', pos: 'CB', age: 24, nat: 'SEN', ratingHint: 66, real: false, youth: false },
          { name: 'Lucas Bonnet', pos: 'FB', age: 25, nat: 'FRA', ratingHint: 66, real: false, youth: false },
          { name: 'Sekou Bamba', pos: 'DM', age: 24, nat: 'MLI', ratingHint: 66, real: false, youth: false },
          { name: 'Hugo Carre', pos: 'CM', age: 25, nat: 'FRA', ratingHint: 66, real: false, youth: false },
          { name: 'Ricardo Sousa', pos: 'WG', age: 23, nat: 'POR', ratingHint: 65, real: false, youth: false },
          { name: 'Karim Cisse', pos: 'ST', age: 24, nat: 'GUI', ratingHint: 66, real: false, youth: false },
          { name: 'Antoine Roux', pos: 'FB', age: 26, nat: 'FRA', ratingHint: 65, real: false, youth: false },
          // youth
          { name: 'Modibo Sagnan', pos: 'CB', age: 18, nat: 'FRA', ratingHint: 56, real: false, youth: true },
          { name: 'Enzo Tchato', pos: 'FB', age: 18, nat: 'CMR', ratingHint: 58, real: false, youth: true }
        ]
      },

      /* ===================================================================
       * FC Nantes — mid-lower historic side.
       * =================================================================== */
      {
        name: 'FC Nantes', short: 'NAN', city: 'Nantes',
        color1: '#fdb913', color2: '#009639', rep: 60,
        squad: [
          { name: 'Alban Lafont', pos: 'GK', age: 25, nat: 'FRA', ratingHint: 75, real: true, youth: false },
          { name: 'Nicolas Cozza', pos: 'CB', age: 25, nat: 'FRA', ratingHint: 70, real: true, youth: false },
          { name: 'Jean-Charles Castelletto', pos: 'CB', age: 29, nat: 'CMR', ratingHint: 70, real: true, youth: false },
          { name: 'Nathan Zeze', pos: 'CB', age: 19, nat: 'FRA', ratingHint: 68, real: true, youth: false },
          { name: 'Johann Lepenant', pos: 'DM', age: 22, nat: 'FRA', ratingHint: 70, real: true, youth: false },
          { name: 'Pedro Chirivella', pos: 'CM', age: 27, nat: 'ESP', ratingHint: 71, real: true, youth: false },
          { name: 'Douglas Augusto', pos: 'CM', age: 26, nat: 'BRA', ratingHint: 70, real: true, youth: false },
          { name: 'Moses Simon', pos: 'WG', age: 29, nat: 'NGA', ratingHint: 73, real: true, youth: false },
          { name: 'Mostafa Mohamed', pos: 'ST', age: 27, nat: 'EGY', ratingHint: 71, real: true, youth: false },
          { name: 'Matthis Abline', pos: 'ST', age: 21, nat: 'FRA', ratingHint: 71, real: true, youth: false },
          { name: 'Bahereba Guirassy', pos: 'AM', age: 19, nat: 'FRA', ratingHint: 67, real: true, youth: false },
          { name: 'Tino Kadewere', pos: 'ST', age: 28, nat: 'ZIM', ratingHint: 68, real: true, youth: false },
          // fillers
          { name: 'Remy Descamps', pos: 'GK', age: 28, nat: 'FRA', ratingHint: 66, real: false, youth: false },
          { name: 'Sebastien Corchia', pos: 'FB', age: 33, nat: 'FRA', ratingHint: 66, real: false, youth: false },
          { name: 'Lamine Sangare', pos: 'CB', age: 24, nat: 'MLI', ratingHint: 66, real: false, youth: false },
          { name: 'Yacine Bammou', pos: 'FB', age: 26, nat: 'MAR', ratingHint: 66, real: false, youth: false },
          { name: 'Theo Lemoine', pos: 'DM', age: 24, nat: 'FRA', ratingHint: 66, real: false, youth: false },
          { name: 'Bruno Lima', pos: 'WG', age: 23, nat: 'BRA', ratingHint: 65, real: false, youth: false },
          { name: 'Issa Sidibe', pos: 'CM', age: 21, nat: 'FRA', ratingHint: 65, real: false, youth: false },
          { name: 'Marvin Renaud', pos: 'CB', age: 25, nat: 'FRA', ratingHint: 65, real: false, youth: false },
          // youth
          { name: 'Herba Guirassy', pos: 'ST', age: 18, nat: 'FRA', ratingHint: 57, real: false, youth: true },
          { name: 'Louis Leroux', pos: 'CM', age: 17, nat: 'FRA', ratingHint: 55, real: false, youth: true }
        ]
      },

      /* ===================================================================
       * Stade de Reims — mid-table.
       * =================================================================== */
      {
        name: 'Stade de Reims', short: 'REI', city: 'Reims',
        color1: '#e2231a', color2: '#ffffff', rep: 60,
        squad: [
          { name: 'Yehvann Diouf', pos: 'GK', age: 25, nat: 'FRA', ratingHint: 72, real: true, youth: false },
          { name: 'Sergio Akieme', pos: 'FB', age: 27, nat: 'ESP', ratingHint: 70, real: true, youth: false },
          { name: 'Yunis Abdelhamid', pos: 'CB', age: 36, nat: 'MAR', ratingHint: 70, real: true, youth: false },
          { name: 'Emmanuel Agbadou', pos: 'CB', age: 27, nat: 'CIV', ratingHint: 72, real: true, youth: false },
          { name: 'Thibault De Smet', pos: 'FB', age: 26, nat: 'BEL', ratingHint: 69, real: true, youth: false },
          { name: 'Marshall Munetsi', pos: 'CM', age: 28, nat: 'ZIM', ratingHint: 72, real: true, youth: false },
          { name: 'Valentin Atangana', pos: 'DM', age: 19, nat: 'FRA', ratingHint: 68, real: true, youth: false },
          { name: 'Amadou Kone', pos: 'WG', age: 21, nat: 'CIV', ratingHint: 69, real: true, youth: false },
          { name: 'Keito Nakamura', pos: 'WG', age: 24, nat: 'JPN', ratingHint: 71, real: true, youth: false },
          { name: 'Mohamed Daramy', pos: 'AM', age: 22, nat: 'DEN', ratingHint: 71, real: true, youth: false },
          { name: 'Oumar Diakite', pos: 'ST', age: 21, nat: 'CIV', ratingHint: 69, real: true, youth: false },
          { name: 'Teddy Teuma', pos: 'CM', age: 31, nat: 'MLT', ratingHint: 71, real: true, youth: false },
          // fillers
          { name: 'Aurele Amenze', pos: 'GK', age: 26, nat: 'FRA', ratingHint: 64, real: false, youth: false },
          { name: 'Maxime Renault', pos: 'CB', age: 25, nat: 'FRA', ratingHint: 66, real: false, youth: false },
          { name: 'Ibrahim Toure', pos: 'FB', age: 24, nat: 'CIV', ratingHint: 66, real: false, youth: false },
          { name: 'Lucas Garnier', pos: 'DM', age: 25, nat: 'FRA', ratingHint: 66, real: false, youth: false },
          { name: 'Henrique Costa', pos: 'CM', age: 24, nat: 'BRA', ratingHint: 66, real: false, youth: false },
          { name: 'Samba Diallo', pos: 'WG', age: 23, nat: 'SEN', ratingHint: 65, real: false, youth: false },
          { name: 'Karl Vincent', pos: 'ST', age: 24, nat: 'FRA', ratingHint: 66, real: false, youth: false },
          { name: 'Diego Fonseca', pos: 'AM', age: 24, nat: 'POR', ratingHint: 66, real: false, youth: false },
          // youth
          { name: 'Mamadou Diakhon', pos: 'WG', age: 18, nat: 'FRA', ratingHint: 59, real: true, youth: true },
          { name: 'Noah Lambert', pos: 'CB', age: 17, nat: 'FRA', ratingHint: 55, real: false, youth: true }
        ]
      },

      /* ===================================================================
       * Le Havre AC — promoted/lower side.
       * =================================================================== */
      {
        name: 'Le Havre AC', short: 'HAC', city: 'Le Havre',
        color1: '#00b9e4', color2: '#001489', rep: 55,
        squad: [
          { name: 'Mory Diaw', pos: 'GK', age: 31, nat: 'SEN', ratingHint: 70, real: true, youth: false },
          { name: 'Arouna Sangante', pos: 'CB', age: 22, nat: 'FRA', ratingHint: 69, real: true, youth: false },
          { name: 'Etienne Youte Kinkoue', pos: 'CB', age: 22, nat: 'FRA', ratingHint: 68, real: true, youth: false },
          { name: 'Yoann Salmier', pos: 'CB', age: 32, nat: 'FRA', ratingHint: 67, real: true, youth: false },
          { name: 'Gautier Lloris', pos: 'FB', age: 26, nat: 'FRA', ratingHint: 67, real: true, youth: false },
          { name: 'Rassoul Ndiaye', pos: 'DM', age: 24, nat: 'SEN', ratingHint: 68, real: true, youth: false },
          { name: 'Daler Kuzyaev', pos: 'CM', age: 31, nat: 'RUS', ratingHint: 69, real: true, youth: false },
          { name: 'Yassine Kechta', pos: 'AM', age: 21, nat: 'FRA', ratingHint: 67, real: true, youth: false },
          { name: 'Abdoulaye Toure', pos: 'CM', age: 30, nat: 'GUI', ratingHint: 69, real: true, youth: false },
          { name: 'Andre Ayew', pos: 'AM', age: 34, nat: 'GHA', ratingHint: 69, real: true, youth: false },
          { name: 'Josue Casimir', pos: 'WG', age: 22, nat: 'FRA', ratingHint: 67, real: true, youth: false },
          { name: 'Emmanuel Sabbi', pos: 'WG', age: 27, nat: 'USA', ratingHint: 68, real: true, youth: false },
          // fillers
          { name: 'Arthur Desmas', pos: 'GK', age: 30, nat: 'FRA', ratingHint: 64, real: false, youth: false },
          { name: 'Pierre Gibaud', pos: 'FB', age: 28, nat: 'FRA', ratingHint: 65, real: false, youth: false },
          { name: 'Modibo Diallo', pos: 'CB', age: 25, nat: 'MLI', ratingHint: 65, real: false, youth: false },
          { name: 'Theo Bonnet', pos: 'DM', age: 24, nat: 'FRA', ratingHint: 65, real: false, youth: false },
          { name: 'Lassana Conde', pos: 'CM', age: 25, nat: 'GUI', ratingHint: 65, real: false, youth: false },
          { name: 'Hugo Mathis', pos: 'WG', age: 23, nat: 'FRA', ratingHint: 64, real: false, youth: false },
          { name: 'Steve Ngoura', pos: 'ST', age: 24, nat: 'CMR', ratingHint: 65, real: false, youth: false },
          { name: 'Issa Soumah', pos: 'ST', age: 24, nat: 'GUI', ratingHint: 65, real: false, youth: false },
          // youth
          { name: 'Simon Ebonog', pos: 'CB', age: 18, nat: 'FRA', ratingHint: 56, real: false, youth: true },
          { name: 'Lucas Bevan', pos: 'AM', age: 17, nat: 'FRA', ratingHint: 54, real: false, youth: true }
        ]
      },

      /* ===================================================================
       * Angers SCO — promoted/lower side.
       * =================================================================== */
      {
        name: 'Angers SCO', short: 'ANG', city: 'Angers',
        color1: '#000000', color2: '#ffffff', rep: 53,
        squad: [
          { name: 'Yahia Fofana', pos: 'GK', age: 24, nat: 'CIV', ratingHint: 70, real: true, youth: false },
          { name: 'Jordan Lefort', pos: 'CB', age: 27, nat: 'FRA', ratingHint: 67, real: true, youth: false },
          { name: 'Yan Valery', pos: 'FB', age: 25, nat: 'FRA', ratingHint: 68, real: true, youth: false },
          { name: 'Lilian Raolisoa', pos: 'FB', age: 22, nat: 'FRA', ratingHint: 65, real: true, youth: false },
          { name: 'Jean-Eudes Aholou', pos: 'DM', age: 30, nat: 'CIV', ratingHint: 68, real: true, youth: false },
          { name: 'Himad Abdelli', pos: 'AM', age: 25, nat: 'ALG', ratingHint: 71, real: true, youth: false },
          { name: 'Jim Allevinah', pos: 'WG', age: 29, nat: 'CGO', ratingHint: 68, real: true, youth: false },
          { name: 'Esteban Lepaul', pos: 'ST', age: 24, nat: 'FRA', ratingHint: 69, real: true, youth: false },
          { name: 'Bamba Dieng', pos: 'ST', age: 24, nat: 'SEN', ratingHint: 70, real: true, youth: false },
          { name: 'Farid El Melali', pos: 'WG', age: 26, nat: 'ALG', ratingHint: 68, real: true, youth: false },
          { name: 'Sidiki Cherif', pos: 'CM', age: 24, nat: 'FRA', ratingHint: 66, real: true, youth: false },
          // fillers
          { name: 'Paul Bernardoni', pos: 'GK', age: 27, nat: 'FRA', ratingHint: 66, real: false, youth: false },
          { name: 'Romain Thomas', pos: 'CB', age: 32, nat: 'FRA', ratingHint: 65, real: false, youth: false },
          { name: 'Karim Sissoko', pos: 'CB', age: 25, nat: 'MLI', ratingHint: 65, real: false, youth: false },
          { name: 'Lucas Faivre', pos: 'FB', age: 24, nat: 'FRA', ratingHint: 64, real: false, youth: false },
          { name: 'Adama Diallo', pos: 'DM', age: 25, nat: 'SEN', ratingHint: 65, real: false, youth: false },
          { name: 'Theo Girard', pos: 'CM', age: 24, nat: 'FRA', ratingHint: 65, real: false, youth: false },
          { name: 'Diogo Mendes', pos: 'WG', age: 23, nat: 'POR', ratingHint: 64, real: false, youth: false },
          { name: 'Ibrahima Niane', pos: 'ST', age: 25, nat: 'SEN', ratingHint: 65, real: false, youth: false },
          { name: 'Loic Bertin', pos: 'CM', age: 24, nat: 'FRA', ratingHint: 64, real: false, youth: false },
          // youth
          { name: 'Zinedine Ould', pos: 'AM', age: 18, nat: 'FRA', ratingHint: 55, real: false, youth: true },
          { name: 'Noah Christophe', pos: 'FB', age: 17, nat: 'FRA', ratingHint: 53, real: false, youth: true }
        ]
      },

      /* ===================================================================
       * AJ Auxerre — promoted/lower side.
       * =================================================================== */
      {
        name: 'AJ Auxerre', short: 'AUX', city: 'Auxerre',
        color1: '#005baa', color2: '#ffffff', rep: 53,
        squad: [
          { name: 'Donovan Leon', pos: 'GK', age: 27, nat: 'FRA', ratingHint: 69, real: true, youth: false },
          { name: 'Gideon Mensah', pos: 'FB', age: 26, nat: 'GHA', ratingHint: 67, real: true, youth: false },
          { name: 'Jubal', pos: 'CB', age: 30, nat: 'BRA', ratingHint: 67, real: true, youth: false },
          { name: 'Clement Akpa', pos: 'CB', age: 25, nat: 'CIV', ratingHint: 66, real: true, youth: false },
          { name: 'Paul Joly', pos: 'FB', age: 26, nat: 'FRA', ratingHint: 66, real: true, youth: false },
          { name: 'Gauthier Hein', pos: 'AM', age: 28, nat: 'FRA', ratingHint: 69, real: true, youth: false },
          { name: 'Lassine Sinayoko', pos: 'WG', age: 24, nat: 'MLI', ratingHint: 69, real: true, youth: false },
          { name: 'Sekou Mara', pos: 'ST', age: 22, nat: 'FRA', ratingHint: 69, real: true, youth: false },
          { name: 'Hamed Traore', pos: 'AM', age: 24, nat: 'CIV', ratingHint: 71, real: true, youth: false },
          { name: 'Elisha Owusu', pos: 'DM', age: 26, nat: 'GHA', ratingHint: 68, real: true, youth: false },
          { name: 'Ado Onaiwu', pos: 'ST', age: 28, nat: 'JPN', ratingHint: 67, real: true, youth: false },
          // fillers
          { name: 'Theo De Percin', pos: 'GK', age: 25, nat: 'FRA', ratingHint: 63, real: false, youth: false },
          { name: 'Marcus Jallow', pos: 'CB', age: 24, nat: 'GAM', ratingHint: 64, real: false, youth: false },
          { name: 'Lucas Perrot', pos: 'FB', age: 25, nat: 'FRA', ratingHint: 64, real: false, youth: false },
          { name: 'Moussa Diakhate', pos: 'DM', age: 25, nat: 'SEN', ratingHint: 64, real: false, youth: false },
          { name: 'Hugo Berthier', pos: 'CM', age: 24, nat: 'FRA', ratingHint: 64, real: false, youth: false },
          { name: 'Rui Tavares', pos: 'CM', age: 24, nat: 'POR', ratingHint: 64, real: false, youth: false },
          { name: 'Bafode Camara', pos: 'WG', age: 23, nat: 'GUI', ratingHint: 64, real: false, youth: false },
          { name: 'Mamadou Sow', pos: 'ST', age: 24, nat: 'SEN', ratingHint: 64, real: false, youth: false },
          { name: 'Bilal Aksoy', pos: 'WG', age: 23, nat: 'FRA', ratingHint: 63, real: false, youth: false },
          // youth
          { name: 'Theo Pellenard', pos: 'AM', age: 18, nat: 'FRA', ratingHint: 54, real: false, youth: true },
          { name: 'Noah Vidal', pos: 'CB', age: 17, nat: 'FRA', ratingHint: 53, real: false, youth: true }
        ]
      },

      /* ===================================================================
       * AS Saint-Etienne — historic, promoted/lower side.
       * =================================================================== */
      {
        name: 'AS Saint-Etienne', short: 'ASS', city: 'Saint-Etienne',
        color1: '#009639', color2: '#ffffff', rep: 56,
        squad: [
          { name: 'Gautier Larsonneur', pos: 'GK', age: 27, nat: 'FRA', ratingHint: 71, real: true, youth: false },
          { name: 'Yvann Macon', pos: 'FB', age: 26, nat: 'FRA', ratingHint: 67, real: true, youth: false },
          { name: 'Mickael Nade', pos: 'CB', age: 25, nat: 'FRA', ratingHint: 68, real: true, youth: false },
          { name: 'Dylan Batubinsika', pos: 'CB', age: 28, nat: 'COD', ratingHint: 68, real: true, youth: false },
          { name: 'Yunis Abdelhamid', pos: 'CB', age: 32, nat: 'MAR', ratingHint: 68, real: false, youth: false },
          { name: 'Aimen Moueffek', pos: 'CM', age: 23, nat: 'MAR', ratingHint: 69, real: true, youth: false },
          { name: 'Benjamin Bouchouari', pos: 'CM', age: 23, nat: 'MAR', ratingHint: 69, real: true, youth: false },
          { name: 'Pierre Ekwah', pos: 'DM', age: 23, nat: 'FRA', ratingHint: 69, real: true, youth: false },
          { name: 'Lucas Stassin', pos: 'ST', age: 20, nat: 'BEL', ratingHint: 70, real: true, youth: false },
          { name: 'Zuriko Davitashvili', pos: 'WG', age: 24, nat: 'GEO', ratingHint: 71, real: true, youth: false },
          { name: 'Ibrahim Sissoko', pos: 'ST', age: 27, nat: 'CIV', ratingHint: 68, real: true, youth: false },
          { name: 'Irvin Cardona', pos: 'WG', age: 27, nat: 'FRA', ratingHint: 68, real: true, youth: false },
          // fillers
          { name: 'Brice Maubleu', pos: 'GK', age: 30, nat: 'FRA', ratingHint: 64, real: false, youth: false },
          { name: 'Anthony Briancon', pos: 'CB', age: 29, nat: 'FRA', ratingHint: 65, real: false, youth: false },
          { name: 'Leo Pétrot', pos: 'FB', age: 28, nat: 'FRA', ratingHint: 65, real: false, youth: false },
          { name: 'Florian Tardieu', pos: 'DM', age: 32, nat: 'FRA', ratingHint: 65, real: false, youth: false },
          { name: 'Mathieu Cafaro', pos: 'AM', age: 27, nat: 'FRA', ratingHint: 67, real: false, youth: false },
          { name: 'Dennis Appiah', pos: 'FB', age: 32, nat: 'FRA', ratingHint: 64, real: false, youth: false },
          { name: 'Karim Toure', pos: 'WG', age: 23, nat: 'GUI', ratingHint: 64, real: false, youth: false },
          { name: 'Hugo Marin', pos: 'AM', age: 24, nat: 'FRA', ratingHint: 64, real: false, youth: false },
          // youth
          { name: 'Djylian N’Guessan', pos: 'ST', age: 17, nat: 'FRA', ratingHint: 57, real: true, youth: true },
          { name: 'Mathys Bardon', pos: 'CM', age: 18, nat: 'FRA', ratingHint: 54, real: false, youth: true }
        ]
      }

    ]
  });
})();
