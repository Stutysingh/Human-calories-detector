let model;
let dailyTarget = 0;

// Massive Food Database
const foodDB = {
    "pizza": 266, "burger": 295, "hotdog": 290, "sandwich": 250, "fries": 312,
    "apple": 52, "banana": 89, "orange": 47, "broccoli": 34, "chicken": 239,
    "egg": 155, "rice": 130, "steak": 271, "salmon": 208, "pasta": 131, "salad": 15
};

// Suggestions for healthy filling of calorie gaps
const suggestions = [
    { name: "Greek Yogurt", cals: 100 },
    { name: "Almonds (handful)", cals: 160 },
    { name: "Oatmeal", cals: 150 },
    { name: "Boiled Eggs", cals: 155 },
    { name: "Peanut Butter on Toast", cals: 190 }
];

async function loadModel() {
    model = await mobilenet.load();
    console.log("Model Loaded");
}
loadModel();

function calculateDailyNeed() {
    const w = document.getElementById('userWeight').value;
    const h = document.getElementById('userHeight').value;
    const a = document.getElementById('userAge').value;
    const g = document.getElementById('userGender').value;

    if(!w || !h || !a) return alert("Please fill all profile fields");

    // Mifflin-St Jeor Equation
    if (g === 'male') {
        dailyTarget = (10 * w) + (6.25 * h) - (5 * a) + 5;
    } else {
        dailyTarget = (10 * w) + (6.25 * h) - (5 * a) - 161;
    }

    // Multiply by average activity factor (1.5)
    dailyTarget = Math.round(dailyTarget * 1.5);
    document.getElementById('targetDisplay').classList.remove('hidden');
    document.getElementById('targetVal').innerText = dailyTarget;
}

document.getElementById('drop-zone').onclick = () => document.getElementById('imageUpload').click();

document.getElementById('imageUpload').onchange = (e) => {
    const file = e.target.files[0];
    const reader = new FileReader();
    reader.onload = (event) => {
        const img = document.getElementById('imagePreview');
        img.src = event.target.result;
        img.classList.remove('hidden');
        img.onload = () => runAI();
    };
    reader.readAsDataURL(file);
};

async function runAI() {
    const img = document.getElementById('imagePreview');
    document.getElementById('loader').classList.remove('hidden');
    
    const predictions = await model.classify(img);
    const topFood = predictions[0].className.toLowerCase();
    
    let mealCalories = 0;
    for (let key in foodDB) {
        if (topFood.includes(key)) {
            mealCalories = foodDB[key];
            break;
        }
    }
    if(mealCalories === 0) mealCalories = 200; // Default estimate

    const remaining = dailyTarget - mealCalories;

    // Display Results
    document.getElementById('foodName').innerText = topFood.split(',')[0];
    document.getElementById('mealCals').innerText = mealCalories;
    document.getElementById('remainingCals').innerText = remaining > 0 ? remaining : 0;
    
    // Suggestion logic
    let suggestText = "";
    if(remaining > 100) {
        const item = suggestions[Math.floor(Math.random() * suggestions.length)];
        suggestText = `You are under your limit. Try having ${item.name} (${item.cals} kcal) to reach your goal safely.`;
    } else {
        suggestText = "You have reached your daily limit! Stick to water or green tea for the rest of the day.";
    }
    
    document.getElementById('foodSuggestions').innerText = suggestText;
    document.getElementById('loader').classList.add('hidden');
    document.getElementById('results').classList.remove('hidden');
}