const width = 720;
const height = 320;
const mint = 0x7de4bd;
const amber = 0xffc16f;
const violet = 0xb3a2ff;

function drawGrid(scene) {
    const grid = scene.add.graphics().lineStyle(1, 0x33505e);
    for (let x = 0; x < width; x += 40) grid.lineBetween(x, 0, x, height);
    for (let y = 0; y < height; y += 40) grid.lineBetween(0, y, width, y);
}

function label(scene, x, y, text) {
    return scene.add.text(x, y, text, {
        fontFamily: 'system-ui, sans-serif',
        fontSize: '18px',
        color: '#e8f5f4'
    });
}

function steering(scene, host, signal, report) {
    const stations = {
        dock: { x: 110, y: 210, name: 'Dock' },
        relay: { x: 352, y: 78, name: 'Relay' },
        beacon: { x: 594, y: 183, name: 'Beacon' }
    };
    for (const { x, y, name } of Object.values(stations)) {
        scene.add.circle(x, y, 20).setStrokeStyle(2, 0x587d86);
        label(scene, x, y + 27, name).setOrigin(.5, 0);
    }

    const target = scene.add.circle(110, 210, 16).setStrokeStyle(3, amber);
    const scout = scene.add.triangle(110, 210, 0, 0, 26, 11, 0, 22, mint);

    function steer(x, y, name) {
        scene.tweens.killTweensOf(scout);
        target.setPosition(x, y);
        const distance = Phaser.Math.Distance.Between(scout.x, scout.y, x, y);
        scout.rotation = Phaser.Math.Angle.Between(scout.x, scout.y, x, y);
        report('Flying to ' + name + '.');
        scene.tweens.add({
            targets: scout, x, y, duration: Math.max(120, distance * 2), ease: 'Sine.InOut',
            onComplete: () => report('Arrived at ' + name + '.')
        });
    }
    for (const button of host.querySelectorAll('[data-point]')) {
        const { x, y, name } = stations[button.dataset.point];
        button.addEventListener('click', () => steer(x, y, name), { signal });
    }
    scene.input.on('pointerdown', pointer => {
        const x = Phaser.Math.Clamp(Math.round(pointer.x), 16, width - 16);
        const y = Phaser.Math.Clamp(Math.round(pointer.y), 16, height - 16);
        steer(x, y, '(' + x + ', ' + y + ')');
    });
    report('At Dock.');
}

function physics(scene, host, signal, report) {
    const pucks = scene.physics.add.group();
    const platforms = scene.physics.add.staticGroup();
    platforms.add(scene.add.rectangle(222, 155, 175, 14, 0x87b3c4));
    platforms.add(scene.add.rectangle(526, 230, 195, 14, 0x87b3c4));
    scene.physics.add.collider(pucks, platforms);
    scene.physics.add.collider(pucks, pucks);

    const drop = host.querySelector('[data-drop]');
    const clear = host.querySelector('[data-clear]');
    const gravity = host.querySelector('[name="gravity"]');
    function updateStatus() {
        const count = pucks.getLength();
        drop.disabled = count >= 16;
        clear.disabled = count === 0;
        report(count + (count === 1 ? ' puck' : ' pucks') + ' · Gravity ' + gravity.value + ' px/s²');
    }
    function dropPuck() {
        const count = pucks.getLength();
        const x = 98 + (count * 97) % 490;
        const puck = scene.add.circle(x, 24, 14, [mint, amber, violet][count % 3]);
        pucks.add(puck);
        puck.body.setCircle(14).setCollideWorldBounds(true).setBounce(.85);
        puck.body.setVelocityX(count % 2 === 0 ? 110 : -110);
        updateStatus();
    }

    gravity.addEventListener('change', () => {
        scene.physics.world.gravity.y = Number(gravity.value);
        updateStatus();
    }, { signal });
    drop.addEventListener('click', dropPuck, { signal });
    clear.addEventListener('click', () => {
        pucks.clear(true, true);
        updateStatus();
    }, { signal });
    dropPuck();
}

function tweens(scene, host, signal, report) {
    const lanes = [
        { name: 'Linear', ease: 'Linear', color: mint },
        { name: 'Sine in/out', ease: 'Sine.InOut', color: amber },
        { name: 'Bounce out', ease: 'Bounce.Out', color: violet }
    ];
    const start = 160;
    const finish = width - 40;
    const markers = lanes.map((lane, index) => {
        const y = 66 + index * 94;
        label(scene, 22, y, lane.name).setOrigin(0, .5);
        scene.add.rectangle((start + finish) / 2, y, finish - start, 3, 0x74919a);
        scene.add.circle(finish, y, 15).setStrokeStyle(2, lane.color);
        return scene.add.circle(start, y, 12, lane.color);
    });

    const duration = host.querySelector('[name="duration"]');
    host.querySelector('[data-race]').addEventListener('click', () => {
        const milliseconds = Number(duration.value);
        report('Comparing three easing curves over ' + duration.selectedOptions[0].text + '.');
        scene.tweens.killTweensOf(markers);
        let arrived = 0;
        markers.forEach((marker, index) => {
            marker.x = start;
            scene.tweens.add({
                targets: marker, x: finish, duration: milliseconds, ease: lanes[index].ease,
                onComplete() {
                    arrived++;
                    if (arrived === markers.length) report('All three markers finished in ' + milliseconds + ' ms.');
                }
            });
        });
    }, { signal });
    report('Markers at the starting line.');
}

const scenes = { steering, physics, tweens };

class PhaserDemo extends HTMLElement {
    connectedCallback() {
        // Blazor inserts the element and its child controls in the same render batch.
        queueMicrotask(() => {
            if (!this.isConnected || this.game) return;
            const status = this.querySelector('[role="status"]');
            const report = text => { status.textContent = text; };
            if (!window.Phaser) {
                report('The packaged Phaser script could not be loaded.');
                return;
            }
            this.listeners = new AbortController();
            const signal = this.listeners.signal;
            const mode = this.dataset.scene;
            const host = this;
            this.game = new Phaser.Game({
                type: Phaser.CANVAS,
                parent: this.querySelector('[data-stage]'),
                width, height,
                scale: { mode: Phaser.Scale.FIT, expandParent: false },
                backgroundColor: '#172d3a', banner: false, autoFocus: false,
                audio: { noAudio: true }, input: { keyboard: false },
                physics: mode === 'physics' ? { default: 'arcade', arcade: { gravity: { x: 0, y: 440 } } } : undefined,
                scene: {
                    create() {
                        if (signal.aborted) return;
                        drawGrid(this);
                        scenes[mode](this, host, signal, report);
                        host.querySelector('fieldset').disabled = false;
                    }
                }
            });
        });
    }

    disconnectedCallback() {
        this.listeners?.abort();
        this.game?.destroy(true);
        this.game = null;
    }
}

customElements.define('phaser-demo', PhaserDemo);
