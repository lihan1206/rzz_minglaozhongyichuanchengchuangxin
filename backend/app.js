const express = require('express');
const cors = require('cors');
const authRouter = require('./routes/auth');
const doctorsRouter = require('./routes/doctors');
const casesRouter = require('./routes/cases');
const prescriptionsRouter = require('./routes/prescriptions');
const thoughtsRouter = require('./routes/thoughts');
const analyticsRouter = require('./routes/analytics');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());

app.use('/api/auth', authRouter);
app.use('/api/doctors', doctorsRouter);
app.use('/api/cases', casesRouter);
app.use('/api/prescriptions', prescriptionsRouter);
app.use('/api/thoughts', thoughtsRouter);
app.use('/api/analytics', analyticsRouter);

// Global Error Handling
app.use((err, req, res, next) => {
  res.status(500).json({
    message: 'An unexpected database or server error occurred',
    error: process.env.NODE_ENV === 'production' ? {} : err.message
  });
});

app.listen(PORT, () => {
  // Listen on all network interfaces
});
