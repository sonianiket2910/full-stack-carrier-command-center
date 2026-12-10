const express = require('express');
const dotenv = require('dotenv');
const path = require('path');


dotenv.config();

const connectDB = require('./config/db');
connectDB();

const app = express();

app.use(express.json());


app.use(express.static(path.join(__dirname, 'public')));


app.use('/api/auth', require('./routes/authRoutes'));
app.use('/api/internships', require('./routes/internshipRoutes'));

const PORT = process.env.PORT || 5000;
app.listen(PORT, function () {
  console.log('Server running on port ' + PORT);
});
