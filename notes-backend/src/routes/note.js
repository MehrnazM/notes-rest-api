const express = require('express');
const mongoose = require('mongoose');
const axios = require('axios');
const { Note } = require('../models/note');

const notebooksApiUrl = process.env.NOTEBOOKS_API_URL;
const noteRouter = express.Router();

const validateId = (req, res, next) => {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
        return res.status(404).json({ error: 'Note not found.' });
    }

  next();
};


noteRouter.get('/health', (req, res) => {
    return res.status(200).send('Hello from notes backend!');
});

noteRouter.post('/', async (req, res) => {
    const { title, content, notebookId } = req.body;
    let validatedNotbookId = null;

    if (!notebookId) {
        console.info({
            message: 'Notebook ID not provided. Storing note without notebook'
        });
    } else if (!mongoose.Types.ObjectId.isValid(notebookId)){
        return res.status(400).json({ error: 'Notebook ID not valid ', notebookId});
    } else {
        try {
            await axios.get(`${notebooksApiUrl}/${notebookId}`);
        } catch (err) {
            const jsonError = err.toJSON();
            if (jsonError.status === 404){
                return res
                    .status(400)
                    .json({ error: 'Notebook not found ', notebookId}); 
            } else {
                console.error({ 
                    message: 'Error verifying the notebookID. Upstream notebooks service not available.',
                    notebookId,
                    error: err.message,
                });
            }
        } finally {
            validatedNotbookId = notebookId;
        }
    }

    if (!title || !content) {
        return res.status(400).json({ err: 'title and content are required.' })
    }

    try {
        const note = new Note({ title: title, content: content, notebookId: validatedNotbookId });
        await note.save();
        return res.status(201).json(note);
    } catch (error) {
        return res.status(500).json({ err: error })
    }
});

noteRouter.get('/', async (req, res) => {
    try {
        const notes = await Note.find();
        return res.status(200).json(notes);
    } catch (error) {
        return res.status(500).json({ err: error })
    }
});

noteRouter.get('/:id', validateId, async (req, res) => {
    try {
        const note = await Note.findById(req.params.id);
        if (!note) {
            return res.status(404).json({ err: 'id not found'});
        }
        return res.status(200).json(note);
    } catch (error) {
        return res.status(500).json({ err: error });
    }
});

noteRouter.put('/:id', validateId, async (req, res) => {
    
    const { id } = req.params;
    const { title, content, notebookId } = req.body;

    try {
        const existing = await Note.findById(id);
        if (!existing) {
            return res.status(404).json({ err: 'id not found' })
        }

        const note = await Note.findByIdAndUpdate(id, { title, content }, { new: true});
        return res.status(200).json(note);

    } catch (error) {
        return res.status(500).json({ err: error });
    }
});

noteRouter.delete('/:id', validateId, async (req, res) => {
    const { id } = req.params;
    try {
        const existing = await Note.findById(id);
        if (!existing) {
            return res.status(404).json({ err: 'id not found'});
        }
        await Note.findByIdAndDelete(id);
        return res.status(204).json({ message: 'deleted successfully'});
    } catch (error) {
        return res.status(500).json({ err: error });
    }
});


module.exports = {
    noteRouter
};