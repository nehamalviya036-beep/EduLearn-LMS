import { createRequire } from "module";

const require = createRequire(import.meta.url);
const app = require("../backend-final/app");

export default app;
