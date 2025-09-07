window.BlockoutGrid = (() => {
    function createGrid(scene) {
        const color = BABYLON.Color3.FromHexString("#00aa44");
        const createLine = (p1, p2) => {
            const line = BABYLON.MeshBuilder.CreateLines("grid", { points: [p1, p2] }, scene);
            line.color = color;
            line.alpha = 0.3;
        };

        // Game dimensions: 5x5x20 (Width x Height x Depth)
        const w = 2.5, h = 5, d = 10;

        // Bottom and top outlines 
        // Bottom rectangle (at y=0)
        createLine(new BABYLON.Vector3(-w, 0, -d), new BABYLON.Vector3(w, 0, -d));
        createLine(new BABYLON.Vector3(w, 0, -d), new BABYLON.Vector3(w, 0, d));
        createLine(new BABYLON.Vector3(w, 0, d), new BABYLON.Vector3(-w, 0, d));
        createLine(new BABYLON.Vector3(-w, 0, d), new BABYLON.Vector3(-w, 0, -d));

        // Top rectangle (at y=5)
        createLine(new BABYLON.Vector3(-w, h, -d), new BABYLON.Vector3(w, h, -d));
        createLine(new BABYLON.Vector3(w, h, -d), new BABYLON.Vector3(w, h, d));
        createLine(new BABYLON.Vector3(w, h, d), new BABYLON.Vector3(-w, h, d));
        createLine(new BABYLON.Vector3(-w, h, d), new BABYLON.Vector3(-w, h, -d));

        // Vertical corner lines
        createLine(new BABYLON.Vector3(-w, 0, -d), new BABYLON.Vector3(-w, h, -d));
        createLine(new BABYLON.Vector3(w, 0, -d), new BABYLON.Vector3(w, h, -d));
        createLine(new BABYLON.Vector3(-w, 0, d), new BABYLON.Vector3(-w, h, d));
        createLine(new BABYLON.Vector3(w, 0, d), new BABYLON.Vector3(w, h, d));

        // Back wall grid (at z = d) - 5x5 grid
        for (let x = -1.5; x <= 1.5; x++) {
            // Vertical lines on back wall - positioned at half-units to create 5 equal sections
            createLine(new BABYLON.Vector3(x, 0, d), new BABYLON.Vector3(x, h, d));
        }
        for (let y = 0; y <= 5; y++) {
            // Horizontal lines on back wall
            createLine(new BABYLON.Vector3(-w, y, d), new BABYLON.Vector3(w, y, d));
        }

        // Left wall grid (at x = -w) - 5x20 grid  
        for (let z = -9; z <= 9; z++) {
            // Vertical lines on left wall - positioned at integer units to create 20 equal sections
            createLine(new BABYLON.Vector3(-w, 0, z), new BABYLON.Vector3(-w, h, z));
        }
        for (let y = 0; y <= 5; y++) {
            // Horizontal lines on left wall
            createLine(new BABYLON.Vector3(-w, y, -d), new BABYLON.Vector3(-w, y, d));
        }

        // Right wall grid (at x = w) - 5x20 grid
        for (let z = -9; z <= 9; z++) {
            // Vertical lines on right wall - positioned at integer units to create 20 equal sections
            createLine(new BABYLON.Vector3(w, 0, z), new BABYLON.Vector3(w, h, z));
        }
        for (let y = 0; y <= 5; y++) {
            // Horizontal lines on right wall
            createLine(new BABYLON.Vector3(w, y, -d), new BABYLON.Vector3(w, y, d));
        }

        // Bottom grid lines (floor grid)
        for (let x = -1.5; x <= 1.5; x++) {
            // Lines going front to back - positioned at half-units
            createLine(new BABYLON.Vector3(x, 0, -d), new BABYLON.Vector3(x, 0, d));
        }
        for (let z = -9; z <= 9; z++) {
            // Lines going left to right - positioned at integer units
            createLine(new BABYLON.Vector3(-w, 0, z), new BABYLON.Vector3(w, 0, z));
        }

        // Top grid lines (ceiling grid)
        for (let x = -1.5; x <= 1.5; x++) {
            // Lines going front to back - positioned at half-units
            createLine(new BABYLON.Vector3(x, h, -d), new BABYLON.Vector3(x, h, d));
        }
        for (let z = -9; z <= 9; z++) {
            // Lines going left to right - positioned at integer units
            createLine(new BABYLON.Vector3(-w, h, z), new BABYLON.Vector3(w, h, z));
        }
    }

    return {
        createGrid
    };
})();