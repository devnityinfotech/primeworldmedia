import fs from "fs";
import path from "path";
import { Router, Request, Response } from "express";

const routers = Router();

async function loadRoutes() {
  const routesDir = __dirname; // this will be dist/routes at runtime
  const routes = fs.readdirSync(routesDir);

  for (const route of routes) {
    const fullPath = path.join(routesDir, route);

    if (fs.statSync(fullPath).isDirectory()) {
      const modulePath = `./${route}/index.js`; // 👈 MUST exist
      const routeModule = await import(modulePath);

      routers.use(`/${route}`, routeModule.default);
    }
  }
}

loadRoutes();

routers.get("/health-check", (req: Request, res: Response) => {
  res.status(200).json({ success: true, message: "router health: OK" });
});

export default routers;
