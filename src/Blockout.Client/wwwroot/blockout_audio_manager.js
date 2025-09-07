window.BlockoutSounds = (() => {
    let audioContext = null;
    let isEnabled = true;

    // Initialize audio context
    function initAudio() {
        if (!audioContext) {
            try {
                audioContext = new (window.AudioContext || window.webkitAudioContext)();
            } catch (error) {
                console.warn("Audio not supported:", error);
                isEnabled = false;
            }
        }
    }

    // Generate a simple tone
    function playTone(frequency, duration, type = 'sine', volume = 0.1) {
        if (!isEnabled || !audioContext) return;

        // Resume audio context if suspended (required by browsers)
        if (audioContext.state === 'suspended') {
            audioContext.resume();
        }

        const oscillator = audioContext.createOscillator();
        const gainNode = audioContext.createGain();

        oscillator.connect(gainNode);
        gainNode.connect(audioContext.destination);

        oscillator.frequency.setValueAtTime(frequency, audioContext.currentTime);
        oscillator.type = type;

        // Volume envelope for smoother sound
        gainNode.gain.setValueAtTime(0, audioContext.currentTime);
        gainNode.gain.linearRampToValueAtTime(volume, audioContext.currentTime + 0.01);
        gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + duration - 0.01);
        gainNode.gain.linearRampToValueAtTime(0, audioContext.currentTime + duration);

        oscillator.start(audioContext.currentTime);
        oscillator.stop(audioContext.currentTime + duration);
    }

    // Movement sound - light, high-pitched beep
    function playMoveSound() {
        playTone(800, 0.1, 'square', 0.05);
    }

    // Rotation sound - mid-pitched with slight warble
    function playRotateSound() {
        playTone(600, 0.15, 'triangle', 0.06);
        // Add a second tone for richness
        setTimeout(() => playTone(650, 0.1, 'triangle', 0.04), 50);
    }

    // Landing sound - lower, more substantial sound
    function playLandSound() {
        // Main impact sound
        playTone(200, 0.3, 'sawtooth', 0.08);
        // Higher harmonic for impact
        setTimeout(() => playTone(400, 0.2, 'square', 0.04), 10);
        // Subtle rumble
        setTimeout(() => playTone(120, 0.4, 'sine', 0.03), 20);
    }

    // Line clear sound - ascending tones
    function playLineClearSound(linesCleared = 1) {
        const baseFreq = 440;
        for (let i = 0; i < linesCleared; i++) {
            setTimeout(() => {
                playTone(baseFreq + (i * 100), 0.25, 'sine', 0.06);
            }, i * 100);
        }
        // Final celebratory tone
        setTimeout(() => {
            playTone(baseFreq + (linesCleared * 150), 0.4, 'triangle', 0.08);
        }, linesCleared * 100);
    }

    // Game over sound - descending tones
    function playGameOverSound() {
        playTone(440, 0.5, 'sawtooth', 0.08);
        setTimeout(() => playTone(330, 0.5, 'sawtooth', 0.08), 200);
        setTimeout(() => playTone(220, 0.8, 'sawtooth', 0.08), 400);
    }

    // Toggle sound on/off
    function toggleSound() {
        isEnabled = !isEnabled;
        return isEnabled;
    }

    // Check if sound is enabled
    function isSoundEnabled() {
        return isEnabled;
    }

    // Initialize when module loads
    initAudio();

    return {
        playMoveSound,
        playRotateSound,
        playLandSound,
        playLineClearSound,
        playGameOverSound,
        toggleSound,
        isSoundEnabled
    };
})();