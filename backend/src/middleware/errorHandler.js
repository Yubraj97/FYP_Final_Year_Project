// One place that turns any error into a clear JSON message.
module.exports = (err, req, res, next) => {
  console.error(err);
  if (err.code === 11000) return res.status(400).json({ message: 'That email already exists' });
  if (err.name === 'ValidationError') return res.status(400).json({ message: err.message });
  res.status(500).json({ message: 'Something went wrong on the server' });
};
