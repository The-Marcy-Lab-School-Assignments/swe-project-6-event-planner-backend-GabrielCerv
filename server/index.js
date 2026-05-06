const eventModel = require('./models/eventModel')

const test = async () => {
    console.log(await eventModel.list()); // list all events with username and rsvp_count

    // more model methods...

    // Kill the process (the open pool connections) after running queries
    process.exit();
}
test();