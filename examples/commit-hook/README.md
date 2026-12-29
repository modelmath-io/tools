# Commit message helper

Suggests a commit message each time you run `git commit`. You can edit it before you save.

From your project folder:

```sh
cp path/to/prepare-commit-msg .git/hooks/prepare-commit-msg
chmod +x .git/hooks/prepare-commit-msg
```

With Ollama, your code stays on your computer. With a hosted service, your staged changes are sent to that company, so keep private or work code on `modelmath setup ollama`.

To stop using it, delete `.git/hooks/prepare-commit-msg`.
