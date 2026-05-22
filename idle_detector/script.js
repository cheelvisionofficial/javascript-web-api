const timerEl = document.getElementById('timer');
const progressEl = document.getElementById('progress');
const badge = document.getElementById('badge');
const initBtn = document.getElementById('initBtn');

let timeLeft = 60;
let interval = null;
const totalDash = 440;

// Update the circular progress bar
const updateUI = (time) => {
    timerEl.innerText = time;
    const offset = totalDash - (time / 60) * totalDash;
    progressEl.style.strokeDashoffset = offset;
};

// Logout Function
const handleLogout = () => {
    alert("Session Expired due to inactivity!");
    location.reload();
};

// Start Countdown when Idle
const startCountdown = () => {
    if (interval) return;
    interval = setInterval(() => {
        timeLeft--;
        updateUI(timeLeft);
        if (timeLeft <= 0) {
            clearInterval(interval);
            handleLogout();
        }
    }, 1000);
};

// Reset everything when user is Active
const resetSession = () => {
    clearInterval(interval);
    interval = null;
    timeLeft = 60;
    updateUI(60);
};

// Main IdleDetector Logic
async function startSecurity() {
    // 1. Check Support
    if (!('IdleDetector' in window)) {
        alert("IdleDetector API is not supported in this browser.");
        return;
    }

    try {
        // 2. Ask Permission
        const state = await IdleDetector.requestPermission();
        if (state !== 'granted') {
            alert("Permission required for security!");
            return;
        }

        initBtn.innerText = "Monitoring System...";
        initBtn.disabled = true;
        initBtn.style.opacity = "0.6";

        const detector = new IdleDetector();

        // 3. Handle State Changes
        detector.addEventListener('change', () => {
            const { userState } = detector;
            if (userState === 'idle') {
                badge.innerText = "User Idle";
                badge.classList.add('idle');
                startCountdown();
            } else {
                badge.innerText = "System Active";
                badge.classList.remove('idle');
                resetSession();
            }
        });

        // 4. Start (Threshold 60 seconds)
        await detector.start({
            threshold: 60000,
        });

    } catch (err) {
        console.error("Error:", err);
    }
}

initBtn.addEventListener('click', startSecurity);
