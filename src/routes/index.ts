import fs from "fs";
import path from "path";
import { Router, Request, Response } from "express";

const routers = Router();

async function loadRoutes() {
  const routes = fs.readdirSync(__dirname);

  for (const route of routes) {
    const routePath = path.join(__dirname, route);

    if (fs.lstatSync(routePath).isDirectory()) {
      const modulePath = `./${route}/index.js`; // IMPORTANT
      const routeModule = await import(modulePath);
      routers.use(`/${route}`, routeModule.default);
    }
  }
}

// 🔥 call async loader
loadRoutes();

routers.get("/health-check", (req: Request, res: Response) => {
  return res.status(200).json({ success: true, message: "router health: OK" });
});

export default routers;
