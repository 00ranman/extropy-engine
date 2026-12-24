import { app } from './app.js';

const PORT = Number(process.env.PORT ?? 4031);
app.listen(PORT, () => {
  console.log(`[merchant-till] cash still rings. EP dies in the sale. :${PORT}`);
});
