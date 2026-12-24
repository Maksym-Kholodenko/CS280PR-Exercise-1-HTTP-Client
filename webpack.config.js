import { resolve } from "node:path";

export default {
  mode: "development",
  target: "node",
  entry: {
    app: "./app.js",
    index: "./index.js",
  },
  output: {
    path: resolve("dist"),
    filename: "[name].cjs",
    clean: true,
  },
  // Node loads Express from node_modules. Webpack bundles the local library.
  externals: { express: "commonjs express" },
  devtool: false,
};
