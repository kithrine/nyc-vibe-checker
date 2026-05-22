const express = require('express');
const cors = require('cors');
const vibeRouter = require('./routes/vibe');

const app = express();
app.use(cors());
app.use(express.json());
app.use('/api/vibe', vibeRouter);

module.exports = app;

if (require.main === module) {
  app.listen(3001, () => console.log('Server running on http://localhost:3001'));
}
