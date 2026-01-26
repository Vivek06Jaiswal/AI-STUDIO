// Global error handling middleware
// Ye middleware application ke saare errors handle karta hai
exports.errorHandler = (err, req, res, next) => {
  // Console me complete error stack print kar rahe hain
  console.error(err.stack);

  // Client ko proper error response bhej rahe hain
  res.status(500).json({
    message: err.message || "Server Error",
  });
};
