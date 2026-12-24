const { execute, port, log } = require("./common");
const express = require("express");
const app = express();

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
if (log) {
    app.use((req, res, next) => {
        log(req.method, req.path, req.params, req.query);
        next();
    });
}
app.get("/welcome", async (req, res) => { res.json(await execute()); });
app.listen(port);
