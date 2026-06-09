// Target the screen display input element
const screen = document.getElementById('calcScreen');
const keysContainer = document.querySelector('.calculator-keys');

// Local tracking string to evaluate expression safely
let currentInput = "";

// Function to safely update what displays on screen
function updateDisplay(value) {
    screen.value = value || "0";
}

// core operational function handling inputs
function handleInput(input) {
    if (input === "AC") {
        currentInput = "";
        updateDisplay("0");
    } 
    else if (input === "DEL") {
        currentInput = currentInput.slice(0, -1);
        updateDisplay(currentInput);
    } 
    else if (input === "=") {
        try {
            // Edge-case safety check for zero division rules
            if (currentInput.includes('/0')) {
                updateDisplay("Error: Div by 0");
                currentInput = "";
                return;
            }
            
            // Execute the string mathematically using basic parsing logic
            // Using Function constructor as a safer sandboxed alternative to raw eval
            let result = new Function(`return ${currentInput}`)();
            
            if (result === undefined || isNaN(result)) {
                updateDisplay("Error");
                currentInput = "";
            } else {
                // Round numbers smoothly if they have a giant trail of decimals
                if (result.toString().includes('.') && result.toString().split('.')[1].length > 5) {
                    result = parseFloat(result.toFixed(5));
                }
                updateDisplay(result);
                currentInput = result.toString();
            }
        } catch (error) {
            updateDisplay("Error");
            currentInput = "";
        }
    } 
    else {
        // Prevent double decimals or consecutive repetitive operators easily
        const lastChar = currentInput.slice(-1);
        const operators = ["+", "-", "*", "/", "%", "."];
        
        if (operators.includes(input) && operators.includes(lastChar)) {
            // Swap out the old operator for the new operator pressed instead of breaking
            currentInput = currentInput.slice(0, -1) + input;
        } else {
            currentInput += input;
        }
        updateDisplay(currentInput);
    }
}

// 1. EVENT HANDLER: Handle screen/mouse button clicks 
keysContainer.addEventListener('click', (event) => {
    const target = event.target;
    
    // Safety exit if user clicks the gap grid container rather than a button
    if (!target.matches('button')) return;
    
    // Identify special keys by their explicit structural IDs
    if (target.id === 'clearBtn') {
        handleInput("AC");
    } else if (target.id === 'deleteBtn') {
        handleInput("DEL");
    } else if (target.id === 'equalBtn') {
        handleInput("=");
    } else {
        // Normal character appending targets
        handleInput(target.value);
    }
});

// 2. EVENT HANDLER: Physical keyboard input capture functionality
document.addEventListener('keydown', (event) => {
    const key = event.key;
    
    // Map standard numpad and typing keys cleanly to calculation engine inputs
    if ((key >= '0' && key <= '9') || key === '.' || key === '+' || key === '-' || key === '*' || key === '/' || key === '%') {
        handleInput(key);
    } else if (key === 'Enter' || key === '=') {
        event.preventDefault(); // Stop standard browser defaults
        handleInput('=');
    } else if (key === 'Backspace') {
        handleInput('DEL');
    } else if (key === 'Escape') {
        handleInput('AC');
    }
});