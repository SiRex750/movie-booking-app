const Show = require('../models/Show');

const seedShows = async () => {
  const movies = [
    {
      id: 'interstellar-2014',
      title: 'Interstellar',
      language: 'English',
      posterUrl:
        'https://upload.wikimedia.org/wikipedia/en/b/bc/Interstellar_film_poster.jpg',
      rating: 8.7,
      runtimeMinutes: 169,
      genre: 'Sci-Fi • Adventure',
      synopsis:
        'Former pilot Cooper joins a secret NASA mission that leaps through a wormhole to find a habitable future for humanity.',
      cast: ['Matthew McConaughey', 'Anne Hathaway', 'Jessica Chastain'],
    },
    {
      id: 'shawshank-redemption-1994',
      title: 'The Shawshank Redemption',
      language: 'English',
      posterUrl:
        'https://upload.wikimedia.org/wikipedia/en/8/81/ShawshankRedemptionMoviePoster.jpg',
      rating: 9.3,
      runtimeMinutes: 142,
      genre: 'Drama • Crime',
      synopsis:
        'Wrongly convicted banker Andy Dufresne faces decades inside Shawshank, forging a bond with Red as he plans a daring escape.',
      cast: ['Tim Robbins', 'Morgan Freeman', 'Bob Gunton'],
    },
    {
      id: 'avengers-infinity-war-2018',
      title: 'Avengers: Infinity War',
      language: 'English',
      posterUrl:
        'https://upload.wikimedia.org/wikipedia/en/4/4d/Avengers_Infinity_War_poster.jpg',
      rating: 8.4,
      runtimeMinutes: 149,
      genre: 'Action • Superhero',
      synopsis:
        'Earth’s mightiest heroes unite across planets to halt Thanos before he claims all six Infinity Stones and erases half of life.',
      cast: ['Robert Downey Jr.', 'Chris Hemsworth', 'Josh Brolin'],
    },
    {
      id: 'kantara-2022',
      title: 'Kantara',
      language: 'Kannada',
      posterUrl:
        'https://upload.wikimedia.org/wikipedia/en/8/84/Kantara_poster.jpeg',
      rating: 8.3,
      runtimeMinutes: 150,
      genre: 'Action • Drama',
      synopsis:
        'A fiery villager clashes with officials protecting a reserve forest, as ancestral deities and land rights ignite the conflict.',
      cast: ['Rishab Shetty', 'Kishore', 'Sapthami Gowda'],
    },
    {
      id: 'rrr-2022',
      title: 'RRR',
      language: 'Telugu',
      posterUrl:
        'https://upload.wikimedia.org/wikipedia/en/d/d7/RRR_Poster.jpg',
      rating: 8.0,
      runtimeMinutes: 182,
      genre: 'Action • Drama',
      synopsis:
        'Freedom fighters Komaram Bheem and Alluri Sitarama Raju forge an explosive friendship as they take on the British Raj.',
      cast: ['N. T. Rama Rao Jr.', 'Ram Charan', 'Alia Bhatt'],
    },
    {
      id: 'baahubali-beginning-2015',
      title: 'Baahubali: The Beginning',
      language: 'Telugu',
      posterUrl:
        'https://upload.wikimedia.org/wikipedia/en/5/5f/Baahubali_The_Beginning_poster.jpg',
      rating: 8.0,
      runtimeMinutes: 159,
      genre: 'Action • Fantasy',
      synopsis:
        'A daring young man raised in the mountains discovers his royal lineage and fights to save the kingdom of Mahishmati.',
      cast: ['Prabhas', 'Rana Daggubati', 'Anushka Shetty'],
    },
    {
      id: 'cars-2006',
      title: 'Cars',
      language: 'English',
      posterUrl:
        'https://upload.wikimedia.org/wikipedia/en/3/34/Cars_2006.jpg',
      rating: 7.2,
      runtimeMinutes: 117,
      genre: 'Animation • Family',
      synopsis:
        'Hotshot racer Lightning McQueen gets stranded in Radiator Springs, where new friends teach him teamwork over trophies.',
      cast: ['Owen Wilson', 'Paul Newman', 'Bonnie Hunt'],
    },
    {
      id: 'mission-impossible-fallout-2018',
      title: 'Mission: Impossible - Fallout',
      language: 'English',
      posterUrl:
        'https://upload.wikimedia.org/wikipedia/en/f/ff/MI_%E2%80%93_Fallout.jpg',
      rating: 7.7,
      runtimeMinutes: 147,
      genre: 'Action • Thriller',
      synopsis:
        'Ethan Hunt and the IMF race to recover stolen plutonium while a relentless CIA assassin shadows their every move.',
      cast: ['Tom Cruise', 'Henry Cavill', 'Rebecca Ferguson'],
    },
    // Upcoming titles
    {
      id: 'avatar-3-2025',
      title: 'Avatar: Fire and Ash',
      language: 'English',
      posterUrl:
        'https://upload.wikimedia.org/wikipedia/en/4/43/Avatar_Fire_and_Ash_first_poster.jpeg',
      rating: 0,
      runtimeMinutes: 190,
      genre: 'Sci-Fi • Adventure',
      synopsis:
        'Jake Sully and Neytiri face a new threat as they explore uncharted regions of Pandora with their family.',
      cast: ['Sam Worthington', 'Zoe Saldana', 'Sigourney Weaver'],
    },
    {
      id: 'dhurandhar-2025',
      title: 'Dhurandhar',
      language: 'Marathi',
      posterUrl: 'https://upload.wikimedia.org/wikipedia/en/c/ce/Dhurandhar_poster.jpg',
      rating: 0,
      runtimeMinutes: 142,
      genre: 'Action • Drama',
      synopsis:
        'An intense action drama that explores the journey of a fearless protagonist facing insurmountable odds.',
      cast: ['Mukesh Rishi', 'Prasad Oak', 'Sandeep Kulkarni'],
    },
    {
      id: 'zootopia-2-2025',
      title: 'Zootopia 2',
      language: 'English',
      posterUrl: 'https://upload.wikimedia.org/wikipedia/en/6/6a/Zootopia_2_%282025_film%29.jpg',
      rating: 0,
      runtimeMinutes: 108,
      genre: 'Animation • Comedy',
      synopsis:
        'Judy and Nick return for a new adventure in the mammal metropolis of Zootopia.',
      cast: ['Ginnifer Goodwin', 'Jason Bateman', 'Idris Elba'],
    },
    {
      id: 'running-man-2025',
      title: 'The Running Man',
      language: 'English',
      posterUrl: 'https://upload.wikimedia.org/wikipedia/en/4/49/The_Running_Man_2025_poster.jpg',
      rating: 0,
      runtimeMinutes: 120,
      genre: 'Action • Sci-Fi',
      synopsis:
        'In a dystopian future, a wrongly convicted man must fight for his life in a deadly game show.',
      cast: ['Glen Powell', 'Josh Brolin', 'Michael Cera'],
    },
  ];

  const movieLookup = movies.reduce((acc, movie) => {
    acc[movie.id] = movie;
    return acc;
  }, {});

  await Show.deleteMany({
    movieId: {
      $in: ['galactic-odyssey', 'mystic-falls', 'midnight-laughs', 'ember-vendetta', 'starlight-sonata', 'salaar-2-2026', 'spirit-2-2025'],
    },
  });

  const sampleShows = [
    {
      movieId: 'interstellar-2014',
      theatreName: 'Downtown Cinema',
      showDate: '2025-11-09',
      showTime: '18:30',
      price: 15,
      premiumPrice: 6,
      rows: 8,
      seatsPerRow: 12,
      premiumRows: 3,
      seatLayoutTemplate: [10, 10, 11, 11, 12, 12, 12, 12],
    },
    {
      movieId: 'interstellar-2014',
      theatreName: 'Harbor Vue',
      showDate: '2025-11-10',
      showTime: '21:15',
      price: 16,
      premiumPrice: 6,
      rows: 8,
      seatsPerRow: 12,
      premiumRows: 3,
      seatLayoutTemplate: [8, 8, 10, 10, 11, 11, 12, 12],
    },
    {
      movieId: 'interstellar-2014',
      theatreName: 'Grand Royale',
      showDate: '2025-11-11',
      showTime: '17:45',
      price: 15,
      premiumPrice: 5,
      rows: 7,
      seatsPerRow: 11,
      premiumRows: 2,
      seatLayoutTemplate: [8, 8, 9, 9, 10, 10, 11],
    },
    {
      movieId: 'shawshank-redemption-1994',
      theatreName: 'Uptown Screens',
      showDate: '2025-11-09',
      showTime: '16:00',
      price: 11,
      premiumPrice: 4,
      rows: 6,
      seatsPerRow: 10,
      premiumRows: 2,
      seatLayoutTemplate: [8, 8, 9, 9, 10, 10],
    },
    {
      movieId: 'shawshank-redemption-1994',
      theatreName: 'Uptown Screens',
      showDate: '2025-11-10',
      showTime: '20:00',
      price: 11,
      premiumPrice: 4,
      rows: 6,
      seatsPerRow: 10,
      premiumRows: 2,
      seatLayoutTemplate: [8, 8, 9, 9, 10, 10],
    },
    {
      movieId: 'shawshank-redemption-1994',
      theatreName: 'Downtown Cinema',
      showDate: '2025-11-11',
      showTime: '19:30',
      price: 12,
      premiumPrice: 4,
      rows: 7,
      seatsPerRow: 11,
      premiumRows: 2,
      seatLayoutTemplate: [8, 8, 9, 9, 10, 10, 11],
    },
    {
      movieId: 'avengers-infinity-war-2018',
      theatreName: 'City Plex',
      showDate: '2025-11-09',
      showTime: '17:15',
      price: 14,
      premiumPrice: 5,
      rows: 7,
      seatsPerRow: 12,
      premiumRows: 3,
      seatLayoutTemplate: [9, 9, 10, 10, 11, 12, 12],
    },
    {
      movieId: 'avengers-infinity-war-2018',
      theatreName: 'City Plex',
      showDate: '2025-11-09',
      showTime: '22:00',
      price: 14,
      premiumPrice: 5,
      rows: 7,
      seatsPerRow: 12,
      premiumRows: 3,
      seatLayoutTemplate: [9, 9, 10, 10, 11, 12, 12],
    },
    {
      movieId: 'avengers-infinity-war-2018',
      theatreName: 'Grand Royale',
      showDate: '2025-11-10',
      showTime: '19:40',
      price: 16,
      premiumPrice: 6,
      rows: 8,
      seatsPerRow: 12,
      premiumRows: 3,
      seatLayoutTemplate: [9, 9, 10, 10, 11, 11, 12, 12],
    },
    {
      movieId: 'kantara-2022',
      theatreName: 'Riverside Arts',
      showDate: '2025-11-09',
      showTime: '18:20',
      price: 10,
      premiumPrice: 4,
      rows: 6,
      seatsPerRow: 9,
      premiumRows: 2,
      seatLayoutTemplate: [7, 7, 8, 8, 9, 9],
    },
    {
      movieId: 'kantara-2022',
      theatreName: 'Riverside Arts',
      showDate: '2025-11-10',
      showTime: '21:10',
      price: 10,
      premiumPrice: 4,
      rows: 6,
      seatsPerRow: 9,
      premiumRows: 2,
      seatLayoutTemplate: [7, 7, 8, 8, 9, 9],
    },
    {
      movieId: 'kantara-2022',
      theatreName: 'Harbor Vue',
      showDate: '2025-11-11',
      showTime: '17:40',
      price: 11,
      premiumPrice: 4,
      rows: 7,
      seatsPerRow: 10,
      premiumRows: 2,
      seatLayoutTemplate: [8, 8, 9, 9, 9, 10, 10],
    },
    {
      movieId: 'rrr-2022',
      theatreName: 'Grand Royale',
      showDate: '2025-11-09',
      showTime: '14:30',
      price: 13,
      premiumPrice: 5,
      rows: 8,
      seatsPerRow: 11,
      premiumRows: 3,
      seatLayoutTemplate: [8, 8, 9, 9, 10, 10, 11, 11],
    },
    {
      movieId: 'rrr-2022',
      theatreName: 'Grand Royale',
      showDate: '2025-11-10',
      showTime: '20:20',
      price: 13,
      premiumPrice: 5,
      rows: 8,
      seatsPerRow: 11,
      premiumRows: 3,
      seatLayoutTemplate: [8, 8, 9, 9, 10, 10, 11, 11],
    },
    {
      movieId: 'rrr-2022',
      theatreName: 'City Plex',
      showDate: '2025-11-11',
      showTime: '18:10',
      price: 12,
      premiumPrice: 5,
      rows: 7,
      seatsPerRow: 11,
      premiumRows: 2,
      seatLayoutTemplate: [8, 8, 9, 9, 10, 10, 11],
    },
    {
      movieId: 'baahubali-beginning-2015',
      theatreName: 'Downtown Cinema',
      showDate: '2025-11-09',
      showTime: '15:45',
      price: 12,
      premiumPrice: 4,
      rows: 7,
      seatsPerRow: 11,
      premiumRows: 2,
      seatLayoutTemplate: [8, 8, 9, 9, 10, 10, 11],
    },
    {
      movieId: 'baahubali-beginning-2015',
      theatreName: 'Harbor Vue',
      showDate: '2025-11-10',
      showTime: '18:50',
      price: 12,
      premiumPrice: 4,
      rows: 7,
      seatsPerRow: 11,
      premiumRows: 2,
      seatLayoutTemplate: [8, 8, 9, 9, 10, 10, 11],
    },
    {
      movieId: 'baahubali-beginning-2015',
      theatreName: 'Riverside Arts',
      showDate: '2025-11-11',
      showTime: '20:30',
      price: 11,
      premiumPrice: 4,
      rows: 6,
      seatsPerRow: 10,
      premiumRows: 2,
      seatLayoutTemplate: [7, 7, 8, 8, 9, 9],
    },
    {
      movieId: 'cars-2006',
      theatreName: 'Family Multiplex',
      showDate: '2025-11-09',
      showTime: '11:00',
      price: 8,
      premiumPrice: 3,
      rows: 5,
      seatsPerRow: 8,
      premiumRows: 1,
      seatLayoutTemplate: [6, 6, 7, 7, 8],
    },
    {
      movieId: 'cars-2006',
      theatreName: 'Family Multiplex',
      showDate: '2025-11-10',
      showTime: '14:30',
      price: 8,
      premiumPrice: 3,
      rows: 5,
      seatsPerRow: 8,
      premiumRows: 1,
      seatLayoutTemplate: [6, 6, 7, 7, 8],
    },
    {
      movieId: 'cars-2006',
      theatreName: 'Uptown Screens',
      showDate: '2025-11-11',
      showTime: '13:15',
      price: 9,
      premiumPrice: 3,
      rows: 5,
      seatsPerRow: 9,
      premiumRows: 1,
      seatLayoutTemplate: [6, 6, 7, 8, 9],
    },
    {
      movieId: 'mission-impossible-fallout-2018',
      theatreName: 'Harbor Vue',
      showDate: '2025-11-09',
      showTime: '19:45',
      price: 14,
      premiumPrice: 5,
      rows: 7,
      seatsPerRow: 12,
      premiumRows: 2,
      seatLayoutTemplate: [8, 8, 9, 10, 10, 12, 12],
    },
    {
      movieId: 'mission-impossible-fallout-2018',
      theatreName: 'Downtown Cinema',
      showDate: '2025-11-10',
      showTime: '21:25',
      price: 15,
      premiumPrice: 6,
      rows: 7,
      seatsPerRow: 12,
      premiumRows: 3,
      seatLayoutTemplate: [9, 9, 10, 10, 11, 12, 12],
    },
    {
      movieId: 'mission-impossible-fallout-2018',
      theatreName: 'City Plex',
      showDate: '2025-11-11',
      showTime: '18:35',
      price: 14,
      premiumPrice: 5,
      rows: 7,
      seatsPerRow: 11,
      premiumRows: 2,
      seatLayoutTemplate: [8, 8, 9, 9, 10, 10, 11],
    },
    // Upcoming release show placeholders
    {
      movieId: 'avatar-3-2025',
      theatreName: 'Grand Royale',
      showDate: '2025-12-20',
      showTime: '19:30',
      price: 20,
      premiumPrice: 8,
      rows: 8,
      seatsPerRow: 12,
      premiumRows: 3,
      seatLayoutTemplate: [10, 10, 11, 11, 12, 12, 12, 12],
    },
    {
      movieId: 'dhurandhar-2025',
      theatreName: 'Riverside Arts',
      showDate: '2025-12-15',
      showTime: '18:00',
      price: 18,
      premiumPrice: 7,
      rows: 7,
      seatsPerRow: 11,
      premiumRows: 2,
      seatLayoutTemplate: [8, 8, 9, 9, 10, 10, 11],
    },
    {
      movieId: 'zootopia-2-2025',
      theatreName: 'Downtown Cinema',
      showDate: '2025-11-20',
      showTime: '15:30',
      price: 14,
      premiumPrice: 5,
      rows: 7,
      seatsPerRow: 10,
      premiumRows: 2,
      seatLayoutTemplate: [8, 8, 9, 9, 10, 10, 10],
    },
    {
      movieId: 'zootopia-2-2025',
      theatreName: 'Grand Royale',
      showDate: '2025-11-22',
      showTime: '12:00',
      price: 16,
      premiumPrice: 6,
      rows: 8,
      seatsPerRow: 12,
      premiumRows: 3,
      seatLayoutTemplate: [10, 10, 11, 11, 12, 12, 12, 12],
    },
    {
      movieId: 'running-man-2025',
      theatreName: 'City Plex',
      showDate: '2025-11-25',
      showTime: '20:00',
      price: 17,
      premiumPrice: 6,
      rows: 8,
      seatsPerRow: 12,
      premiumRows: 3,
      seatLayoutTemplate: [9, 9, 10, 10, 11, 11, 12, 12],
    },
    {
      movieId: 'running-man-2025',
      theatreName: 'Harbor Vue',
      showDate: '2025-11-28',
      showTime: '19:30',
      price: 16,
      premiumPrice: 6,
      rows: 7,
      seatsPerRow: 11,
      premiumRows: 2,
      seatLayoutTemplate: [9, 9, 10, 10, 11, 11, 11],
    },
  ].map((show) => {
    const movie = movieLookup[show.movieId];
    // Map theatre names to Bengaluru districts/areas
    const theatreLocationMap = {
      'Grand Royale': 'Indiranagar',
      'City Plex': 'Whitefield',
      'Harbor Vue': 'MG Road',
      'Downtown Cinema': 'Koramangala',
      'Uptown Screens': 'Jayanagar',
      'Riverside Arts': 'Malleshwaram',
      'Family Multiplex': 'Rajajinagar',
    };
    const location = theatreLocationMap[show.theatreName] || 'Bengaluru';
    // Compute realistic INR pricing by theatre (no FX conversion)
    const theatreBasePrice = (() => {
      switch (show.theatreName) {
        case 'Grand Royale':
          return 350;
        case 'City Plex':
          return 320;
        case 'Harbor Vue':
          return 300;
        case 'Downtown Cinema':
          return 280;
        case 'Uptown Screens':
          return 260;
        case 'Riverside Arts':
          return 220;
        case 'Family Multiplex':
          return 200;
        default:
          return 250;
      }
    })();
    const theatrePremiumDelta = (() => {
      switch (show.theatreName) {
        case 'Grand Royale':
          return 120;
        case 'City Plex':
        case 'Harbor Vue':
          return 100;
        default:
          return 80;
      }
    })();
    return {
      ...show,
      location,
      movieTitle: movie.title,
      language: movie.language,
      posterUrl: movie.posterUrl,
      rating: movie.rating,
      runtimeMinutes: movie.runtimeMinutes,
      genre: movie.genre,
      synopsis: movie.synopsis,
      cast: movie.cast,
      // Override to INR realistic prices
      price: theatreBasePrice,
      premiumPrice: theatrePremiumDelta,
    };
  });

  let upserts = 0;

  for (const showData of sampleShows) {
    const filter = {
      movieId: showData.movieId,
      theatreName: showData.theatreName,
      showDate: showData.showDate,
      showTime: showData.showTime,
    };

    const update = {
      $set: {
        movieTitle: showData.movieTitle,
        language: showData.language,
        posterUrl: showData.posterUrl,
        rating: showData.rating,
        runtimeMinutes: showData.runtimeMinutes,
        genre: showData.genre,
        synopsis: showData.synopsis,
        cast: showData.cast,
        location: showData.location,
        price: showData.price,
        premiumPrice: showData.premiumPrice,
        rows: showData.rows,
        seatsPerRow: showData.seatsPerRow,
        premiumRows: showData.premiumRows,
        seatLayoutTemplate: showData.seatLayoutTemplate,
      },
      $setOnInsert: {
        seatsBooked: [],
      },
    };

    const result = await Show.updateOne(filter, update, { upsert: true });
    if (result.upsertedCount > 0 || result.modifiedCount > 0) {
      upserts += 1;
    }
  }

  if (upserts > 0) {
    console.log(`Seeded or refreshed ${upserts} sample show${upserts === 1 ? '' : 's'}`);
  }
};

module.exports = seedShows;
