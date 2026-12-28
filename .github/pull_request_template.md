<!-- You can write in any language. -->

## Summary of changes

<!-- What you changed and why, in two or three lines. The diff takes the place of a file list. -->

## Related issues

<!-- e.g. Closes #12. If there are none, "None". -->

## Checklist

- [ ] `cargo test --workspace` passes
- [ ] `node --test tests/*.test.mjs app/*.test.mjs` passes (if you changed `relay/`, `cd relay && bun test core.test.ts` too)
- [ ] I started the server and actually used the changed path. How I checked: <!-- e.g. open a session, click a card → through to the answer arriving -->
- [ ] If I changed the frontend (`app/markdown.jsx`, `app/icons.mjs`, etc.), I ran `npm run build` and committed the `app/assets/` changes together with it
- [ ] If I changed the UI, `npm run check:design` passes in all five languages (`docs/design-check.md`)
- [ ] If I changed `prompt/docent.md`, I noted in the README and the installation guide that `docent install-omp` needs to be run again (the core does not use host, tool or path names)
- [ ] I added an entry to `CHANGELOG.md`
- [ ] If this change alters a decision, I wrote a new ADR in `docs/decisions/` (do not quietly reverse an existing ADR's conclusion in the docs)
- [ ] No secrets, personal session records or personal paths are in the code, docs or screenshots
- [ ] Commit messages use a prefix such as `feat:`, `fix:` or `docs:`, and each commit does only one thing

## Remaining work / decisions needed

<!-- If there is nothing, "None". Otherwise, say what needs to be decided and by whom. -->
