// models/hoot.js

const mongoose = require('mongoose');

const commentSchema = new mongoose.Schema(
  {
    text: {
      type: String,
      required: true
    },
    author: { type: mongoose.Schema.Types.ObjectId, ref: 'User' }
  },
  { timestamps: true }
);

const hootSchema =  mongoose.Schema({
    title: {
        type: String,
        required: true,
        trim: true,
    },
    text : {
        type: String,
        required: true,
        trim: true,
    },
    category: {
        type: String,
        enum : ['news', 'sports', 'games', 'movies', 'television'],
        required: true,
        trim: true,
    },
    author : {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User', },
    comments: [commentSchema],
    likes: {
        type: Number,
        default: 0,
    },
}, { timestamps: true });
    

module.exports =  mongoose.model('Hoot', hootSchema);



