import { app } from "./app";
import { config } from "./lib/config";

/**
 * Starts the HTTP server on configured port.
 */
app.listen(config.port, () => {
  console.log(`API listening on http://localhost:${config.port}`);
});
