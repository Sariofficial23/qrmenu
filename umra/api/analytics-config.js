'use strict';
module.exports = (_req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  const id = process.env.META_PIXEL_ID || process.env.NEXT_PUBLIC_META_PIXEL_ID || '';
  return res.status(200).json({pixelId: /^\d{5,20}$/.test(id) ? id : ''});
};
