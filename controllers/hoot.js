// controllers/hoots.js

const express = require("express");
const verifyToken = require("../middleware/verify-token.js");
const Hoot = require("../models/hoot.js");
const router = express.Router();

// add routes here
// controllers/hoots.js
router.get("/", verifyToken, async (req, res) => {
  try {
    const hoots = await Hoot.find()
    .populate("author")
    .sort({ createdAt: "desc"});
    res.status(200).json(hoots);
  }
  catch (error) {
    res.status(500).json({ error: "Server error" });
  }
});

router.post("/", verifyToken, async (req, res) => {
  try {
    req.body.author = req.user._id;
    const hoot = await Hoot.create(req.body);
    hoot._doc.author = req.user;
    res.status(201).json(hoot);
  }
  catch (error) {
    res.status(500).json({ error: "Server error" });
  }
});

router.get("/:hootId", verifyToken, async (req, res) => {
  try {
    const hoot = await Hoot.findById(req.params.hootId).populate("author");
    res.status(200).json(hoot);

  }
  catch (error) {
    res.status(500).json({ error: "Server error" });
  }
});

router.put("/:hootId", verifyToken, async (req, res) => {
  try {
    const hoot = await Hoot.findById(req.params.hootId);

    if(!hoot.author.equals(req.user._id)) {
      return res.status(403).json({ error: "You do not have permission to edit this hoot." });
    }
    // update the hoot
    const updatedHoot = await Hoot.findByIdAndUpdate(
      req.params.hootId,
      req.body,
      { new: true }
    );
    res.status(200).json(updatedHoot);
  }
  catch (error) {
    res.status(500).json({ error: "Server error" });
  }
});

router.delete("/:hootId", verifyToken, async (req, res) => {
  try {
    // now we populate the author field of the hoot document by adding .populate('author') to the findById() method

    const hoot = await Hoot.findById(req.params.hootId).populate([
      'author',
      'comments.author'
    ]);

    if (!hoot.author.equals(req.user._id)) {
      return res.status(403).send("You're not allowed to do that!");
    }

    const deletedHoot = await Hoot.findByIdAndDelete(req.params.hootId);
    res.status(200).json(deletedHoot);
  } catch (err) {
    res.status(500).json({ err: err.message });
  }
});

router.post("/:hootId/comments", verifyToken, async (req, res) => {
  /*As we did when creating hoots, we’ll first append req.user._id to req.body.author. This updates the form data that will be used to create the resource, and ensures that the logged in user is marked as the author of a comment.

Next we’ll call upon the Hoot model’s findById() method. The retrieved hoot is the parent document we wish to add a comment to.

Because comments are embedded inside hoot’s, 
the commentSchema has not been compiled into a model. 
As a result, we cannot call upon the create() method to produce a new comment. 
Instead, we’ll use the Array.prototype.push() method, provide it with req.body, and add the new comment data to the comments array inside the hoot document.

To save the comment to our database, we call upon the save() method of the hoot document instance.

After saving the hoot document, we locate the newComment using its position at the end of the hoot.comments array, append the author property with a user object, and issue the newComment as a JSON response.*/

try {
    req.body.author = req.user._id;
    const hoot = await Hoot.findById(req.params.hootId);
    hoot.comments.push(req.body);
    await hoot.save();
    const newComment = hoot.comments[hoot.comments.length - 1];
    newComment._doc.author = req.user;// this line populates the author field of the new comment with the user object from the request
    // respond with the new comment
    res.status(201).json(newComment);
  } catch (err) {
    res.status(500).json({ err: err.message });
  }
});

// controllers/hoots.js

// controllers/hoots.js

router.put("/:hootId/comments/:commentId", verifyToken, async (req, res) => {
  try {
    const hoot = await Hoot.findById(req.params.hootId);
    const comment = hoot.comments.id(req.params.commentId);

    // ensures the current user is the author of the comment
    if (comment.author.toString() !== req.user._id) {
      return res
        .status(403)
        .json({ message: "You are not authorized to edit this comment" });
    }

    comment.text = req.body.text;
    await hoot.save();
    res.status(200).json({ message: "Comment updated successfully" });
  } catch (err) {
    res.status(500).json({ err: err.message });
  }
});

// controllers/hoots.js

router.delete("/:hootId/comments/:commentId", verifyToken, async (req, res) => {
  try {
    const hoot = await Hoot.findById(req.params.hootId);
    const comment = hoot.comments.id(req.params.commentId);

    // ensures the current user is the author of the comment
    if (comment.author.toString() !== req.user._id) {
      return res
        .status(403)
        .json({ message: "You are not authorized to edit this comment" });
    }

    hoot.comments.remove({ _id: req.params.commentId });
    await hoot.save();
    res.status(200).json({ message: "Comment deleted successfully" });
  } catch (err) {
    res.status(500).json({ err: err.message });
  }
});






module.exports = router;
