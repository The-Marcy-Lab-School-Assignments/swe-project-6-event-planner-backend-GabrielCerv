const pool = require('../db/pool')


module.exports.list = async () => {
    const query =
        `
    SELECT 
    events.event_id, 
    events.title, 
    events.description, 
    events.date, 
    events.location, 
    events.event_type, 
    events.max_capacity, 
    events.user_id, 
    users.username, 
    COUNT(rsvps.user_id) AS rsvp_count
    FROM events
    JOIN users ON events.user_id = users.user_id
    LEFT JOIN rsvps ON events.event_id = rsvps.event_id
    GROUP BY events.event_id, users.username
    ORDER BY rsvp_count ASC;
    `;
    const { rows } = await pool.query(query);
    return rows;
}

module.exports.listByUser = async (user_id) => {

    const query =
        `
    SELECT 
    events.event_id, 
    events.title, 
    events.description, 
    events.date, 
    events.location, 
    events.event_type, 
    events.max_capacity, 
    events.user_id, 
    COUNT(rsvps.user_id) AS rsvp_count
    FROM events
    LEFT JOIN rsvps ON events.event_id = rsvps.event_id
    GROUP BY events.event_id
    ORDER BY events.date DESC;
    `;

    const { rows } = await pool.query(query, [user_id]);
    return rows;
}


module.exports.create = async (user_id, title, description, date, location, event_type, max_capacity) => {

    const query =
        `
 INSERT INTO events (user_id, title, description, date, location, event_type, max_capacity) 
 VALUES ($1, $2, $3, $4, $5, $6, $7)
 RETURNING event_id, title, description, date, location, event_type, max_capacity
`
    const { rows } = await pool.query(query, [user_id, title, description, date, location, event_type, max_capacity]);
    return rows[0];
}

// update:delete 
module.exports.find = async (event_id) => {
    const query =
        `
    SELECT 
    event_id, 
    title, 
    description, 
    date, 
    location, 
    event_type, 
    max_capacity, 
    user_id  
    FROM events
    WHERE event_id = $1;
    `;
    const { rows } = await pool.query(query, [event_id]);
    return rows[0] || null;
}


module.exports.update = async (title, description, date, location, event_type, max_capacity) => {
    const query = `
UPDATE events 
SET 
title = COALESCE ($1, title), 
description = COALESCE ($2, description), 
date = COALESCE ($3, data), 
location = COALESCE ($4, location), 
event_type = COALESCE ($5, event_type), 
max_capacity = COALESCE ($6, max_capacity)
WHERE event_id = $7
RETURNING event_id, title, description, date, location, event_type, max_capacity,user_id
`
    const { rows } = await pool.query(query, [title, description, date, location, event_type, max_capacity, event_id]);
    return rows[0] || null;
}



module.exports.destroy = async (event_id) => {

    const query = `
    DELETE FROM events
    WHERE event_id = $1
    RETURNING event_id, title, date, location, event_type, max_capacity, user_id
    `;

    const { rows } = await pool.query(query, [event_id]);
    return rows[0] || null;
};


