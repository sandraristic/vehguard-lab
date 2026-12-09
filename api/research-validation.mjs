export default (_req, res) => {
  res.statusCode = 403;
  res.setHeader('Cache-Control', 'no-store');
  res.setHeader('Content-Type', 'application/json');
  res.end(JSON.stringify({ error: 'Server-side validation is disabled in public demo mode. Use the local application or Python CLI.' }));
};
