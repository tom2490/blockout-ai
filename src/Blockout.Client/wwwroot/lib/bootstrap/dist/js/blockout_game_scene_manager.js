window.blockout = (() => {
    let engine, scene, previewEngine, previewScene;
    let boxInstances = [];
    let previewInstances = [];
    let dotNetRef = null;

    function createScene() {
        console.log("Creating game scene...");
        
        const canvas = document.getElementById("renderCanvas");
        const previewCanvas = document.getElementById("previewCanvas");
        
        if (!canvas || !previewCanvas) {
            console.error("Canvas elements not found");
            return;
        }

        // Main scene
        engine = new BABYLON.Engine(canvas, true);
        scene = new BABYLON.Scene(engine);
        scene.clearColor = new BABYLON.Color3(0.02, 0.02, 0.02);

        const camera = new BABYLON.FreeCamera("camera", new BABYLON.Vector3(0, 2.5, -15), scene);
        camera.setTarget(new BABYLON.Vector3(0, 2.5, 0));
        camera.attachControl(canvas, false);
        camera.inputs.clear();

        const light = new BABYLON.HemisphericLight("light", new BABYLON.Vector3(1, 1, 0), scene);
        light.intensity = 0.8;

        // Preview scene
        previewEngine = new BABYLON.Engine(previewCanvas, true);
        previewScene = new BABYLON.Scene(previewEngine);
        previewScene.clearColor = new BABYLON.Color3(0.02, 0.02, 0.02);

        const previewCamera = new BABYLON.FreeCamera("previewCamera", new BABYLON.Vector3(2, 2, -3), previewScene);
        previewCamera.setTarget(BABYLON.Vector3.Zero());

        const previewLight = new BABYLON.HemisphericLight("previewLight", new BABYLON.Vector3(1, 1, 0), previewScene);
        previewLight.intensity = 1.2;

        // Render loops
        engine.runRenderLoop(() => scene.render());
        previewEngine.runRenderLoop(() => previewScene.render());

        window.addEventListener("resize", () => {
            engine.resize();
            previewEngine.resize();
        });

        drawGrid();
        console.log("Scene created successfully");
    }

    function drawGrid() {
        const color = BABYLON.Color3.FromHexString("#00aa44");
        const createLine = (p1, p2) => {
            const line = BABYLON.MeshBuilder.CreateLines("grid", { points: [p1, p2] }, scene);
            line.color = color;
            line.alpha = 0.3;
        };

        // Draw simple grid outline
        const w = 2.5, h = 2.5, d = 10;
        createLine(new BABYLON.Vector3(-w, 0, -d), new BABYLON.Vector3(w, 0, -d));
        createLine(new BABYLON.Vector3(w, 0, -d), new BABYLON.Vector3(w, 0, d));
        createLine(new BABYLON.Vector3(w, 0, d), new BABYLON.Vector3(-w, 0, d));
        createLine(new BABYLON.Vector3(-w, 0, d), new BABYLON.Vector3(-w, 0, -d));
        
        createLine(new BABYLON.Vector3(-w, h, -d), new BABYLON.Vector3(w, h, -d));
        createLine(new BABYLON.Vector3(w, h, -d), new BABYLON.Vector3(w, h, d));
        createLine(new BABYLON.Vector3(w, h, d), new BABYLON.Vector3(-w, h, d));
        createLine(new BABYLON.Vector3(-w, h, d), new BABYLON.Vector3(-w, h, -d));
    }

    function createBlock(position, color, targetScene) {
        const box = BABYLON.MeshBuilder.CreateBox("box", { size: 0.9 }, targetScene);
        box.position = position;
        
        const mat = new BABYLON.StandardMaterial("mat", targetScene);
        mat.diffuseColor = color;
        mat.specularColor = BABYLON.Color3.White();
        box.material = mat;
        
        return box;
    }

    function updateBlocks(flatArray, width, height, depth) {
        // Clear existing blocks
        boxInstances.forEach(b => b?.dispose());
        boxInstances = [];

        // Create new blocks
        for (let x = 0; x < width; x++) {
            for (let y = 0; y < height; y++) {
                for (let z = 0; z < depth; z++) {
                    const index = x * height * depth + y * depth + z;
                    const value = flatArray[index];

                    if (value > 0) {
                        const position = new BABYLON.Vector3(x - width / 2 + 0.5, y + 0.5, z - depth / 2 + 0.5);
                        let color = value === 2 ? 
                            BABYLON.Color3.FromHexString("#ff4444") : 
                            BABYLON.Color3.FromHexString("#4ecdc4");
                        
                        const block = createBlock(position, color, scene);
                        boxInstances.push(block);
                    }
                }
            }
        }
    }

    function updateNextBlock(cells) {
        console.log("Updating next block with:", cells);
        
        // Clear existing preview
        previewInstances.forEach(b => b?.dispose());
        previewInstances = [];

        if (!cells || cells.length === 0) return;

        // Create preview blocks
        cells.forEach(cell => {
            const x = cell.Item1 || cell.x || 0;
            const y = cell.Item2 || cell.y || 0;
            const z = cell.Item3 || cell.z || 0;
            
            const position = new BABYLON.Vector3(x - 0.5, z, y - 0.5);
            const color = BABYLON.Color3.FromHexString("#00ff88");
            
            const block = createBlock(position, color, previewScene);
            previewInstances.push(block);
        });
        
        console.log(`Created ${previewInstances.length} preview blocks`);
    }

    function setKeyHandler(ref) {
        dotNetRef = ref;
        window.addEventListener("keydown", (e) => {
            if (dotNetRef) {
                dotNetRef.invokeMethodAsync("HandleKey", e.key);
            }
        });
    }

    function toggleFullscreen() {
        if (!document.fullscreenElement) {
            document.documentElement.requestFullscreen();
        } else {
            document.exitFullscreen();
        }
    }

    return {
        createScene,
        updateBlocks,
        updateNextBlock,
        setKeyHandler,
        toggleFullscreen
    };
})();