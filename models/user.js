const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
  username: {
    type: String,
    required: true,
  },
  hashedPassword: {
    type: String,
    required: true,
  },
});

userSchema.set('toJSON', {
  // this method is called when the document is converted to JSON (e.g., when sending a response)
  transform: (document, returnedObject) => {
    delete returnedObject.hashedPassword;
  } // we remove the hashedPassword field when returning the user object
});

module.exports = mongoose.model('User', userSchema);
