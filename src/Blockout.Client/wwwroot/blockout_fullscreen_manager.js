
window.BlockoutControls = (() => {
    let dotNetRef = null;
    let isFullscreen = false;
    let keyHandler = null;
    let fullscreenChangeHandler = null;

    function setKeyHandler(ref) {
        // Remove existing handler if any
        if (keyHandler) {
            window.removeEventListener("keydown", keyHandler);
        }

        dotNetRef = ref;

        // Create new handler
        keyHandler = (e) => {
            if (dotNetRef) {
                try {
                    dotNetRef.invokeMethodAsync("HandleKey", e.key);
                } catch (error) {
                    console.error("Error invoking HandleKey:", error);
                }
            }
        };

        window.addEventListener("keydown", keyHandler);
    }

    function toggleFullscreen() {
        return new Promise((resolve, reject) => {
            try {
                const isCurrentlyFullscreen = !!(document.fullscreenElement || document.webkitFullscreenElement ||
                    document.mozFullScreenElement || document.msFullscreenElement);

                if (!isCurrentlyFullscreen) {
                    // Enter fullscreen
                    const element = document.documentElement;
                    let promise;

                    if (element.requestFullscreen) {
                        promise = element.requestFullscreen();
                    } else if (element.webkitRequestFullscreen) {
                        promise = element.webkitRequestFullscreen();
                    } else if (element.mozRequestFullScreen) {
                        promise = element.mozRequestFullScreen();
                    } else if (element.msRequestFullscreen) {
                        promise = element.msRequestFullscreen();
                    }

                    if (promise && promise.then) {
                        promise.then(() => {
                            console.log("Entered fullscreen successfully");
                            resolve(true);
                        }).catch(error => {
                            console.error("Failed to enter fullscreen:", error);
                            reject(error);
                        });
                    } else {
                        // For browsers that don't return promises
                        setTimeout(() => resolve(true), 100);
                    }
                } else {
                    // Exit fullscreen
                    let promise;

                    if (document.exitFullscreen) {
                        promise = document.exitFullscreen();
                    } else if (document.webkitExitFullscreen) {
                        promise = document.webkitExitFullscreen();
                    } else if (document.mozCancelFullScreen) {
                        promise = document.mozCancelFullScreen();
                    } else if (document.msExitFullscreen) {
                        promise = document.msExitFullscreen();
                    }

                    if (promise && promise.then) {
                        promise.then(() => {
                            console.log("Exited fullscreen successfully");
                            resolve(false);
                        }).catch(error => {
                            console.error("Failed to exit fullscreen:", error);
                            reject(error);
                        });
                    } else {
                        // For browsers that don't return promises
                        setTimeout(() => resolve(false), 100);
                    }
                }
            } catch (error) {
                console.error("Fullscreen toggle error:", error);
                reject(error);
            }
        });
    }

    function cleanup() {
        // Remove event listeners
        if (keyHandler) {
            window.removeEventListener("keydown", keyHandler);
            keyHandler = null;
        }

        if (fullscreenChangeHandler) {
            document.removeEventListener('fullscreenchange', fullscreenChangeHandler);
            document.removeEventListener('webkitfullscreenchange', fullscreenChangeHandler);
            document.removeEventListener('mozfullscreenchange', fullscreenChangeHandler);
            document.removeEventListener('MSFullscreenChange', fullscreenChangeHandler);
            fullscreenChangeHandler = null;
        }

        dotNetRef = null;
        isFullscreen = false;
    }

    // Handle fullscreen change events
    fullscreenChangeHandler = () => {
        const wasFullscreen = isFullscreen;
        isFullscreen = !!(document.fullscreenElement || document.webkitFullscreenElement ||
            document.mozFullScreenElement || document.msFullscreenElement);

        console.log(`Fullscreen state changed: ${wasFullscreen} -> ${isFullscreen}`);

        // Trigger resize for Babylon.js engines
        if (window.blockout && window.blockout.handleResize) {
            setTimeout(() => window.blockout.handleResize(), 100);
        }

        // Trigger general resize event
        setTimeout(() => {
            window.dispatchEvent(new Event('resize'));
        }, 100);
    };

    // Add fullscreen change listeners
    document.addEventListener('fullscreenchange', fullscreenChangeHandler);
    document.addEventListener('webkitfullscreenchange', fullscreenChangeHandler);
    document.addEventListener('mozfullscreenchange', fullscreenChangeHandler);
    document.addEventListener('MSFullscreenChange', fullscreenChangeHandler);

    return {
        setKeyHandler,
        toggleFullscreen,
        cleanup,
        isFullscreen: () => isFullscreen
    };
})();