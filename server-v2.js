app.use(express.json({ limit: "20kb" }));
app.get("/", (req, res) => {
  res.sendFile("index.html", {
    root: process.cwd()
  });
});
app.use(express.json({ limit: "20kb" }));

app.get("/", (req, res) => {
  res.sendFile("index.html", {
    root: process.cwd()
  });
});