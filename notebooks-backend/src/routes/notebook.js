const express = require('express');
const mongoose = require('mongoose');
const { Notebook } = require('../models/notebook');

const notebookRouter = express.Router();

const validateId = (req, res, next) => {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
        return res.status(404).json({ error: 'Notebook not found.' });
    }

  next();
};


notebookRouter.post('/', async (req, res) => {
    const { name, description } = req.body;
    if (!name) {
        return res.status(400).json({ err: "name is not provided"});
    }

    try {
        const notebook = new Notebook({ name, description});
        await notebook.save();

        return res.status(201).json(notebook);

    } catch (error) {
        return res.status(500).json({ err: error })
    }
});

notebookRouter.get('/', async (req, res) => {
    try {
        const notebooks = await Notebook.find();
        return res.status(200).json(notebooks);
    } catch (error) {
        return res.status(500).json({ err: error })
    }
});

notebookRouter.get('/health', (req, res) => {
    return res.status(200).send('Hello from notebooks backend!');
});

notebookRouter.get('/:id', validateId, async (req, res) => {
    try {
        const notebook = await Notebook.findById(req.params.id);
        if (!notebook) {
            return res.status(404).json({ err: 'id not found'});
        }
        return res.status(200).json(notebook);
    } catch (error) {
        return res.status(500).json({ err: error });
    }
});

notebookRouter.put('/:id', validateId, async (req, res) => {
    const { id } = req.params;
    try {
        const existing = await Notebook.findById(id);
        if (!existing) {
            return res.status(404).json({ err: 'id not found'});
        }
        const { name, description } = req.body;
        const notebook = await Notebook.findByIdAndUpdate(id, { name, description }, { new: true });
        return res.status(200).json(notebook);
    } catch (error) {
        return res.status(500).json({ err: error });
    }
});

notebookRouter.delete('/:id', validateId, async (req, res) => {
    const { id } = req.params;
    try {
        const existing = await Notebook.findById(id);
        if (!existing) {
            return res.status(404).json({ err: 'id not found'});
        }
        await Notebook.findByIdAndDelete(id);
        return res.status(204).json({ message: 'deleted successfully'});
    } catch (error) {
        return res.status(500).json({ err: error });
    }
});

module.exports = {
    notebookRouter
};