const app = require("./app");

const PORT = process.env.PORT;

app.listen(PORT, () =>
  console.log(`
  [INFO] Server is fired up on port ${PORT} !
  `),
);
