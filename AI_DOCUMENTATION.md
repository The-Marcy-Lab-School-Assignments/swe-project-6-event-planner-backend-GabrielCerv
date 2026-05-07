**1. What did you ask the AI to help you with, and why did you choose to use AI for that specific task?**

While building my RSVP controllers I kept getting an error in the terminal whenever I tested my listByUser route in Postman. The server would crash with:

```
error: syntax error at or near "WHERE"
```

I could see it was a SQL error but I wasn't sure what was wrong with the query since it looked fine to me. I asked AI:

"I'm building an event planning API for a school project. My listByUser model method keeps throwing 'syntax error at or near WHERE' when I hit the route in Postman. Here is my query, can you help me figure out what's wrong?"

and pasted in the query. I chose to use AI here because SQL error messages are really cryptic and don't tell you exactly which line is wrong, so I felt like AI could help me pinpoint the issue faster than staring at the query myself.

**2. How did you evaluate whether the AI's output was correct or useful before using it?**


The AI immediately pointed out that my WHERE clause was placed after GROUP BY, which is invalid SQL. WHERE always has to come before GROUP BY. It showed me the corrected order:
```
SELECT events.*,
rsvps.event_id,
COUNT(rsvps.rsvp_id)
FROM rsvps
INNER JOIN events ON rsvps.event_id = events.event_id
LEFT JOIN users ON rsvps.user_id = users.user_id
WHERE users.user_id = $1
GROUP BY users.user_id
```

It also pointed out a second bug I hadn't even noticed. My original listByUser function was missing the actual pool.query call and the return statement, so even if the SQL was fixed, the function would never return any data. I tested the fix by hitting the route again in Postman and this time instead of a server crash I got back an empty array, which made sense because my test user didn't have any RSVPs yet. I then manually inserted an RSVP row directly using psql and hit the route again and got back the row, which confirmed the fix was working correctly.


**3. How did what the AI produced differ from what you ultimately used, and what does that tell you about your own understanding of the problem?**

This is the final product Model for ListByUser : 
```
module.exports.listByUser = async (user_id) => {

    const query =
        `SELECT events.event_id, events.title, events.description, events.date, events.location,  events.event_type,  events.max_capacity,  events.user_id,  COUNT(rsvps.user_id) AS rsvp_count FROM events LEFT JOIN rsvps ON events.event_id = rsvps.event_id WHERE events.user_id = $1 GROUP BY events.event_id ORDER BY events.date DESC; `;

    const { rows } = await pool.query(query, [user_id]);
    return rows;
}
```

This was mostly right but when I tested it I noticed GROUP BY users.user_id was still causing a Postgres error because I was selecting events.*. Postgres requires that every column in the SELECT that isn't an aggregate like COUNT must also appear in the GROUP BY. I went back to AI and asked:

"Now I'm getting 'column events.event_id must appear in the GROUP BY clause or be used in an aggregate function'. Why is Postgres saying this and how do I fix it?"

The AI explained that this is a strict Postgres rule and that the simplest fix for my use case was to GROUP BY events.event_id since that's the unique identifier for each event row. I updated the query to GROUP BY events.event_id and the route returned the correct data. The fact that I needed that follow up question told me I understood enough to know something was still wrong, but I didn't yet have a solid enough grasp of how GROUP BY works in Postgres to fix it myself.

**4. What did you learn from using AI in this way?**

Your response...
I learned two concrete SQL rules that I'll remember going forward. WHERE must always come before GROUP BY, and in Postgres every non-aggregate column in a SELECT must be included in the GROUP BY. Before this I had been writing SQL kind of by feel, copying patterns I'd seen without fully understanding why they were structured that way. Going back and forth with AI to fix one error and then the next one that appeared helped me understand the why behind each rule rather than just getting a working query dropped in my lap. I also learned that AI is really good at explaining cryptic error messages. Giving it the exact error text along with the query gave me a much more useful answer than just asking a vague question about SQL syntax.
