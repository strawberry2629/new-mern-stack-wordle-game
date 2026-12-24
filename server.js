

const express = require('express');
const dotenv = require('dotenv');
dotenv.config({ path: './config.env' });
const mongoose = require('mongoose');


const cors = require('cors');



//express app
const app = express();
app.use(cors());
app.use(express.json());

//connect to MongoDB
mongoose.connect(process.env.MONGO_URI)
  .then(() => console.log('MongoDB connected'))
  .catch(err => console.error('MongoDB connection error:', err)); 
   
//defin model
const Word = mongoose.model('Word', new mongoose.Schema({
  which: String,}),
  '5letterwords'
);

const User = mongoose.model('User', new mongoose.Schema({ 
  name: { type: String, required: true, unique: true  },
  password: { type: String, required: true},
  solved: [String]}), 
  
  'users'); //mdb collction name
 
  //api to fetch unsolved words by user
  app.get('/get-unsolved-words/:name', async (req, res) => {
    const {name} = req.params; //get name from URL parameters
    if (!name || name === 'Guest') {
      try{ 
        const count = await Word.countDocuments(); //doc count
        if (count === 0) {
          return res.status(404).json({ message: 'No words found' });
        }
        const randomIndex = Math.floor(Math.random() * count); //random index
        const randomWord = await Word.findOne().skip(randomIndex);
        if (randomWord) {
          res.json({ word: randomWord.which });
        } else {
          res.status(404).json({ message: 'No words found' });
        }
      } catch (error) {
        console.error('Error fetching words:', error);
        res.status(500).json({ message: 'Error fetching word' });

      }
    } else {
      try {
        const user = await User.findOne({ name: name });
        if (!user) {
          return res.status(404).json({ message: 'User not found' });
        }

        const count = await Word.countDocuments({ which: { $nin: user.solved } }); //count unsolved words
        if (count === 0) {
          return res.status(404).json({ message: 'No unsolved words found' });
        }

        const randomIndex = Math.floor(Math.random() * count); //random index
        const randomWord = await Word.findOne({ which: { $nin: user.solved } }).skip(randomIndex);
        if (randomWord) {
          res.json({ word: randomWord.which });
        } else {
          res.status(404).json({ message: 'No unsolved words found' });
        }
      } catch (error) {
        console.error('Error fetching unsolved words:', error);
        res.status(500).json({ message: 'Internal server error' });
      }
    }
  });

  //api for usersignup
  app.post('/signup', async (req, res) => {
    const { name, password } = req.body;

    if (!name || !password) {
      return res.status(400).json({ message: 'Name and password are required' });
    }

    try {
      const existingUser = await User.findOne({ name });
      if (existingUser) {
        return res.status(400).json({ message: 'User already exists' });
      }

      const newUser = new User({ name, password, solved: [] });
      await newUser.save();
      res.status(201).json({ message: 'User created successfully' });
    } catch (error) { 
      console.error('Error during signup:', error);
      res.status(500).send("Error during signup");
    }
  });

  //api for user login
  app.post('/login', async (req, res) => {
    const { name, password } = req.body;

    if (!name || !password) {
      return res.status(400).json({ message: 'Name and password are required' });
    }

    try {
      const user = await User.findOne({ name: name, password: password });
      if (user) {
        res.json({pos: true, message: 'Login successful' });
      } else {
        res.status(401).json({pos: false, message: 'Invalid credentials' });
      }
    } catch (error) {
      console.error('Error during login:', error);
      res.status(500).send("Error during login");
    }
  });


  //api to add a word to user solved array
  app.post('/user/:name/solved', async (req, res) => {
    const { name } = req.params;
    const { word } = req.body;

    if (name !== 'Guest') {
      try {
        //find user
        const user = await User.findOne({ name: name });
        if (!user) {
          return res.status(404).json({ message: 'User not found' });
        }

        //check if word is already solved
        if (user.solved.includes(word)) {
          return res.status(400).json({ message: 'Word already solved' });
        }

        //add word to solved array
        user.solved.push(word);
        await user.save();
        res.json({ message: 'Word added to solved list' });
      } catch (error) {
        console.error('Error adding solved word:', error);
        res.status(500).json({ message: 'Error updating solved words' });
      }
    } else {
      res.status(400).json({ message: 'Guest no addition required' });
    }

  });


const port = 3000;
app.listen(port, () => {
  console.log(`Server is running on port ${port}`);
});
