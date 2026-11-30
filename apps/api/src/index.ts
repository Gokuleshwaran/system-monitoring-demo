import { createApp } from "./app";
import { loadApiConfig } from "./config";

const config = loadApiConfig();
createApp().listen(config.API_PORT, () => {
  console.log(`api listening on port ${config.API_PORT}`);
});
