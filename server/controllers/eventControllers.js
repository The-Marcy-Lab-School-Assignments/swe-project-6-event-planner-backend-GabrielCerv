const eventModel = require('../models/eventModel');

const listEvents = async (req, res, next) => {
    try {
        const events = await eventModel.list()
        res.status(200).send(events);
    } catch (err) {
        next(err);
    }
};
const listUserEvents = async (req, res, next) => {
    try {
        const user_id = Number(req.params.user_id);
        const events = await eventModel.listByUser(user_id)
        res.status(200).send(events);
    } catch (err) {
        next(err);
    }
};

const createEvent = async (req, res, next) => {
    try {
        const { title, description, date, location, event_type, max_capacity } = req.body;
        const event = await eventModel.create(req.session.userId, title, description, date, location, event_type, max_capacity);
        res.status(201).send(event);
    } catch (err) {
        next(err);
    }
};


const updateEvent = async (req, res, next) => {
    try {
        const { title, description, date, location, event_type, max_capacity } = req.body;
        const events = await eventModel.update(req.session.userId, title, description, date, location, event_type, max_capacity)
        res.status(200).send(events);
    } catch (err) {
        next(err);
    }
};

const deleteEvent = async (req, res, next) => {
    try {
        const { title, description, date, location, event_type, max_capacity } = req.body;
        const events = await eventModel.delete(req.session.userId, title, description, date, location, event_type, max_capacity)
        res.status(200).send(events);
    } catch (err) {
        next(err);
    }
};


module.exports = { listEvents, listUserEvents, createEvent, updateEvent, deleteEvent }