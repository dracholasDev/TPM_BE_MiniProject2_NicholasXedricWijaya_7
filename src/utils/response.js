// Format response yang seragam, jadi frontend selalu tahu bentuk datanya.

export const sendSuccess = (res, data, message = "Berhasil", statusCode = 200) =>
  res.status(statusCode).json({ success: true, message, data });

export const sendError = (res, statusCode, message, errors = null) =>
  res.status(statusCode).json({ success: false, message, ...(errors && { errors }) });
