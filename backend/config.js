export const config = {
  groq: {
    apiKey: process.env.GROQ_API_KEY
  },
  server: {
    port: process.env.PORT || 3001,
    env: process.env.NODE_ENV || 'development'
  }
};
