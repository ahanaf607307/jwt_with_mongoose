import { Router } from "express";
import { userRoutes } from "../controllers/users.controller";

const routes = Router();

routes.use("/users", userRoutes);

export default routes;
