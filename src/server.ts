import app from "./app.js";
import { env } from "./config/env.js";
import { testConnection } from "./config/db.js";
app.listen(env.PORT, () => {
  console.log(`EventHive server running on port ${env.PORT}`);
  testConnection();
});
