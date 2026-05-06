
const bcrypt = require('bcrypt');
const pool = require('./pool');

const saltRounds = 8;

const seed = async () => {
    await pool.query('DROP TABLE IF EXISTS rsvps');
    await pool.query('DROP TABLE IF EXISTS events');
    await pool.query('DROP TABLE IF EXISTS users');

    await pool.query(`
        CREATE TABLE users (
        user_id     SERIAL PRIMARY KEY,
        username    TEXT NOT NULL UNIQUE,
        password_hash   TEXT NOT NULL
        )
    `);
    const res = await pool.query('SELECT current_database()');
    console.log('Connected to:', res.rows[0].current_database);
    await pool.query(`
        CREATE TABLE events (
        event_id        SERIAL  PRIMARY KEY,
        title           TEXT    NOT NULL,
        description     TEXT,
        date            TEXT    NOT NULL,
        location        TEXT    NOT NULL,
        event_type      TEXT    NOT NULL,
        max_capacity    INT     NOT NULL,
        user_id         INT REFERENCES users(user_id) ON DELETE CASCADE
        )
    `);

    await pool.query(`
        CREATE TABLE rsvps (
        rsvp_id     SERIAL PRIMARY KEY,
        user_id    INTEGER REFERENCES users(user_id) ON DELETE CASCADE,
        event_id   INTEGER REFERENCES events(event_id) ON DELETE CASCADE,
        UNIQUE (user_id,event_id)
        )
    `);

    const gabeHash = await bcrypt.hash('password123', saltRounds);
    const syedHash = await bcrypt.hash('123password', saltRounds);
    const laurenHash = await bcrypt.hash('mypassword', saltRounds);



    const insertUserSql = 'INSERT INTO users (username, password_hash) VALUES ($1, $2) RETURNING user_id'
    const gabeResponse = await pool.query(insertUserSql, ['gabe', gabeHash]);
    const syedResponse = await pool.query(insertUserSql, ['syed', syedHash]);
    const laurenResponse = await pool.query(insertUserSql, ['lauren', laurenHash]);

    const gabeId = gabeResponse.rows[0].user_id;
    const syedId = syedResponse.rows[0].user_id;
    const laurenId = laurenResponse.rows[0].user_id;

    const insertEventSql = `
    INSERT INTO events (title,description,date,location,event_type,max_capacity,user_id)
    VALUES ($1 ,$2 ,$3 ,$4 ,$5 ,$6 ,$7)
    RETURNING event_id
    `;
    const radioHallResponse = await pool.query(insertEventSql, [
        'Radio Hall festival',
        'A full-day deep dive into Radio Hall history, with Great Music and food.',
        '2026-06-14', 'Radio Hall, New York, NY', 'festival', 400, gabeId,
    ]);
    const nodeWorkshopResponse = await pool.query(insertEventSql, [
        'Node.js Performance Workshop',
        'Hands-on workshop: profiling, clustering, and squeezing every ms out of your API.',
        '2025-06-21', '1 Microsoft Way, Redmond, WA', 'workshop', 40, syedId,
    ]);
    const cityCollegeMixerResponse = await pool.query(insertEventSql, [
        'City College Mixer',
        'Casual networking night for engineers, designers, and founders in the Upper Manhattan area.',
        '2026-07-03', 'City College, Manhattan, NY', 'networking', 200, gabeId,
    ]);
    const marcyHackathonResponse = await pool.query(insertEventSql, [
        'Hackathon',
        'Contribute to open-source projects, win swag, and make new friends.',
        '2026-08-15', 'Marcy Lab School, Brooklyn, NY', 'social', 60, laurenId,
    ]);
    const galaResponse = await pool.query(insertEventSql, [
        'Fundraiser Gala',
        'Black-tie fundraiser supporting coding bootcamps in underserved communities across NYC.',
        '2026-08-02', 'The Plaza Hotel, New York, NY', 'fundraiser', 200, laurenId,
    ]);
    const summerJamResponse = await pool.query(insertEventSql, [
        'Summer Jam Concert',
        'Live music! Bring your dancing shoes and a friend!',
        '2025-07-19', 'Brooklyn Steel, Brooklyn, NY', 'concert', 500, syedId,
    ]);


    const radioId = radioHallResponse.rows[0].event_id;
    const workshopId = nodeWorkshopResponse.rows[0].event_id;
    const mixerId = cityCollegeMixerResponse.rows[0].event_id;
    const hackathonId = marcyHackathonResponse.rows[0].event_id;
    const galaId = galaResponse.rows[0].event_id;
    const concertId = summerJamResponse.rows[0].event_id;

    const rsvpQuery = 'INSERT INTO rsvps (user_id, event_id) VALUES ($1, $2)';

    await pool.query(rsvpQuery, [gabeId, radioId]);
    await pool.query(rsvpQuery, [laurenId, radioId]);

    await pool.query(rsvpQuery, [syedId, workshopId]);
    await pool.query(rsvpQuery, [laurenId, workshopId]);

    await pool.query(rsvpQuery, [gabeId, mixerId]);
    await pool.query(rsvpQuery, [syedId, mixerId]);

    await pool.query(rsvpQuery, [laurenId, hackathonId]);
    await pool.query(rsvpQuery, [gabeId, hackathonId]);
    await pool.query(rsvpQuery, [syedId, hackathonId]);

    await pool.query(rsvpQuery, [laurenId, galaId]);
    await pool.query(rsvpQuery, [syedId, galaId]);
    await pool.query(rsvpQuery, [gabeId, galaId]);

    await pool.query(rsvpQuery, [syedId, concertId]);
    await pool.query(rsvpQuery, [gabeId, concertId]);

    console.log('Database seeded.');
};

seed()
    .catch((err) => {
        console.error('Error seeding database:', err);
        process.exit(1);
    })
    .finally(() => pool.end());