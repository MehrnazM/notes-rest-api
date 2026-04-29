const express = require('express');
const mongoose = require('mongoose');
const { notebookRouter } = require('./routes/notebook');
const bodyParser = require('body-parser');

const app = express();
app.use(bodyParser.json());
app.use('/api/notebooks', notebookRouter);

const port = process.env.PORT;

console.log('Connecting to DB');
mongoose.connect(process.env.DB_URL, 
    { connectTimeoutMS: 500 }).then(() => {
        app.listen(port, () => {
            console.log(`listening on port ${port}`)
        })
        console.log('Connected to DB')
    })
    .catch((err) => {
        console.log('Something went wrong!')
        console.log(err)
    })

