import { RequestHandler, Router } from "express";
import genralService from "./genralService";

const generalRoute = Router();

generalRoute.post("/subscribe", genralService.subscribe as RequestHandler);

export { generalRoute };
