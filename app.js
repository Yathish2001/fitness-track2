// Advanced Fitness Tracking App JavaScript
class FitTrackPro {
    constructor() {
        this.workouts = [];
        this.exercises = this.getDefaultExercises();
        this.goals = [];
        this.personalRecords = {};
        this.user = null;
        this.weightHistory = [];
        this.achievements = [];
        this.init();
    }

    getDefaultExercises() {
        return [
            { id: 1, name: 'Bench Press', category: 'strength', type: 'gym' },
            { id: 2, name: 'Squat', category: 'strength', type: 'gym' },
            { id: 3, name: 'Deadlift', category: 'strength', type: 'gym' },
            { id: 4, name: 'Pull-ups', category: 'strength', type: 'both' },
            { id: 5, name: 'Push-ups', category: 'strength', type: 'home' },
            { id: 6, name: 'Running', category: 'cardio', type: 'both' },
            { id: 7, name: 'Cycling', category: 'cardio', type: 'both' },
            { id: 8, name: 'Swimming', category: 'cardio', type: 'both' },
            { id: 9, name: 'Yoga', category: 'flexibility', type: 'home' },
            { id: 10, name: 'Stretching', category: 'flexibility', type: 'home' },
            { id: 11, name: 'Dumbbell Rows', category: 'strength', type: 'gym' },
            { id: 12, name: 'Lunges', category: 'strength', type: 'home' },
            { id: 13, name: 'Plank', category: 'strength', type: 'home' },
            { id: 14, name: 'Jumping Jacks', category: 'cardio', type: 'home' },
            { id: 15, name: 'Burpees', category: 'cardio', type: 'home' }
        ];
    }

    init() {
        this.loadData();
        this.setupEventListeners();
        this.checkUserRegistration();
        this.updateCurrentDate();
        this.populateExerciseSelects();
    }

    checkUserRegistration() {
        if (!this.user) {
            document.getElementById('registrationModal').classList.remove('hidden');
        } else {
            document.getElementById('registrationModal').classList.add('hidden');
            this.switchTab('dashboard');
            this.updateDashboard();
            this.renderWorkoutPlans();
            this.renderDietPlans();
            this.renderProgress();
            this.renderWorkoutHistory();
        }
    }

    setupEventListeners() {
        // Registration form
        document.getElementById('registrationForm').addEventListener('submit', (e) => {
            e.preventDefault();
            this.registerUser();
        });

        // Workout form submission
        document.getElementById('workoutForm').addEventListener('submit', (e) => {
            e.preventDefault();
            this.saveWorkout();
        });

        // History filters
        document.getElementById('historyFilter').addEventListener('change', () => {
            this.renderWorkoutHistory();
        });

        document.getElementById('historySort').addEventListener('change', () => {
            this.renderWorkoutHistory();
        });

        // Set today's date as default
        document.getElementById('workoutDate').valueAsDate = new Date();
    }

    registerUser() {
        const userName = document.getElementById('userName').value;
        const userEmail = document.getElementById('userEmail').value;
        const currentWeight = parseFloat(document.getElementById('currentWeight').value);
        const userHeight = parseFloat(document.getElementById('userHeight').value);
        const fitnessGoal = document.getElementById('fitnessGoal').value;
        const workoutPreference = document.getElementById('workoutPreference').value;

        this.user = {
            name: userName,
            email: userEmail,
            currentWeight: currentWeight,
            height: userHeight,
            goal: fitnessGoal,
            preference: workoutPreference,
            joinDate: new Date().toISOString(),
            targetWeight: this.calculateTargetWeight(currentWeight, fitnessGoal)
        };

        // Initialize weight history
        this.weightHistory = [{
            date: new Date().toISOString().split('T')[0],
            weight: currentWeight
        }];

        this.saveData();
        this.checkUserRegistration();
        this.showNotification(`Welcome to FitTrack Pro, ${userName}!`, 'success');
    }

    calculateTargetWeight(currentWeight, goal) {
        switch (goal) {
            case 'lose':
                return currentWeight - 10; // Target to lose 10 kg
            case 'gain':
                return currentWeight + 7; // Target to gain 7 kg muscle
            case 'maintain':
                return currentWeight;
            default:
                return currentWeight;
        }
    }

    updateCurrentDate() {
        const options = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
        const today = new Date().toLocaleDateString('en-US', options);
        // You can add this to the UI if needed
    }

    switchTab(tabName) {
        // Hide all tabs
        document.querySelectorAll('.tab-content').forEach(tab => {
            tab.classList.remove('active');
        });

        // Remove active state from all tab buttons
        document.querySelectorAll('.tab-btn').forEach(btn => {
            btn.classList.remove('text-purple-600', 'border-purple-600');
            btn.classList.add('text-gray-600', 'border-transparent');
        });

        // Show selected tab
        const selectedTab = document.getElementById(tabName);
        if (selectedTab) {
            selectedTab.classList.add('active');
            selectedTab.classList.add('animate-fade-in');
        }

        // Add active state to selected tab button
        const activeBtn = document.querySelector(`[data-tab="${tabName}"]`);
        if (activeBtn) {
            activeBtn.classList.remove('text-gray-600', 'border-transparent');
            activeBtn.classList.add('text-orange-600', 'border-orange-600');
        }

        // Update tab-specific content
        if (tabName === 'dashboard') {
            this.updateDashboard();
        } else if (tabName === 'plans') {
            this.renderWorkoutPlans();
        } else if (tabName === 'diet') {
            this.renderDietPlans();
        } else if (tabName === 'progress') {
            this.renderProgress();
        } else if (tabName === 'history') {
            this.renderWorkoutHistory();
        }
    }

    updateDashboard() {
        if (!this.user) return;

        // Update user header
        document.getElementById('headerUserName').textContent = this.user.name;

        // Update user stats
        const bmi = this.calculateBMI(this.user.currentWeight, this.user.height);
        const goalProgress = this.calculateGoalProgress();
        
        document.getElementById('userStats').innerHTML = `
            <p><strong>Name:</strong> ${this.user.name}</p>
            <p><strong>Email:</strong> ${this.user.email}</p>
            <p><strong>Current Weight:</strong> ${this.user.currentWeight} kg</p>
            <p><strong>Target Weight:</strong> ${this.user.targetWeight} kg</p>
            <p><strong>BMI:</strong> ${bmi.toFixed(1)}</p>
            <p><strong>Goal:</strong> ${this.user.goal.charAt(0).toUpperCase() + this.user.goal.slice(1)} Weight</p>
            <p><strong>Preference:</strong> ${this.user.preference.charAt(0).toUpperCase() + this.user.preference.slice(1)} Workout</p>
        `;

        // Update progress circle
        this.updateProgressCircle(goalProgress);

        // Calculate stats
        const totalWorkouts = this.workouts.length;
        const currentStreak = this.calculateCurrentStreak();
        const weightProgress = this.user.targetWeight - this.user.currentWeight;
        const caloriesBurned = this.calculateTotalCalories();

        // Update DOM
        document.getElementById('totalWorkouts').textContent = totalWorkouts;
        document.getElementById('currentStreak').textContent = currentStreak;
        document.getElementById('weightProgress').textContent = weightProgress > 0 ? `+${weightProgress}` : weightProgress;
        document.getElementById('caloriesBurned').textContent = caloriesBurned.toLocaleString();
    }

    calculateBMI(weight, height) {
        // Convert height from cm to meters for BMI calculation
        const heightInMeters = height / 100;
        return weight / (heightInMeters * heightInMeters);
    }

    calculateGoalProgress() {
        if (!this.user) return 0;
        
        const totalChange = Math.abs(this.user.targetWeight - this.weightHistory[0].weight);
        const currentChange = Math.abs(this.user.currentWeight - this.weightHistory[0].weight);
        
        if (totalChange === 0) return 100;
        return Math.min((currentChange / totalChange) * 100, 100);
    }

    updateProgressCircle(percentage) {
        const circle = document.getElementById('progressCircle');
        const circumference = 2 * Math.PI * 36;
        const offset = circumference - (percentage / 100) * circumference;
        circle.style.strokeDashoffset = offset;
    }

    calculateCurrentStreak() {
        if (this.workouts.length === 0) return 0;

        const sortedWorkouts = [...this.workouts].sort((a, b) => new Date(b.date) - new Date(a.date));
        let streak = 0;
        let currentDate = new Date();
        currentDate.setHours(0, 0, 0, 0);

        for (const workout of sortedWorkouts) {
            const workoutDate = new Date(workout.date);
            workoutDate.setHours(0, 0, 0, 0);
            
            const diffDays = Math.floor((currentDate - workoutDate) / (1000 * 60 * 60 * 24));
            
            if (diffDays === streak) {
                streak++;
            } else if (diffDays > streak) {
                break;
            }
        }

        return streak;
    }

    calculateTotalCalories() {
        let totalCalories = 0;
        this.workouts.forEach(workout => {
            workout.exercises.forEach(exercise => {
                // Estimate calories based on exercise type and intensity
                const baseCalories = {
                    'cardio': 10,
                    'strength': 8,
                    'flexibility': 3
                };
                
                const category = this.exercises.find(ex => ex.id === exercise.exerciseId)?.category || 'strength';
                totalCalories += (baseCalories[category] || 5) * exercise.sets * exercise.reps;
            });
        });
        return totalCalories;
    }

    saveWorkout() {
        const workoutName = document.getElementById('workoutName').value;
        const workoutDate = document.getElementById('workoutDate').value;
        const exercises = [];

        document.querySelectorAll('.exercise-entry').forEach(entry => {
            const exerciseSelect = entry.querySelector('.exercise-select');
            const setsInput = entry.querySelector('.sets-input');
            const repsInput = entry.querySelector('.reps-input');
            const weightInput = entry.querySelector('.weight-input');

            if (exerciseSelect.value && setsInput.value && repsInput.value) {
                exercises.push({
                    exerciseId: parseInt(exerciseSelect.value),
                    exerciseName: exerciseSelect.options[exerciseSelect.selectedIndex].text,
                    sets: parseInt(setsInput.value),
                    reps: parseInt(repsInput.value),
                    weight: parseFloat(weightInput.value) || 0
                });

                // Check for personal records
                this.checkPersonalRecord(exerciseSelect.value, parseFloat(weightInput.value) || 0);
            }
        });

        if (exercises.length === 0) {
            alert('Please add at least one exercise to your workout.');
            return;
        }

        const workout = {
            id: Date.now(),
            name: workoutName,
            date: workoutDate,
            exercises: exercises,
            timestamp: new Date().toISOString()
        };

        this.workouts.push(workout);
        this.saveData();
        this.clearWorkoutForm();
        this.updateDashboard();
        this.renderWorkoutHistory();
        this.checkAchievements();
        this.switchTab('dashboard');
        
        this.showNotification('Workout saved successfully!', 'success');
    }

    checkPersonalRecord(exerciseId, weight) {
        if (!this.personalRecords[exerciseId] || weight > this.personalRecords[exerciseId]) {
            this.personalRecords[exerciseId] = weight;
            this.saveData();
        }
    }

    clearWorkoutForm() {
        document.getElementById('workoutForm').reset();
        document.getElementById('workoutDate').valueAsDate = new Date();
        
        // Keep only one exercise entry and clear it
        const exercisesList = document.getElementById('exercisesList');
        exercisesList.innerHTML = `
            <div class="exercise-entry border border-gray-200 rounded-lg p-4">
                <div class="grid grid-cols-1 md:grid-cols-4 gap-4">
                    <select class="exercise-select px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-purple-500" required>
                        <option value="">Select Exercise</option>
                    </select>
                    <input type="number" class="sets-input px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-purple-500" placeholder="Sets" min="1" required>
                    <input type="number" class="reps-input px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-purple-500" placeholder="Reps" min="1" required>
                    <input type="number" class="weight-input px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-purple-500" placeholder="Weight (lbs)" min="0" step="2.5">
                </div>
            </div>
        `;
        this.populateExerciseSelects();
    }

    addExerciseField() {
        const exercisesList = document.getElementById('exercisesList');
        const newExercise = document.createElement('div');
        newExercise.className = 'exercise-entry border border-gray-200 rounded-lg p-4';
        newExercise.innerHTML = `
            <div class="grid grid-cols-1 md:grid-cols-4 gap-4">
                <select class="exercise-select px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-purple-500" required>
                    <option value="">Select Exercise</option>
                </select>
                <input type="number" class="sets-input px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-purple-500" placeholder="Sets" min="1" required>
                <input type="number" class="reps-input px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-purple-500" placeholder="Reps" min="1" required>
                <input type="number" class="weight-input px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-purple-500" placeholder="Weight (lbs)" min="0" step="2.5">
                <button type="button" onclick="this.closest('.exercise-entry').remove()" class="bg-red-500 text-white px-3 py-2 rounded hover:bg-red-600 transition">
                    <i class="fas fa-trash"></i>
                </button>
            </div>
        `;
        exercisesList.appendChild(newExercise);
        this.populateExerciseSelects();
    }

    populateExerciseSelects() {
        const selects = document.querySelectorAll('.exercise-select');
        selects.forEach(select => {
            const currentValue = select.value;
            select.innerHTML = '<option value="">Select Exercise</option>';
            
            // Filter exercises based on user preference
            const filteredExercises = this.user && this.user.preference === 'home' 
                ? this.exercises.filter(ex => ex.type === 'home' || ex.type === 'both')
                : this.exercises;
            
            filteredExercises.forEach(exercise => {
                const option = document.createElement('option');
                option.value = exercise.id;
                option.textContent = exercise.name;
                if (exercise.id == currentValue) {
                    option.selected = true;
                }
                select.appendChild(option);
            });
        });
    }

    renderWorkoutPlans() {
        if (!this.user) return;

        // Only show the relevant workout plan based on user preference
        if (this.user.preference === 'gym') {
            const gymPlan = this.getGymWorkoutPlan();
            document.getElementById('gymWorkoutPlan').innerHTML = gymPlan.map((day, index) => `
                <div class="border border-gray-200 rounded-lg p-4 hover:shadow-md transition">
                    <h4 class="font-semibold text-gray-800 mb-2">Day ${index + 1}: ${day.day}</h4>
                    <div class="space-y-2">
                        ${day.exercises.map(exercise => `
                            <div class="flex justify-between items-center bg-gray-50 p-2 rounded">
                                <span class="text-sm">${exercise.name}</span>
                                <span class="text-xs text-gray-600">${exercise.sets} × ${exercise.reps}</span>
                            </div>
                        `).join('')}
                    </div>
                </div>
            `).join('');
            
            // Hide home workout section
            const homeSection = document.getElementById('homeWorkoutPlan').closest('.bg-white');
            if (homeSection) {
                homeSection.style.display = 'none';
            }
        } else {
            const homePlan = this.getHomeWorkoutPlan();
            document.getElementById('homeWorkoutPlan').innerHTML = homePlan.map((day, index) => `
                <div class="border border-gray-200 rounded-lg p-4 hover:shadow-md transition">
                    <h4 class="font-semibold text-gray-800 mb-2">Day ${index + 1}: ${day.day}</h4>
                    <div class="space-y-2">
                        ${day.exercises.map(exercise => `
                            <div class="flex justify-between items-center bg-gray-50 p-2 rounded">
                                <span class="text-sm">${exercise.name}</span>
                                <span class="text-xs text-gray-600">${exercise.sets} × ${exercise.reps}</span>
                            </div>
                        `).join('')}
                    </div>
                </div>
            `).join('');
            
            // Hide gym workout section
            const gymSection = document.getElementById('gymWorkoutPlan').closest('.bg-white');
            if (gymSection) {
                gymSection.style.display = 'none';
            }
        }
    }

    getGymWorkoutPlan() {
        return [
            {
                day: 'Chest & Triceps',
                exercises: [
                    { name: 'Bench Press', sets: 4, reps: 8 },
                    { name: 'Incline Dumbbell Press', sets: 3, reps: 10 },
                    { name: 'Cable Flyes', sets: 3, reps: 12 },
                    { name: 'Tricep Pushdowns', sets: 3, reps: 12 },
                    { name: 'Overhead Tricep Extension', sets: 3, reps: 10 }
                ]
            },
            {
                day: 'Back & Biceps',
                exercises: [
                    { name: 'Deadlifts', sets: 4, reps: 6 },
                    { name: 'Pull-ups', sets: 3, reps: 8 },
                    { name: 'Bent Over Rows', sets: 4, reps: 10 },
                    { name: 'Barbell Curls', sets: 3, reps: 12 },
                    { name: 'Hammer Curls', sets: 3, reps: 10 }
                ]
            },
            {
                day: 'Legs',
                exercises: [
                    { name: 'Squats', sets: 4, reps: 8 },
                    { name: 'Leg Press', sets: 3, reps: 12 },
                    { name: 'Romanian Deadlifts', sets: 3, reps: 10 },
                    { name: 'Leg Extensions', sets: 3, reps: 15 },
                    { name: 'Calf Raises', sets: 4, reps: 15 }
                ]
            },
            {
                day: 'Shoulders & Abs',
                exercises: [
                    { name: 'Overhead Press', sets: 4, reps: 8 },
                    { name: 'Lateral Raises', sets: 3, reps: 12 },
                    { name: 'Face Pulls', sets: 3, reps: 15 },
                    { name: 'Plank', sets: 3, reps: '60s' },
                    { name: 'Crunches', sets: 3, reps: 20 }
                ]
            },
            {
                day: 'Cardio & Core',
                exercises: [
                    { name: 'Treadmill Running', sets: 1, reps: '30 min' },
                    { name: 'Rowing Machine', sets: 1, reps: '15 min' },
                    { name: 'Russian Twists', sets: 3, reps: 20 },
                    { name: 'Leg Raises', sets: 3, reps: 15 },
                    { name: 'Mountain Climbers', sets: 3, reps: 20 }
                ]
            },
            {
                day: 'Full Body Strength',
                exercises: [
                    { name: 'Deadlifts', sets: 3, reps: 5 },
                    { name: 'Bench Press', sets: 3, reps: 8 },
                    { name: 'Squats', sets: 3, reps: 10 },
                    { name: 'Pull-ups', sets: 3, reps: 6 },
                    { name: 'Overhead Press', sets: 3, reps: 8 }
                ]
            },
            {
                day: 'Active Recovery',
                exercises: [
                    { name: 'Light Jogging', sets: 1, reps: '20 min' },
                    { name: 'Stretching', sets: 1, reps: '15 min' },
                    { name: 'Foam Rolling', sets: 1, reps: '10 min' },
                    { name: 'Yoga', sets: 1, reps: '20 min' },
                    { name: 'Walking', sets: 1, reps: '30 min' }
                ]
            }
        ];
    }

    getHomeWorkoutPlan() {
        return [
            {
                day: 'Upper Body',
                exercises: [
                    { name: 'Push-ups', sets: 4, reps: 15 },
                    { name: 'Diamond Push-ups', sets: 3, reps: 10 },
                    { name: 'Bodyweight Rows', sets: 4, reps: 12 },
                    { name: 'Pike Push-ups', sets: 3, reps: 8 },
                    { name: 'Tricep Dips', sets: 3, reps: 12 }
                ]
            },
            {
                day: 'Lower Body',
                exercises: [
                    { name: 'Bodyweight Squats', sets: 4, reps: 20 },
                    { name: 'Lunges', sets: 3, reps: 12 },
                    { name: 'Glute Bridges', sets: 3, reps: 15 },
                    { name: 'Calf Raises', sets: 3, reps: 20 },
                    { name: 'Wall Sit', sets: 3, reps: '45s' }
                ]
            },
            {
                day: 'Core & Cardio',
                exercises: [
                    { name: 'Burpees', sets: 3, reps: 10 },
                    { name: 'Mountain Climbers', sets: 3, reps: 20 },
                    { name: 'Plank', sets: 3, reps: '60s' },
                    { name: 'Jumping Jacks', sets: 3, reps: 30 },
                    { name: 'High Knees', sets: 3, reps: 30 }
                ]
            },
            {
                day: 'Full Body',
                exercises: [
                    { name: 'Push-ups', sets: 3, reps: 12 },
                    { name: 'Bodyweight Squats', sets: 3, reps: 15 },
                    { name: 'Lunges', sets: 3, reps: 10 },
                    { name: 'Plank', sets: 3, reps: '45s' },
                    { name: 'Jumping Jacks', sets: 3, reps: 25 }
                ]
            },
            {
                day: 'HIIT Cardio',
                exercises: [
                    { name: 'Burpees', sets: 5, reps: '30s work, 30s rest' },
                    { name: 'High Knees', sets: 5, reps: '30s work, 30s rest' },
                    { name: 'Jump Squats', sets: 5, reps: '30s work, 30s rest' },
                    { name: 'Mountain Climbers', sets: 5, reps: '30s work, 30s rest' },
                    { name: 'Rest', sets: 1, reps: '2 minutes between rounds' }
                ]
            },
            {
                day: 'Strength & Balance',
                exercises: [
                    { name: 'Single Leg Squats', sets: 3, reps: 8 },
                    { name: 'Push-ups', sets: 3, reps: 15 },
                    { name: 'Side Plank', sets: 3, reps: '30s each side' },
                    { name: 'Superman', sets: 3, reps: 15 },
                    { name: 'Bird Dog', sets: 3, reps: 10 }
                ]
            },
            {
                day: 'Flexibility & Recovery',
                exercises: [
                    { name: 'Yoga Flow', sets: 1, reps: '20 min' },
                    { name: 'Dynamic Stretching', sets: 1, reps: '10 min' },
                    { name: 'Foam Rolling', sets: 1, reps: '10 min' },
                    { name: 'Deep Breathing', sets: 1, reps: '5 min' },
                    { name: 'Light Walk', sets: 1, reps: '30 min' }
                ]
            }
        ];
    }

    renderDietPlans() {
        if (!this.user) return;

        // Only show the relevant diet plan based on user preference
        if (this.user.preference === 'gym') {
            const gymDiet = this.getGymDietPlan();
            document.getElementById('gymDietPlan').innerHTML = gymDiet.map(meal => `
                <div class="border border-gray-200 rounded-lg p-4 hover:shadow-md transition">
                    <h4 class="font-semibold text-gray-800 mb-2">${meal.type}</h4>
                    <div class="space-y-1">
                        ${meal.items.map(item => `
                            <div class="text-sm text-gray-600">• ${item}</div>
                        `).join('')}
                    </div>
                    <div class="mt-2 text-xs text-gray-500">
                        Calories: ${meal.calories} | Protein: ${meal.protein}g
                    </div>
                </div>
            `).join('');
            
            // Hide home diet section
            const homeSection = document.getElementById('homeDietPlan').closest('.bg-white');
            if (homeSection) {
                homeSection.style.display = 'none';
            }
        } else {
            const homeDiet = this.getHomeDietPlan();
            document.getElementById('homeDietPlan').innerHTML = homeDiet.map(meal => `
                <div class="border border-gray-200 rounded-lg p-4 hover:shadow-md transition">
                    <h4 class="font-semibold text-gray-800 mb-2">${meal.type}</h4>
                    <div class="space-y-1">
                        ${meal.items.map(item => `
                            <div class="text-sm text-gray-600">• ${item}</div>
                        `).join('')}
                    </div>
                    <div class="mt-2 text-xs text-gray-500">
                        Calories: ${meal.calories} | Protein: ${meal.protein}g
                    </div>
                </div>
            `).join('');
            
            // Hide gym diet section
            const gymSection = document.getElementById('gymDietPlan').closest('.bg-white');
            if (gymSection) {
                gymSection.style.display = 'none';
            }
        }
    }

    getGymDietPlan() {
        const baseMeals = [
            {
                type: 'Breakfast (नाश्ता)',
                items: ['6 egg whites + 2 whole eggs', '1 cup oats with almonds & honey', '1 banana', 'Masala chai or black coffee'],
                calories: 450,
                protein: 35
            },
            {
                type: 'Mid-Morning Snack (सुबह का नाश्ता)',
                items: ['Greek yogurt with walnuts', 'Apple or seasonal fruit', 'Protein shake with elaichi'],
                calories: 300,
                protein: 25
            },
            {
                type: 'Lunch (दोपहर का भोजन)',
                items: ['6oz grilled chicken breast or paneer tikka', '1 cup brown rice or roti', 'Mixed vegetables sabzi', 'Desi ghee dressing'],
                calories: 500,
                protein: 40
            },
            {
                type: 'Pre-Workout',
                items: ['Banana with peanut butter', 'Energy bar', 'Nimbu pani with honey'],
                calories: 250,
                protein: 10
            },
            {
                type: 'Post-Workout',
                items: ['Protein shake with creatine', 'Puffed rice (murmura) with jaggery', 'Coconut water or electrolyte drink'],
                calories: 350,
                protein: 30
            },
            {
                type: 'Dinner (रात का खाना)',
                items: ['8oz grilled chicken/fish or dal makhani', 'Sweet potato or chapati', 'Large salad with desi dressing', 'Quinoa or brown rice'],
                calories: 600,
                protein: 45
            }
        ];

        // Adjust based on user's goal
        if (this.user.goal === 'lose') {
            return baseMeals.map(meal => ({
                ...meal,
                calories: Math.floor(meal.calories * 0.8)
            }));
        } else if (this.user.goal === 'gain') {
            return baseMeals.map(meal => ({
                ...meal,
                calories: Math.floor(meal.calories * 1.3),
                protein: meal.protein + 10
            }));
        }

        return baseMeals;
    }

    getHomeDietPlan() {
        const baseMeals = [
            {
                type: 'Breakfast (नाश्ता)',
                items: ['3 whole eggs or moong dal cheela', 'Whole grain toast or paratha', 'Mixed berries or seasonal fruits', 'Green tea or masala chai'],
                calories: 400,
                protein: 20
            },
            {
                type: 'Mid-Morning Snack (सुबह का नाश्ता)',
                items: ['Handful of mixed nuts', 'Orange or seasonal fruit', 'Cottage cheese (paneer) or dahi'],
                calories: 250,
                protein: 15
            },
            {
                type: 'Lunch (दोपहर का भोजन)',
                items: ['Chicken curry or chole/chana masala', 'Brown rice or roti', 'Mixed vegetables sabzi', 'Light curd or raita'],
                calories: 450,
                protein: 30
            },
            {
                type: 'Afternoon Snack (शाम का नाश्ता)',
                items: ['Apple with peanut butter', 'Protein bar or roasted chana', 'Buttermilk (chaas) or water'],
                calories: 200,
                protein: 10
            },
            {
                type: 'Dinner (रात का खाना)',
                items: ['Grilled fish or dal tadka', 'Roasted vegetables or sabzi', 'Quinoa or whole wheat roti', 'Green salad with lemon dressing'],
                calories: 500,
                protein: 35
            }
        ];

        // Adjust based on user's goal
        if (this.user.goal === 'lose') {
            return baseMeals.map(meal => ({
                ...meal,
                calories: Math.floor(meal.calories * 0.85)
            }));
        } else if (this.user.goal === 'gain') {
            return baseMeals.map(meal => ({
                ...meal,
                calories: Math.floor(meal.calories * 1.2),
                protein: meal.protein + 8
            }));
        }

        return baseMeals;
    }

    renderProgress() {
        if (!this.user) return;

        // Render achievement badges
        const badges = this.getAchievementBadges();
        document.getElementById('achievementBadges').innerHTML = badges.map(badge => `
            <div class="text-center p-3 ${badge.earned ? 'bg-yellow-100 border-2 border-yellow-400' : 'bg-gray-100 border-2 border-gray-300'} rounded-lg">
                <i class="fas ${badge.icon} text-2xl ${badge.earned ? 'text-yellow-600' : 'text-gray-400'}"></i>
                <p class="text-xs mt-1 font-semibold">${badge.name}</p>
            </div>
        `).join('');

        // Render leaderboard
        const leaderboard = this.getLeaderboard();
        document.getElementById('leaderboard').innerHTML = leaderboard.map((user, index) => `
            <div class="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                <div class="flex items-center">
                    <span class="font-bold text-lg mr-3">${index + 1}</span>
                    <div>
                        <p class="font-semibold">${user.name}</p>
                        <p class="text-xs text-gray-600">${user.workouts} workouts</p>
                    </div>
                </div>
                <div class="text-right">
                    <span class="font-bold text-orange-600">${user.points}</span>
                    <p class="text-xs text-gray-600">points</p>
                </div>
            </div>
        `).join('');

        // Render challenges
        const challenges = this.getChallenges();
        document.getElementById('challenges').innerHTML = challenges.map(challenge => `
            <div class="border border-gray-200 rounded-lg p-4 hover:shadow-md transition cursor-pointer">
                <div class="flex justify-between items-start mb-2">
                    <h4 class="font-semibold text-gray-800">${challenge.name}</h4>
                    <span class="text-xs px-2 py-1 bg-orange-100 text-orange-600 rounded-full">${challenge.difficulty}</span>
                </div>
                <p class="text-sm text-gray-600 mb-2">${challenge.description}</p>
                <div class="flex justify-between items-center">
                    <span class="text-xs text-gray-500">Ends: ${challenge.endDate}</span>
                    <span class="text-sm font-bold text-orange-600">${challenge.points} pts</span>
                </div>
            </div>
        `).join('');

        // Render weight chart (simplified version)
        this.renderWeightChart();
    }

    getAchievementBadges() {
        const badges = [
            { id: 1, name: 'First Workout', icon: 'fa-star', earned: this.workouts.length > 0 },
            { id: 2, name: 'Week Warrior', icon: 'fa-calendar-check', earned: this.calculateCurrentStreak() >= 7 },
            { id: 3, name: 'Gym Rat', icon: 'fa-dumbbell', earned: this.workouts.length >= 10 },
            { id: 4, name: 'Cardio King', icon: 'fa-heartbeat', earned: this.workouts.filter(w => w.exercises.some(e => this.exercises.find(ex => ex.id === e.exerciseId)?.category === 'cardio')).length >= 5 },
            { id: 5, name: 'Strength Master', icon: 'fa-medal', earned: Object.keys(this.personalRecords).length >= 3 },
            { id: 6, name: 'Dedicated', icon: 'fa-trophy', earned: this.calculateCurrentStreak() >= 30 },
            { id: 7, name: 'Calorie Crusher', icon: 'fa-fire', earned: this.calculateTotalCalories() >= 5000 },
            { id: 8, name: 'Goal Getter', icon: 'fa-bullseye', earned: this.calculateGoalProgress() >= 100 }
        ];

        return badges;
    }

    getLeaderboard() {
        // Simulated leaderboard data
        return [
            { name: this.user.name, workouts: this.workouts.length, points: this.calculateUserPoints() },
            { name: 'Alex Johnson', workouts: 45, points: 2250 },
            { name: 'Sarah Chen', workouts: 38, points: 1900 },
            { name: 'Mike Davis', workouts: 32, points: 1600 },
            { name: 'Emma Wilson', workouts: 28, points: 1400 }
        ].sort((a, b) => b.points - a.points);
    }

    calculateUserPoints() {
        return this.workouts.length * 50 + this.calculateCurrentStreak() * 10 + Object.keys(this.personalRecords).length * 25;
    }

    getChallenges() {
        return [
            {
                name: '30-Day Workout Streak',
                description: 'Complete a workout every day for 30 days',
                difficulty: 'Hard',
                points: 500,
                endDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toLocaleDateString()
            },
            {
                name: 'Lift Your Bodyweight',
                description: 'Total weight lifted equals your bodyweight',
                difficulty: 'Medium',
                points: 300,
                endDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toLocaleDateString()
            },
            {
                name: 'Cardio Champion',
                description: 'Burn 1000 calories in cardio workouts',
                difficulty: 'Easy',
                points: 200,
                endDate: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000).toLocaleDateString()
            }
        ];
    }

    renderWeightChart() {
        const chartContainer = document.getElementById('weightChart');
        if (this.weightHistory.length < 2) {
            chartContainer.innerHTML = '<p class="text-gray-500">Add more weight entries to see your progress chart</p>';
            return;
        }

        // Simple text-based chart (in a real app, you'd use a charting library)
        const chartData = this.weightHistory.map(entry => ({
            date: new Date(entry.date).toLocaleDateString(),
            weight: entry.weight
        }));

        chartContainer.innerHTML = `
            <div class="w-full">
                <h4 class="font-semibold text-gray-800 mb-4">Weight Progress</h4>
                <div class="space-y-2">
                    ${chartData.map(data => `
                        <div class="flex justify-between items-center p-2 bg-gray-50 rounded">
                            <span class="text-sm">${data.date}</span>
                            <span class="font-semibold ${data.weight <= this.user.targetWeight ? 'text-green-600' : 'text-orange-600'}">${data.weight} kg</span>
                        </div>
                    `).join('')}
                </div>
                <div class="mt-4 text-center">
                    <p class="text-sm text-gray-600">Starting: ${this.weightHistory[0].weight} kg</p>
                    <p class="text-sm text-gray-600">Current: ${this.user.currentWeight} kg</p>
                    <p class="text-sm text-gray-600">Target: ${this.user.targetWeight} kg</p>
                </div>
            </div>
        `;
    }

    checkAchievements() {
        const badges = this.getAchievementBadges();
        const newBadges = badges.filter(badge => badge.earned && !this.achievements.includes(badge.id));
        
        if (newBadges.length > 0) {
            newBadges.forEach(badge => {
                this.achievements.push(badge.id);
                this.showNotification(`🏆 Achievement Unlocked: ${badge.name}!`, 'success');
            });
            this.saveData();
        }
    }

    renderWorkoutHistory() {
        const historyDiv = document.getElementById('workoutHistory');
        let filteredWorkouts = [...this.workouts];

        // Apply date filter
        const dateFilter = document.getElementById('historyFilter').value;
        if (dateFilter) {
            filteredWorkouts = filteredWorkouts.filter(workout => workout.date >= dateFilter);
        }

        // Apply sorting
        const sortBy = document.getElementById('historySort').value;
        switch (sortBy) {
            case 'date-desc':
                filteredWorkouts.sort((a, b) => new Date(b.date) - new Date(a.date));
                break;
            case 'date-asc':
                filteredWorkouts.sort((a, b) => new Date(a.date) - new Date(b.date));
                break;
            case 'name':
                filteredWorkouts.sort((a, b) => a.name.localeCompare(b.name));
                break;
        }

        if (filteredWorkouts.length === 0) {
            historyDiv.innerHTML = '<p class="text-gray-500 text-center py-8">No workout history available.</p>';
            return;
        }

        historyDiv.innerHTML = filteredWorkouts.map(workout => `
            <div class="workout-entry bg-gray-50 p-6 rounded-lg animate-slide-up">
                <div class="flex justify-between items-start mb-4">
                    <div>
                        <h4 class="font-semibold text-gray-800 text-lg">${workout.name}</h4>
                        <p class="text-gray-600">${new Date(workout.date).toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</p>
                    </div>
                    <button onclick="app.deleteWorkout(${workout.id})" class="text-red-500 hover:text-red-700 transition">
                        <i class="fas fa-trash"></i>
                    </button>
                </div>
                <div class="space-y-2">
                    ${workout.exercises.map(exercise => `
                        <div class="flex justify-between items-center bg-white p-3 rounded">
                            <span class="font-medium">${exercise.exerciseName}</span>
                            <span class="text-gray-600">${exercise.sets} sets × ${exercise.reps} reps${exercise.weight ? ' @ ' + exercise.weight + ' kg' : ''}</span>
                        </div>
                    `).join('')}
                </div>
                <div class="mt-4 pt-4 border-t border-gray-200">
                    <div class="flex justify-between items-center">
                        <span class="text-sm text-gray-600">Total Volume:</span>
                        <span class="font-semibold text-orange-600">
                            ${workout.exercises.reduce((sum, ex) => sum + ex.sets * ex.reps * ex.weight, 0).toLocaleString()} kg
                        </span>
                    </div>
                </div>
            </div>
        `).join('');
    }

    deleteWorkout(workoutId) {
        if (confirm('Are you sure you want to delete this workout?')) {
            this.workouts = this.workouts.filter(workout => workout.id !== workoutId);
            this.saveData();
            this.updateDashboard();
            this.renderWorkoutHistory();
            this.showNotification('Workout deleted successfully!', 'info');
        }
    }

    showUserProfile() {
        if (!this.user) return;

        const profileContent = document.getElementById('userProfileContent');
        profileContent.innerHTML = `
            <div class="space-y-4">
                <div class="text-center">
                    <div class="w-20 h-20 bg-purple-100 rounded-full flex items-center justify-center mx-auto mb-3">
                        <i class="fas fa-user text-purple-600 text-2xl"></i>
                    </div>
                    <h4 class="font-bold text-lg">${this.user.name}</h4>
                    <p class="text-gray-600">${this.user.email}</p>
                </div>
                
                <div class="border-t pt-4">
                    <h5 class="font-semibold mb-2">Profile Details</h5>
                    <div class="space-y-2 text-sm">
                        <div class="flex justify-between">
                            <span class="text-gray-600">Join Date:</span>
                            <span>${new Date(this.user.joinDate).toLocaleDateString()}</span>
                        </div>
                        <div class="flex justify-between">
                            <span class="text-gray-600">Current Weight:</span>
                            <span>${this.user.currentWeight} kg</span>
                        </div>
                        <div class="flex justify-between">
                            <span class="text-gray-600">Target Weight:</span>
                            <span>${this.user.targetWeight} kg</span>
                        </div>
                        <div class="flex justify-between">
                            <span class="text-gray-600">Height:</span>
                            <span>${this.user.height} cm</span>
                        </div>
                        <div class="flex justify-between">
                            <span class="text-gray-600">Goal:</span>
                            <span>${this.user.goal.charAt(0).toUpperCase() + this.user.goal.slice(1)}</span>
                        </div>
                        <div class="flex justify-between">
                            <span class="text-gray-600">Preference:</span>
                            <span>${this.user.preference.charAt(0).toUpperCase() + this.user.preference.slice(1)}</span>
                        </div>
                    </div>
                </div>
                
                <div class="border-t pt-4">
                    <h5 class="font-semibold mb-2">Stats</h5>
                    <div class="space-y-2 text-sm">
                        <div class="flex justify-between">
                            <span class="text-gray-600">Total Workouts:</span>
                            <span>${this.workouts.length}</span>
                        </div>
                        <div class="flex justify-between">
                            <span class="text-gray-600">Current Streak:</span>
                            <span>${this.calculateCurrentStreak()} days</span>
                        </div>
                        <div class="flex justify-between">
                            <span class="text-gray-600">Achievements:</span>
                            <span>${this.achievements.length}</span>
                        </div>
                    </div>
                </div>
                
                <button onclick="app.exportData()" class="w-full bg-orange-600 text-white py-2 rounded-lg hover:bg-orange-700 transition">
                    <i class="fas fa-download mr-2"></i>Export Data
                </button>
            </div>
        `;

        document.getElementById('userProfileModal').classList.remove('hidden');
    }

    hideUserProfile() {
        document.getElementById('userProfileModal').classList.add('hidden');
    }

    showNotification(message, type = 'info') {
        // Create notification element
        const notification = document.createElement('div');
        notification.className = `fixed top-20 right-4 px-6 py-3 rounded-lg shadow-lg z-50 transform transition-all duration-300 translate-x-full`;
        
        // Set color based on type
        const colors = {
            'success': 'bg-green-500 text-white',
            'error': 'bg-red-500 text-white',
            'info': 'bg-blue-500 text-white',
            'warning': 'bg-yellow-500 text-white'
        };
        
        notification.className += ` ${colors[type] || colors.info}`;
        notification.innerHTML = `
            <div class="flex items-center">
                <span>${message}</span>
                <button onclick="this.parentElement.parentElement.remove()" class="ml-4 text-white hover:text-gray-200">
                    <i class="fas fa-times"></i>
                </button>
            </div>
        `;
        
        document.body.appendChild(notification);
        
        // Slide in
        setTimeout(() => {
            notification.classList.remove('translate-x-full');
        }, 100);
        
        // Auto remove after 3 seconds
        setTimeout(() => {
            notification.classList.add('translate-x-full');
            setTimeout(() => notification.remove(), 300);
        }, 3000);
    }

    exportData() {
        const data = {
            user: this.user,
            workouts: this.workouts,
            exercises: this.exercises,
            goals: this.goals,
            personalRecords: this.personalRecords,
            weightHistory: this.weightHistory,
            achievements: this.achievements,
            exportDate: new Date().toISOString()
        };

        const dataStr = JSON.stringify(data, null, 2);
        const dataUri = 'data:application/json;charset=utf-8,'+ encodeURIComponent(dataStr);

        const exportFileDefaultName = `fittrack-pro-data-${new Date().toISOString().split('T')[0]}.json`;

        const linkElement = document.createElement('a');
        linkElement.setAttribute('href', dataUri);
        linkElement.setAttribute('download', exportFileDefaultName);
        linkElement.click();
        
        this.showNotification('Data exported successfully!', 'success');
    }

    saveData() {
        const data = {
            user: this.user,
            workouts: this.workouts,
            exercises: this.exercises,
            goals: this.goals,
            personalRecords: this.personalRecords,
            weightHistory: this.weightHistory,
            achievements: this.achievements
        };
        localStorage.setItem('fittrack-pro-data', JSON.stringify(data));
    }

    loadData() {
        const savedData = localStorage.getItem('fittrack-pro-data');
        if (savedData) {
            try {
                const data = JSON.parse(savedData);
                this.user = data.user || null;
                this.workouts = data.workouts || [];
                this.exercises = data.exercises || this.getDefaultExercises();
                this.goals = data.goals || [];
                this.personalRecords = data.personalRecords || {};
                this.weightHistory = data.weightHistory || [];
                this.achievements = data.achievements || [];
            } catch (error) {
                console.error('Error loading saved data:', error);
                this.exercises = this.getDefaultExercises();
            }
        }
    }
}

// Global functions for onclick handlers
function switchTab(tabName) {
    app.switchTab(tabName);
}

function addExerciseField() {
    app.addExerciseField();
}

function clearWorkoutForm() {
    app.clearWorkoutForm();
}

function showUserProfile() {
    app.showUserProfile();
}

function hideUserProfile() {
    app.hideUserProfile();
}

function exportData() {
    app.exportData();
}

// Initialize app when DOM is loaded
let app;
document.addEventListener('DOMContentLoaded', () => {
    app = new FitTrackPro();
});

// Close modals when clicking outside
window.addEventListener('click', (event) => {
    if (event.target.id === 'userProfileModal') {
        hideUserProfile();
    }
    if (event.target.id === 'registrationModal') {
        // Don't close registration modal by clicking outside
    }
});
