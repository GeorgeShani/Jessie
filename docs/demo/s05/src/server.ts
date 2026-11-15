import path from "node:path";
import { createApp } from "./app";
import { createStore } from "./store";

const store = createStore(path.join(import.meta.dirname, "..", "data", "books.json"));
const app = createApp({ store });

const port = Number(process.env.PORT ?? 3000);
app.listen(port, () => console.log(`http://localhost:${port}`));
