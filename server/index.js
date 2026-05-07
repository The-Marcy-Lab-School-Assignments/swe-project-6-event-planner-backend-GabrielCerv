require('dotenv').config()
const path = require('path');
const express = require('express');


const cookieSession = require('cookie-session');

const logRoutes = require('./middleware/logRoutes');

const checkAuthentication = require('./middleware/checkAuthentication');

const { register, login, getMe, logout } = require('./controllers/authControllers');
const { listUsers, updateUser, deleteUser } = require('./controllers/userControllers');
const { createRsvp, deleteRsvp, listByUserRsvp } = require('./controllers/rsvpControllers');
const { listEvents, createEvent, updateEvent, deleteEvent, listUserEvents } = require('./controllers/eventControllers');

const app = express();
const port = 8080

app.use(logRoutes)
app.use(cookieSession({ name: 'session', secret: process.env.SESSION_SECRET, maxAge: 24 * 60 * 60 * 1000 }));
app.use(express.json())
const pathToFrontend = process.env.NODE_ENV === 'production' ? '../frontend/dist' : '../frontend';
app.use(express.static(path.join(__dirname, pathToFrontend)))


app.get('/api/users/:user_id', listUsers)
app.patch('/api/users/:user_id', checkAuthentication, updateUser)
app.delete('/api/users/:user_id', checkAuthentication, deleteUser)
app.get('/api/users/:user_id/events', listUserEvents)


app.post('/api/auth/register', register);
app.post('/api/auth/login', login);
app.get('/api/auth/me', getMe);
app.delete('/api/auth/logout', logout);

app.post('/api/events', checkAuthentication, createEvent)
app.delete('/api/events/:event_id', checkAuthentication, deleteEvent)
app.get('/api/events', listEvents)
app.patch('/api/events/:event_id', checkAuthentication, updateEvent)
// app.get('/api/events/:event_id',checkAuthentication, listUserEvents)




app.post('/api/events/:event_id/rsvps', checkAuthentication, createRsvp)
app.delete('/api/events/:event_id/rsvps', checkAuthentication, deleteRsvp)
app.get('/api/users/:user_id/rsvps', listByUserRsvp)

const errorHandler = (err, req, res, next) => {
    console.error(err);
    res.status(500).send({ message: 'Internal Server Error' });
};
app.use(errorHandler);

app.listen(port, () => console.log(`Server is listening on http://localhost:${port}`));