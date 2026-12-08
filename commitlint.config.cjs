module.exports = {
  extends: ['@commitlint/config-conventional'],
  rules: {
    // escribimos los mensajes en español, así que no forzamos minúsculas en el asunto
    'subject-case': [0],
    'body-max-line-length': [1, 'always', 120],
  },
};
