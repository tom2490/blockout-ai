// wwwroot/blockout.js
window.blockout = (() => {
    let canvas, engine, scene, boxInstances = [];

    function createScene() {
        canvas = document.getElementById("renderCanvas");
        engine = new BABYLON.Engine(canvas, true);
        scene = new BABYLON.Scene(engine);
        scene.clearColor = new BABYLON.Color3(0.1, 0.1, 0.1);

        const camera = new BABYLON.ArcRotateCamera("camera", -Math.PI / 2, Math.PI / 3, 15, new BABYLON.Vector3(0, 0, 0), scene);
        camera.attachControl(canvas, true);
        new BABYLON.HemisphericLight("light", new BABYLON.Vector3(1, 1, 0), scene);

        engine.runRenderLoop(() => scene.render());
    }

    function updateBlocks(grid, width, height, depth) {
        // Remove old meshes
        boxInstances.forEach(b => b.dispose());
        boxInstances = [];

        const size = 0.9;
        for (let x = 0; x < width; x++) {
            for (let y = 0; y < height; y++) {
                for (let z = 0; z < depth; z++) {
                    const value = grid[x][y][z];
                    if (value > 0) {
                        const box = BABYLON.MeshBuilder.CreateBox("box", { size }, scene);
                        box.position = new BABYLON.Vector3(x - width / 2, y, z - depth / 2);
                        box.material = new BABYLON.StandardMaterial("mat", scene);
                        box.material.diffuseColor = value === 2 ? BABYLON.Color3.Red() : BABYLON.Color3.Gray();
                        boxInstances.push(box);
                    }
                }
            }
        }
    }

    return {
        createScene,
        updateBlocks
    };
})();
