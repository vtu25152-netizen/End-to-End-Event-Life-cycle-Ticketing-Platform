export const isAuthenticated = (req, res, next) => {
  if (req.session && req.session.userId) {
    return next();
  }
  return res.status(401).json({ error: 'Unauthorized. Please login first.' });
};

export const isAdmin = (req, res, next) => {
  if (req.session && req.session.userId && req.session.role === 'admin') {
    return next();
  }
  return res.status(403).json({ error: 'Forbidden. Admin access required.' });
};

export const isOrganizer = (req, res, next) => {
  if (req.session && req.session.userId && (req.session.role === 'organizer' || req.session.role === 'admin')) {
    return next();
  }
  return res.status(403).json({ error: 'Forbidden. Organizer access required.' });
};

export const isAttendee = (req, res, next) => {
  if (req.session && req.session.userId) {
    return next();
  }
  return res.status(403).json({ error: 'Forbidden. User access required.' });
};
