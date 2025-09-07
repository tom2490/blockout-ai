window.BlockoutControls = (() => {
    let dotNetRef = null;
    let isFullscreen = false;
    let keyHandler = null;
    let fullscreenChangeHandler = null;
    
    // Key handling optimization
    let keyStates = {};
    let keyRepeatDelay = 150; // ms between repeated key events
    let lastKeyTime = {};

    function setKeyHandler(ref) {
        // Remove existing handler if any
        if (keyHandler) {
            window.removeEventListener("keydown", keyHandler);
            window.removeEventListener("keyup", keyUpHandler);
        }

        dotNetRef = ref;

        // Create optimized key handler with debouncing
        keyHandler = (e) => {
            if (!dotNetRef) return;

            const key = e.key;
            const now = Date.now();
            
            // Prevent default for game keys
            const gameKeys = ['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', ' ', 'q', 'w', 'e', 'r', 'Q', 'W', 'E', 'R'];
            if (gameKeys.includes(key)) {
                e.preventDefault();
            }

            // Check if this key is already being processed
            if (keyStates[key]) {
                // For movement keys, allow repeat with delay
                const isMovementKey = ['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].includes(key);
                if (isMovementKey && (now - (lastKeyTime[key] || 0)) < keyRepeatDelay) {
                    return; // Too soon for repeat
                }
            }

            keyStates[key] = true;
            lastKeyTime[key] = now;

            // Use requestAnimationFrame to batch key processing
            requestAnimationFrame(() => {
                if (dotNetRef && keyStates[key]) {
                    try {
                        dotNetRef.invokeMethodAsync("HandleKey", key);
                    } catch (error) {
                        console.error("Error invoking HandleKey:", error);
                    }
                }
            });
        };

        // Key up handler to reset key states
        keyUpHandler = (e) => {
            keyStates[e.key] = false;
        };

        window.addEventListener("keydown", keyHandler);
        window.addEventListener("keyup", keyUpHandler);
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
            window.removeEventListener("keyup", keyUpHandler);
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
        keyStates = {};
        lastKeyTime = {};
    }

    // Handle fullscreen change events with debouncing
    let fullscreenTimeout = null;
    fullscreenChangeHandler = () => {
        if (fullscreenTimeout) {
            clearTimeout(fullscreenTimeout);
        }

        fullscreenTimeout = setTimeout(() => {
            const wasFullscreen = isFullscreen;
            isFullscreen = !!(document.fullscreenElement || document.webkitFullscreenElement ||
                document.mozFullScreenElement || document.msFullscreenElement);

            console.log(`Fullscreen state changed: ${wasFullscreen} -> ${isFullscreen}`);

            // Trigger resize for Babylon.js engines
            if (window.blockout && window.blockout.handleResize) {
                setTimeout(() => window.blockout.handleResize(), 150);
            }

            // Trigger general resize event
            setTimeout(() => {
                window.dispatchEvent(new Event('resize'));
            }, 150);
        }, 100); // Debounce fullscreen changes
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