const pool = require('../db/pool');


module.exports.listByUser = async (user_id) => {
    const query = `SELECT events.*, username,
    (
      SELECT COUNT(rsvp_id)
      FROM rsvps
      WHERE rsvps.event_id = events.event_id
    ) AS rsvp_count
      FROM rsvps
      JOIN events
      ON rsvps.event_id = events.event_id
      JOIN users
      ON events.user_id = users.user_id
      WHERE rsvps.user_id = $1
      ORDER BY events.event_id`;

    const { rows } = await pool.query(query, [user_id]);
    return rows;
}

module.exports.create = async (user_id, event_id) => {
    const query =
        `
    INSERT INTO rsvps (
    user_id, 
    event_id
    )
    VALUES ($1,$2) 
    RETURNING *
    `

    const { rows } = await pool.query(query, [user_id, event_id])
    return rows[0] || null;
}


module.exports.destroy = async (user_id, event_id) => {

    const query = `
    
    DELETE 
    FROM rsvps
    WHERE user_id = $1
    AND event_id = $2
    `
    await pool.query(query, [user_id, event_id])
}