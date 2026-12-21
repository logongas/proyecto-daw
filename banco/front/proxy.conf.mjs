// `ng serve` manda /api al back: el navegador ve un solo origen y la cookie funciona sin CORS.
export default {
  '/api': {
    target: `http://localhost:${process.env.BACK_PORT ?? 8080}`,
    secure: false,
    changeOrigin: false,
  },
};
