const pool = require('../db/pool');


module.exports.listByUser = async (user_id) => {
    const query = `
SELECT events.*,
rsvps.event_id, 
COUNT(rsvps.rsvp_id)
FROM rsvps
INNER JOIN events ON rsvps.event_id = events.event_id
LEFT JOIN users ON rsvps.user_id = users.user_id
GROUP BY users.user_id
WHERE users.user_id = $1
`
}

module.exports.create = async () => {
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


module.exports.destroy = async (event_id) => {

    const query = `
    
    DELETE 
    FROM rsvps
    WHERE event_id = $1
    `
    await pool.query(query, [event_id])
}