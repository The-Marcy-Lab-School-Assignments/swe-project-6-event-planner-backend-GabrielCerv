const rsvpModel = require('../models/rsvpModel');


const listByUserRsvp = async (req, res, next) => {
    try {
        const user_id = Number(req.params.user_id);
        const rsvp = await rsvpModel.listByUser(user_id)
        res.status(200).send(rsvp);
    } catch (err) {
        next(err);
    }
};

const createRsvp = async (req, res, next) => {
    try {
        const { event_id } = req.params;
        const rsvp = await rsvpModel.create(req.session.userId, event_id)
        res.status(201).send(rsvp);
    } catch (err) {
        next(err);
    }
};

const deleteRsvp = async (req, res, next) => {
    try {
        const { event_id } = req.params;
        const rsvp = await rsvpModel.destroy(req.session.userId, event_id)
        res.status(201).send(rsvp);
    } catch (err) {
        next(err);
    }
};

module.exports = { createRsvp, deleteRsvp, listByUserRsvp }