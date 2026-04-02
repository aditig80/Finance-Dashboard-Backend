const express = require('express');
const app = express();
app.use(express.json());
app.use('/api/users', require('./routes/users'));
app.use('/api/auth',         require('./routes/auth'));
app.use('/api/transactions', require('./routes/transactions'));
app.use('/api/dashboard',    require('./routes/dashboard'));

module.exports = app;