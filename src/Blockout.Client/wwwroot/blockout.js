window.blockout = (() => {
    let engine, scene, previewEngine, previewScene;
    let boxInstances = [];
    let previewInstances = [];
    let isInitialized = false;
    let resizeHandler = null;

    function createScene() {
        console.log("Creating game scene...");

        // Cleanup existing scene if any
        cleanup();

        const canvas = document.getElementById("renderCanvas");
        const previewCanvas = document.getElementById("previewCanvas");

        if (!canvas || !previewCanvas) {
            console.error("Canvas elements not found");
            return;
        }

        try {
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
            engine.runRenderLoop(() => {
                if (scene && !scene.isDisposed) {
                    scene.render();
                }
            });

            previewEngine.runRenderLoop(() => {
                if (previewScene && !previewScene.isDisposed) {
                    previewScene.render();
                }
            });

            // Handle window resize
            resizeHandler = () => handleResize();
            window.addEventListener("resize", resizeHandler);

            // Use the grid module
            BlockoutGrid.createGrid(scene);
            isInitialized = true;
            console.log("Scene created successfully");

        } catch (error) {
            console.error("Error creating scene:", error);
            cleanup();
        }
    }

    function handleResize() {
        console.log("Handling resize...");
        try {
            if (engine && !engine.isDisposed) {
                engine.resize();
            }
            if (previewEngine && !previewEngine.isDisposed) {
                previewEngine.resize();
            }
        } catch (error) {
            console.error("Error during resize:", error);
        }
    }

    function cleanup() {
        console.log("Cleaning up blockout scene...");

        // Clean up controls
        if (window.BlockoutControls) {
            BlockoutControls.cleanup();
        }

        // Clean up blocks
        if (boxInstances.length > 0) {
            boxInstances.forEach(blockGroup => {
                if (window.BlockoutBlocks) {
                    BlockoutBlocks.disposeBlockGroup(blockGroup);
                }
            });
            boxInstances = [];
        }

        if (previewInstances.length > 0) {
            previewInstances.forEach(blockGroup => {
                if (window.BlockoutBlocks) {
                    BlockoutBlocks.disposeBlockGroup(blockGroup);
                }
            });
            previewInstances = [];
        }

        // Clean up scenes
        if (scene && !scene.isDisposed) {
            scene.dispose();
            scene = null;
        }

        if (previewScene && !previewScene.isDisposed) {
            previewScene.dispose();
            previewScene = null;
        }

        // Clean up engines
        if (engine && !engine.isDisposed) {
            engine.dispose();
            engine = null;
        }

        if (previewEngine && !previewEngine.isDisposed) {
            previewEngine.dispose();
            previewEngine = null;
        }

        // Remove resize handler
        if (resizeHandler) {
            window.removeEventListener("resize", resizeHandler);
            resizeHandler = null;
        }

        isInitialized = false;
    }

    function restart() {
        console.log("Restarting blockout game...");
        cleanup();
        // Small delay to ensure cleanup is complete
        setTimeout(() => {
            createScene();
        }, 100);
    }

    function updateBlocks(flatArray, width, height, depth) {
        if (!isInitialized || !scene) return;
        try {
            BlockoutBlocks.updateBlocks(flatArray, width, height, depth, scene, boxInstances);
        } catch (error) {
            console.error("Error updating blocks:", error);
        }
    }

    function updateNextBlock(cells) {
        if (!isInitialized || !previewScene) return;
        try {
            BlockoutBlocks.updatePreviewBlocks(cells, previewScene, previewInstances);
        } catch (error) {
            console.error("Error updating preview blocks:", error);
        }
    }

    function setKeyHandler(ref) {
        if (window.BlockoutControls) {
            BlockoutControls.setKeyHandler(ref);
        }
    }

    async function toggleFullscreen() {
        if (window.BlockoutControls) {
            try {
                await BlockoutControls.toggleFullscreen();
                console.log("Fullscreen toggle completed");
            } catch (error) {
                console.error("Fullscreen toggle failed:", error);
            }
        }
    }

    // Add the missing function
    function removeFocusFromButton() {
        // Remove focus from any button that might be focused
        if (document.activeElement && document.activeElement.tagName === 'BUTTON') {
            document.activeElement.blur();
        }
    }

    // Cleanup on page unload
    window.addEventListener('beforeunload', cleanup);

    return {
        createScene,
        updateBlocks,
        updateNextBlock,
        setKeyHandler,
        toggleFullscreen,
        removeFocusFromButton,
        restart,
        cleanup,
        handleResize
    };
})();