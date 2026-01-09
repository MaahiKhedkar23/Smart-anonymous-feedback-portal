const path = require("path");
require("dotenv").config();

const ENABLE_VISUAL_EDITS = process.env.REACT_APP_ENABLE_VISUAL_EDITS === "true";
const ENABLE_HEALTH_CHECK = process.env.ENABLE_HEALTH_CHECK === "true";

module.exports = {
  webpack: {
    alias: {
      "@": path.resolve(__dirname, "src"),
    },
    configure: (config) => {
      // Remove WebSocket/HMR plugins completely if visual edits disabled
      if (!ENABLE_VISUAL_EDITS) {
        config.plugins = config.plugins.filter(
          (p) => p.constructor.name !== "HotModuleReplacementPlugin"
        );
      }

      return config;
    },
  },

  devServer: (serverConfig) => {
    // Disable WebSocket dev server if visual edits disabled
    if (!ENABLE_VISUAL_EDITS) {
      serverConfig.hot = false;
      serverConfig.liveReload = false;
      serverConfig.client = {
        webSocketURL: "auto://0.0.0.0:0/ws", // force-disable WS
      };
    }

    return serverConfig;
  },
};
