# Cameek.W3CssJs.Phaser

![NuGet](https://img.shields.io/nuget/v/Cameek.W3CssJs.Phaser?label=NuGet\&logo=nuget)
![.NET](https://img.shields.io/badge/.NET-10.0-blue?logo=dotnet)

**Cameek.W3CssJs.Phaser** is a Razor Class Library (RCL) providing static assets (JavaScript) for [Phaser](https://phaser.io/), a popular HTML5 game framework. It makes it simple to add high-performance 2D games and interactive visualizations to your Blazor WebAssembly and Blazor Server applications.

## Run the samples

Open [Cameek.W3CssJs.Phaser.slnx](Cameek.W3CssJs.Phaser.slnx) with the .NET 10 SDK.
The [.NET 10 library](Cameek.W3CssJs.Phaser/) provides the package assets. Both hosts use the
[same Razor sample pages](samples/Cameek.W3CssJs.Phaser.Samples/Pages/). Steer a scene, explore Arcade Physics, and compare animation tweens.

| Host | Project directory | Local address |
| --- | --- | --- |
| Interactive Blazor Server | [WebServer](samples/Cameek.W3CssJs.Phaser.Samples.WebServer/) | `http://localhost:5094` |
| Standalone WebAssembly PWA | [WebAssembly](samples/Cameek.W3CssJs.Phaser.Samples.WebAssembly/) | `http://localhost:5038` |

In either host directory run `dotnet run --configuration Release`, or `dotnet watch`
for Hot Reload. Run67’s **Run** and **Run & Watch** favorites run the same commands.
[Run67 project actions](.run67/README.md)

To try the PWA offline, publish from the repository root:

```sh
dotnet publish samples/Cameek.W3CssJs.Phaser.Samples.WebAssembly -c Release -o artifacts/wasm
```

Serve `artifacts/wasm/wwwroot/` on localhost or HTTPS with an `index.html` fallback.
Visit once online, wait for service worker activation, then disconnect and reload a
sample page. The [WebAssembly Dockerfile](samples/Cameek.W3CssJs.Phaser.Samples.WebAssembly/Dockerfile)
includes this routing setup. Build either host’s Dockerfile with the repository root as its context.

To pack the library with its .NET 10 SDK, run `bash .scripts/pack-library.sh`
from the repository root. Packages are written to `artifacts/nuget/`.

## Private container images

| Sample host | GHCR image |
| --- | --- |
| WebServer | `ghcr.io/cameekorg/cameek-w3cssjs-phaser-webserver-test` |
| WebAssembly PWA | `ghcr.io/cameekorg/cameek-w3cssjs-phaser-webassembly-test` |

Run **Publish private Phaser test images** from `main` in GitHub Actions for an image-only release.
Pushing a `vMAJOR.MINOR.PATCH` tag matching the wrapper version triggers both the image and NuGet workflows.
The image workflow tests each host on Linux x64, then publishes x64 and Arm64 images tagged with the
wrapper version and `sha-<full Git commit>`. For the newest stable Git tag, `:latest` points to the same image as the version tag. Both hosts listen on port `8080`.
Sign in to GHCR with package read access to pull them. [Image workflow](.github/workflows/publish-test-images.yml)

---

## ✨ Features

* Ships **Phaser 3.90.0** minified JS
* Easy integration for building 2D games and interactive experiences in Blazor
* Hosted under `_content/Cameek.W3CssJs.Phaser` for straightforward referencing in Blazor apps
* Ideal for educational, experimental, and commercial Blazor projects needing advanced JS game engines

## Bundled assets and refresh

This package bundles **Phaser 3.90.0**, the latest stable release in the existing
3.x major version. Package **3.90.1** refreshes the download helpers and matching
upstream license while retaining the Phaser 3 engine and existing asset URLs.

The standalone script and matching MIT license come from the version-pinned
[official npm distribution](https://www.npmjs.com/package/phaser/v/3.90.0) through
jsDelivr. Consumers use the packaged files and do not require CDN access.

Refresh the checked-in assets from the repository root:

```bash
bash Cameek.W3CssJs.Phaser/.scripts/download-assets.sh
```

On Windows, run `Cameek.W3CssJs.Phaser\.scripts\download-assets.bat`. Both scripts
fail on HTTP errors and download the script and license before replacing package
files. Their version tracks the bundled engine; the NuGet wrapper can receive
independent patch increments.

---

## 📦 Installation

Install from NuGet:

```bash
dotnet add package Cameek.W3CssJs.Phaser --version 3.91.3
```

Or reference directly in your `.csproj`:

```xml
<PackageReference Include="Cameek.W3CssJs.Phaser" Version="3.91.3" />
```

---

## 🛠 Usage

In your `index.html` (Blazor WebAssembly) or `_Host.cshtml` (Blazor Server), include Phaser asset:

```html
<script src="_content/Cameek.W3CssJs.Phaser/js/phaser.min.js"></script>
```

### Example Usage

Create a basic Phaser scene using JS interop:

**wwwroot/scripts/phaser-demo.js**

```js
window.createPhaserGame = function (elementId) {
    new Phaser.Game({
        type: Phaser.AUTO,
        width: 400,
        height: 300,
        parent: elementId,
        scene: {
            create: function () {
                this.add.text(100, 140, "Hello Phaser!", { font: "24px Arial", color: "#0099ff" });
            }
        }
    });
};
```

**In your Blazor component:**

```razor
@inject IJSRuntime JS

<div id="phaserGame"></div>

@code {
    protected override async Task OnAfterRenderAsync(bool firstRender)
    {
        if (firstRender)
        {
            await JS.InvokeVoidAsync("createPhaserGame", "phaserGame");
        }
    }
}
```

---

## 💡 Tip: Blazor JS Interop

Wrap your Phaser startup code in a JS function and call it from Blazor for best results.
You can also manage Phaser scenes and assets from your Blazor components with custom interop methods.

---

## 📄 License

Phaser is licensed under the MIT License. See the [LICENSE-phaser.txt](https://github.com/phaserjs/phaser/blob/v3.90.0/LICENSE.md) file included in this package for details.

---

## 👤 Author

Created and maintained by [CameekOrg](https://github.com/cameekorg). This project is intended for use across internal Cameek solutions.

---

## 📬 Related Projects

* [Cameek.W3CssJs.Gsap](https://www.nuget.org/packages/Cameek.W3CssJs.Gsap) – GSAP animation RCL for Blazor
* [Phaser](https://phaser.io/) – The fast, robust HTML5 game framework
