// ==========================================
// 1. FIREBASE CONFIGURATION (With Updated API Key)
// ==========================================
const firebaseConfig = {
    apiKey: "AIzaSyDfAcNp2j1TTbJu1zE8xBba5-dJkKYT-_A",
    authDomain: "codealpha-fitness.firebaseapp.com",
    projectId: "codealpha-fitness",
    storageBucket: "codealpha-fitness.appspot.com",
    messagingSenderId: "396711784414",
    appId: "1:396711784414:web:3d6a66f9499641df3ff74f"
};

// Initialize Firebase Core & Firestore
firebase.initializeApp(firebaseConfig);
const db = firebase.firestore();
const fitnessCollection = db.collection('fitness_logs');

// Local targets for progression calculations
const DAILY_GOAL_CALORIES = 2000;
let totalCaloriesBurned = 0;

// ==========================================
// 2. DOM ELEMENTS
// ==========================================
const activityForm = document.getElementById('activity-form');
const activityTypeInput = document.getElementById('activity-type');
const durationInput = document.getElementById('duration');
const caloriesInput = document.getElementById('calories');
const historyList = document.getElementById('history-list');
const totalCaloriesDisplay = document.getElementById('total-calories');
const progressFill = document.getElementById('progress-fill');

// ==========================================
// 3. FETCH AND DISPLAY HISTORY FROM CLOUD
// ==========================================
function loadCloudHistory() {
    // Listen to real-time updates from Firestore
    fitnessCollection.orderBy('timestamp', 'desc').onSnapshot((snapshot) => {
        historyList.innerHTML = ''; // Clear older list view
        totalCaloriesBurned = 0;   // Reset counter to calculate total summation accurately

        snapshot.forEach((doc) => {
            const data = doc.data();
            totalCaloriesBurned += parseInt(data.calories || 0);

            // Append item to UI History List
            const li = document.createElement('li');
            li.className = "activity-item";
            li.innerHTML = `
                <strong>${data.type}</strong> - ${data.duration} mins 
                <span class="burned-amt">🔥 ${data.calories} kcal</span>
            `;
            historyList.appendChild(li);
        });

        // Update the Local Progression Displays
        updateProgressionUI();
    }, (error) => {
        console.error("Error loading streaming data: ", error);
    });
}

// Update local counters and progress bar indicators
function updateProgressionUI() {
    if (totalCaloriesDisplay) {
        totalCaloriesDisplay.textContent = totalCaloriesBurned;
    }
    
    if (progressFill) {
        let percentage = (totalCaloriesBurned / DAILY_GOAL_CALORIES) * 100;
        // Clamp layout width cleanly between 0% and 100%
        progressFill.style.width = `${Math.min(Math.max(percentage, 0), 100)}%`;
    }
}

// ==========================================
// 4. SUBMIT FORM HANDLER
// ==========================================
if (activityForm) {
    activityForm.addEventListener('submit', function(e) {
        // Prevent browser from executing page refresh refresh
        e.preventDefault();

        // Extract input values safely
        const type = activityTypeInput.value;
        const duration = parseInt(durationInput.value);
        const calories = parseInt(caloriesInput.value);

        if (!type || isNaN(duration) || isNaN(calories)) {
            alert("Please fill out all the fields properly.");
            return;
        }

        // Bundle payload object structure
        const logData = {
            type: type,
            duration: duration,
            calories: calories,
            timestamp: firebase.firestore.FieldValue.serverTimestamp() // Cloud tracking time
        };

        // Write directly to Firestore cloud collection
        fitnessCollection.add(logData)
            .then(() => {
                console.log("Activity synced securely to Firestore!");
                activityForm.reset(); // Clear entry fields smoothly for the next log
            })
            .catch((error) => {
                console.error("Failed to sync structural log object to cloud backend: ", error);
                alert("Error saving data to database. Check browser dev console.");
            });
    });
}

// Start database stream listener on page startup
window.addEventListener('DOMContentLoaded', loadCloudHistory);