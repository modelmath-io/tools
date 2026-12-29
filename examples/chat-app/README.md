# Chat app

A small chat page that runs on the model you set up, on your own computer or a hosted service. It has no dependencies.

```sh
modelmath run -- node server.js
```

Then open http://localhost:3000. With Ollama, your messages never leave your computer. With a hosted service, your key stays in the server and the page never sees it.

It accepts connections from your own computer only. Before you put something like this online, add sign-in and a limit per person, and read the service's terms. NVIDIA's free access, for example, is for testing only.
