# Developing Cameek.W3CssJs.Phaser

## Project layout

- `Cameek.W3CssJs.Phaser/` contains the Razor class library published to NuGet.
- `samples/Cameek.W3CssJs.Phaser.Samples/` contains demo pages and components shared by both hosts. Add new demos here so they run in both environments.
- `samples/Cameek.W3CssJs.Phaser.Samples.WebServer/` and `samples/Cameek.W3CssJs.Phaser.Samples.WebAssembly/` contain the server host and standalone WebAssembly PWA. Keep hosting, startup and PWA assets in the appropriate host.

Refresh Phaser and its MIT notice with `bash Cameek.W3CssJs.Phaser/.scripts/download-assets.sh` from the repository root. Keep the public `PathsPhaser` asset URLs working and exercise the sample game in both hosts after an engine update.

## Build and verify

Use the SDK selected by `global.json`. From the repository root, build all four projects and run the release and project script tests.

```bash
dotnet build Cameek.W3CssJs.Phaser.slnx -c Release
bash .scripts/test-release-scripts.sh
bash .scripts/test-project-scripts.sh
```

To try a change in a browser, start either host with `dotnet run --project samples/Cameek.W3CssJs.Phaser.Samples.WebServer` or `dotnet run --project samples/Cameek.W3CssJs.Phaser.Samples.WebAssembly`. The Run67 favorites include Run and Watch for each host. When editing a flow, show the native command and arguments, give each step a brief purpose comment and an emoji title, and leave a blank line between steps. [Run67 actions](.run67/README.md)

## Package and release

- `bash .scripts/pack-library.sh` writes local NuGet artifacts under `artifacts/nuget/`. Verify the packaged assets and license notices when changing distribution contents.
- The library project holds the package version. Release tags use `v<version>`. The NuGet workflow verifies the tag, and the image workflow smoke-tests both sample hosts and checks GHCR package visibility. Follow the workflow conventions when editing these jobs. [Workflow instructions](.github/AGENTS.md)
