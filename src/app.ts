import bodyParser from "body-parser";
import express, { Application, Request, Response } from "express";
import routes from "./routes";

const app: Application = express();
app.use(bodyParser.json());
app.use(bodyParser.urlencoded());

// this route from routes folder
app.use(routes);

app.get("/", (req: Request, res: Response) => {
  //   console.log(req);
  res.send("<h1>Server is running ✅</h1>");
});

export default app;
