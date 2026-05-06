const eventModel = require('../models/rsvpModel');


const listByUserRsvp = async (req, res, next) => {
    try {
        const { user_id } = req.body;
        const rsvp = await rsvpModel.listByUser(user_id)
        res.status(200).send(rsvp);
    } catch (err) {
        next(err);
    }
};

const createRsvp = async (req, res, next) => {
    try {
        const { event_id } = req.body;
        const rsvp = await rsvpModel.listByUser(req.session.user_id, event_id)
        res.status(201).send(rsvp);
    } catch (err) {
        next(err);
    }
};

const deleteRsvp = async (req, res, next) => {
    try {
        const { event_id } = req.body;
        const rsvp = await rsvpModel.destroy(req.session.user_id, event_id)
        res.status(201).send({ message: `RSVP deleted` });
    } catch (err) {
        next(err);
    }
};