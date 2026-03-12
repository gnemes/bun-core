import { app } from "./infrastructure/http/app";
import { env } from "./infrastructure/config/env";

app.listen(env.PORT);

console.log(`API running at http://localhost:${env.PORT}`);
