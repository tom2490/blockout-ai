window.BlockoutBlocks = (() => {
    // Define a color palette for different levels
    const levelColors = [
        "#FF6B6B", "#4ECDC4", "#45B7D1", "#96CEB4", "#FFEAA7", "#DDA0DD",
        "#98D8C8", "#F7DC6F", "#BB8FCE", "#85C1E9", "#82E0AA", "#F8C471",
        "#F1948A", "#D7DBDD", "#AED6F1", "#A9DFBF"
    ];

    // Cache for block materials to avoid recreation
    const materialCache = new Map();

    function getLevelColor(z, depth) {
        const ratio = z / (depth - 1 || 1);
        const colorIndex = Math.floor(ratio * (levelColors.length - 1));
        return BABYLON.Color3.FromHexString(levelColors[colorIndex] || levelColors[0]);
    }

    function getMaterial(colorHex, scene) {
        if (materialCache.has(colorHex)) {
            return materialCache.get(colorHex);
        }

        const mat = new BABYLON.StandardMaterial(`mat_${colorHex}`, scene);
        const color = BABYLON.Color3.FromHexString(colorHex);
        mat.diffuseColor = color;
        mat.specularColor = BABYLON.Color3.White();
        mat.specularPower = 32;
        mat.emissiveColor = color.scale(0.1);

        materialCache.set(colorHex, mat);
        return mat;
    }

    function createBlock(position, color, targetScene) {
        // Create the main block
        const box = BABYLON.MeshBuilder.CreateBox("box", { size: 1.0 }, targetScene);
        box.position = position;

        // Use cached material
        const colorHex = color.toHexString();
        box.material = getMaterial(colorHex, targetScene);

        // Create edge lines - back to individual lines to avoid diagonals
        const edges = createBlockEdges(position, targetScene);

        return { box, edges };
    }

    function createBlockEdges(position, targetScene) {
        const edgeColor = BABYLON.Color3.FromHexString("#222222");
        const edges = [];

        const createEdgeLine = (p1, p2) => {
            const line = BABYLON.MeshBuilder.CreateLines("edge", { points: [p1, p2] }, targetScene);
            line.color = edgeColor;
            line.alpha = 0.9;
            return line;
        };

        const x = position.x;
        const y = position.y;
        const z = position.z;
        const half = 0.5;

        // Bottom face edges - 4 separate lines
        edges.push(createEdgeLine(
            new BABYLON.Vector3(x - half, y - half, z - half),
            new BABYLON.Vector3(x + half, y - half, z - half)
        ));
        edges.push(createEdgeLine(
            new BABYLON.Vector3(x + half, y - half, z - half),
            new BABYLON.Vector3(x + half, y - half, z + half)
        ));
        edges.push(createEdgeLine(
            new BABYLON.Vector3(x + half, y - half, z + half),
            new BABYLON.Vector3(x - half, y - half, z + half)
        ));
        edges.push(createEdgeLine(
            new BABYLON.Vector3(x - half, y - half, z + half),
            new BABYLON.Vector3(x - half, y - half, z - half)
        ));

        // Top face edges - 4 separate lines
        edges.push(createEdgeLine(
            new BABYLON.Vector3(x - half, y + half, z - half),
            new BABYLON.Vector3(x + half, y + half, z - half)
        ));
        edges.push(createEdgeLine(
            new BABYLON.Vector3(x + half, y + half, z - half),
            new BABYLON.Vector3(x + half, y + half, z + half)
        ));
        edges.push(createEdgeLine(
            new BABYLON.Vector3(x + half, y + half, z + half),
            new BABYLON.Vector3(x - half, y + half, z + half)
        ));
        edges.push(createEdgeLine(
            new BABYLON.Vector3(x - half, y + half, z + half),
            new BABYLON.Vector3(x - half, y + half, z - half)
        ));

        // Vertical edges - 4 separate lines
        edges.push(createEdgeLine(
            new BABYLON.Vector3(x - half, y - half, z - half),
            new BABYLON.Vector3(x - half, y + half, z - half)
        ));
        edges.push(createEdgeLine(
            new BABYLON.Vector3(x + half, y - half, z - half),
            new BABYLON.Vector3(x + half, y + half, z - half)
        ));
        edges.push(createEdgeLine(
            new BABYLON.Vector3(x + half, y - half, z + half),
            new BABYLON.Vector3(x + half, y + half, z + half)
        ));
        edges.push(createEdgeLine(
            new BABYLON.Vector3(x - half, y - half, z + half),
            new BABYLON.Vector3(x - half, y + half, z + half)
        ));

        return edges;
    }

    function disposeBlockGroup(blockGroup) {
        if (blockGroup.box) {
            blockGroup.box.dispose();
        }
        if (blockGroup.edges) {
            blockGroup.edges.forEach(edge => edge.dispose());
        }
    }

    // Optimized block update with minimal recreation
    function updateBlocks(flatArray, width, height, depth, scene, instances) {
        // Track which positions should have blocks
        const shouldHaveBlock = new Set();
        const blockPositions = new Map(); // position -> value

        // Build map of required blocks
        for (let x = 0; x < width; x++) {
            for (let y = 0; y < height; y++) {
                for (let z = 0; z < depth; z++) {
                    const index = x * height * depth + y * depth + z;
                    const value = flatArray[index];

                    if (value > 0) {
                        const posKey = `${x},${y},${z}`;
                        shouldHaveBlock.add(posKey);
                        blockPositions.set(posKey, value);
                    }
                }
            }
        }

        // Track existing blocks by their world positions
        const existingBlocks = new Map(); // position -> blockGroup
        instances.forEach((blockGroup, index) => {
            if (blockGroup.box && blockGroup.box.position) {
                const pos = blockGroup.box.position;
                // Convert world position back to grid position
                const x = Math.round(pos.x + width/2 - 0.5);
                const y = Math.round(pos.y - 0.5);
                const z = Math.round(pos.z + depth/2 - 0.5);
                const posKey = `${x},${y},${z}`;
                existingBlocks.set(posKey, blockGroup);
            }
        });

        // Remove blocks that shouldn't exist anymore
        const blocksToRemove = [];
        existingBlocks.forEach((blockGroup, posKey) => {
            if (!shouldHaveBlock.has(posKey)) {
                disposeBlockGroup(blockGroup);
                blocksToRemove.push(blockGroup);
            }
        });

        // Remove disposed blocks from instances
        blocksToRemove.forEach(blockGroup => {
            const index = instances.indexOf(blockGroup);
            if (index !== -1) {
                instances.splice(index, 1);
            }
        });

        // Add new blocks that don't exist yet or update existing ones if color changed
        shouldHaveBlock.forEach(posKey => {
            const [x, y, z] = posKey.split(',').map(Number);
            const value = blockPositions.get(posKey);

            const position = new BABYLON.Vector3(
                x - width / 2 + 0.5,
                y + 0.5,
                z - depth / 2 + 0.5
            );

            let color;
            if (value === 2) {
                // Current falling block - bright red
                color = BABYLON.Color3.FromHexString("#FF4444");
            } else {
                // Placed block - use level-based color
                color = getLevelColor(z, depth);
            }

            const existingBlock = existingBlocks.get(posKey);
            if (!existingBlock) {
                // Create new block
                const blockGroup = createBlock(position, color, scene);
                instances.push(blockGroup);
            } else {
                // Check if we need to update the color (falling block vs placed block)
                const currentColorHex = color.toHexString();
                const currentMaterial = existingBlock.box.material;

                if (!currentMaterial || currentMaterial.diffuseColor.toHexString() !== currentColorHex) {
                    // Update material if color changed
                    existingBlock.box.material = getMaterial(currentColorHex, scene);
                }
            }
        });
    }

    function updatePreviewBlocks(cells, scene, instances) {
        // Clear existing preview (keep this simple for preview)
        instances.forEach(blockGroup => disposeBlockGroup(blockGroup));
        instances.length = 0;

        if (!cells || cells.length === 0) {
            return;
        }

        // Extract coordinates
        const extractedCells = cells.map(cell => {
            let x, y, z;
            if (typeof cell === 'object') {
                x = cell.x !== undefined ? cell.x : (cell.Item1 !== undefined ? cell.Item1 : 0);
                y = cell.y !== undefined ? cell.y : (cell.Item2 !== undefined ? cell.Item2 : 0);
                z = cell.z !== undefined ? cell.z : (cell.Item3 !== undefined ? cell.Item3 : 0);
            } else {
                return null;
            }
            return { x, y, z };
        }).filter(cell => cell !== null);

        if (extractedCells.length === 0) {
            return;
        }

        // Calculate center
        const minX = Math.min(...extractedCells.map(c => c.x));
        const maxX = Math.max(...extractedCells.map(c => c.x));
        const minY = Math.min(...extractedCells.map(c => c.y));
        const maxY = Math.max(...extractedCells.map(c => c.y));
        const minZ = Math.min(...extractedCells.map(c => c.z));
        const maxZ = Math.max(...extractedCells.map(c => c.z));

        const centerX = (minX + maxX) / 2;
        const centerY = (minY + maxY) / 2;
        const centerZ = (minZ + maxZ) / 2;

        // Create preview blocks
        extractedCells.forEach(cell => {
            const position = new BABYLON.Vector3(
                cell.x - centerX,
                cell.y - centerY,
                cell.z - centerZ
            );
            const color = BABYLON.Color3.FromHexString("#00FF88");

            const blockGroup = createBlock(position, color, scene);
            instances.push(blockGroup);
        });

        // Adjust camera
        if (scene.activeCamera) {
            const shapeSize = Math.max(maxX - minX, maxY - minY, maxZ - minZ) + 1;
            const cameraDistance = Math.max(3, shapeSize * 2);
            scene.activeCamera.position = new BABYLON.Vector3(cameraDistance, cameraDistance, -cameraDistance);
            scene.activeCamera.setTarget(BABYLON.Vector3.Zero());
        }
    }

    // Cleanup materials cache when needed
    function clearMaterialCache() {
        materialCache.forEach(material => {
            if (material && !material.isDisposed) {
                material.dispose();
            }
        });
        materialCache.clear();
    }

    return {
        createBlock,
        disposeBlockGroup,
        updateBlocks,
        updatePreviewBlocks,
        getLevelColor,
        clearMaterialCache
    };
})();