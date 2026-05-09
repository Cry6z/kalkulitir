class Calculator {
    constructor(previousOperandTextElement, currentOperandTextElement) {
        this.previousOperandTextElement = previousOperandTextElement;
        this.currentOperandTextElement = currentOperandTextElement;
        this.clear();
    }

    clear() {
        this.currentOperand = '0';
        this.previousOperand = '';
        this.operation = undefined;
        this.shouldResetScreen = false;
    }

    delete() {
        if (this.currentOperand === '0') return;
        if (this.currentOperand.length === 1) {
            this.currentOperand = '0';
            return;
        }
        this.currentOperand = this.currentOperand.toString().slice(0, -1);
    }

    appendNumber(number) {
        if (this.shouldResetScreen) {
            this.currentOperand = '';
            this.shouldResetScreen = false;
        }
        if (number === '.' && this.currentOperand.includes('.')) return;
        if (this.currentOperand === '0' && number !== '.') {
            this.currentOperand = number.toString();
        } else {
            this.currentOperand = this.currentOperand.toString() + number.toString();
        }
    }

    chooseOperation(operation) {
        if (this.currentOperand === '') return;
        if (this.previousOperand !== '') {
            this.compute(false);
        }
        this.operation = operation;
        this.previousOperand = this.currentOperand;
        this.currentOperand = '';
    }

    compute(showTroll = true) {
        let computation;
        const prev = parseFloat(this.previousOperand);
        const current = parseFloat(this.currentOperand);
        if (isNaN(prev) || isNaN(current)) return;

        // Troll intercept logic
        if (showTroll) {
            // Check if we already computed to avoid showing modal multiple times for the same equals press
            // We just trigger the modal and return early, letting the modal's close button trigger the real compute.
            showTrollModal();
            return;
        }

        switch (this.operation) {
            case '+':
                computation = prev + current;
                break;
            case '-':
                computation = prev - current;
                break;
            case '*':
                computation = prev * current;
                break;
            case '/':
                computation = prev / current;
                break;
            default:
                return;
        }

        this.currentOperand = this.roundResult(computation);
        this.operation = undefined;
        this.previousOperand = '';
        this.shouldResetScreen = true;
    }

    roundResult(number) {
        return Math.round(number * 100000000) / 100000000;
    }

    calculatePercentage() {
        if (this.currentOperand === '') return;
        this.currentOperand = (parseFloat(this.currentOperand) / 100).toString();
    }

    getDisplayNumber(number) {
        if (number === '') return '';
        const stringNumber = number.toString();
        const integerDigits = parseFloat(stringNumber.split('.')[0]);
        const decimalDigits = stringNumber.split('.')[1];
        let integerDisplay;
        if (isNaN(integerDigits)) {
            integerDisplay = '';
        } else {
            integerDisplay = integerDigits.toLocaleString('id-ID', { maximumFractionDigits: 0 });
        }
        if (decimalDigits != null) {
            return `${integerDisplay},${decimalDigits}`;
        } else {
            return integerDisplay;
        }
    }

    updateDisplay() {
        // Convert to ID locale format (comma for decimals) for display, but keep logic in JS (dots)
        let displayStr = this.currentOperand.toString().replace('.', ',');
        // Basic formatting for thousands
        let parts = displayStr.split(',');
        parts[0] = parts[0].replace(/\B(?=(\d{3})+(?!\d))/g, ".");
        
        this.currentOperandTextElement.innerText = parts.join(',');

        if (this.operation != null) {
            let opSymbol = this.operation;
            if (this.operation === '*') opSymbol = '×';
            if (this.operation === '/') opSymbol = '÷';
            if (this.operation === '-') opSymbol = '−';

            let prevParts = this.previousOperand.toString().replace('.', ',').split(',');
            prevParts[0] = prevParts[0].replace(/\B(?=(\d{3})+(?!\d))/g, ".");
            
            this.previousOperandTextElement.innerText = `${prevParts.join(',')} ${opSymbol}`;
        } else {
            this.previousOperandTextElement.innerText = '';
        }
    }
}

const previousOperandTextElement = document.getElementById('previous-operand');
const currentOperandTextElement = document.getElementById('current-operand');
const calculator = new Calculator(previousOperandTextElement, currentOperandTextElement);

// === UNEXPECTED TROLLS ===
function shuffleButtons() {
    const numberButtons = Array.from(document.querySelectorAll('.btn-number')).filter(b => b.dataset.value !== '.' && b.dataset.value >= '0' && b.dataset.value <= '9');
    let values = numberButtons.map(btn => btn.dataset.value);
    
    // Shuffle array
    for (let i = values.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [values[i], values[j]] = [values[j], values[i]];
    }
    
    // Apply shuffled values back
    numberButtons.forEach((btn, index) => {
        btn.dataset.value = values[index];
        btn.innerText = values[index];
    });
}

function triggerCalculateTroll() {
    const calcWrapper = document.querySelector('.calculator-wrapper');
    calcWrapper.classList.add('spin-troll-active');
    
    setTimeout(() => {
        calcWrapper.classList.remove('spin-troll-active');
        calculator.compute(true);
    }, 600);
}

// Event Listeners for Buttons
document.querySelectorAll('.btn-number').forEach(button => {
    button.addEventListener('click', () => {
        calculator.appendNumber(button.dataset.value);
        calculator.updateDisplay();
    });
});

document.querySelectorAll('.btn-operator').forEach(button => {
    button.addEventListener('click', () => {
        calculator.chooseOperation(button.dataset.value);
        calculator.updateDisplay();
        shuffleButtons(); // Acak tombol angka!
    });
});

document.querySelector('[data-action="calculate"]').addEventListener('click', () => {
    // Only compute and show troll if we have both operands
    if(calculator.previousOperand !== '' && calculator.currentOperand !== '') {
        triggerCalculateTroll(); // Barrel roll!
    }
});

document.querySelector('[data-action="clear"]').addEventListener('click', () => {
    calculator.clear();
    calculator.updateDisplay();
});

document.querySelector('[data-action="delete"]').addEventListener('click', () => {
    calculator.delete();
    calculator.updateDisplay();
});

document.querySelector('[data-action="percent"]').addEventListener('click', () => {
    calculator.calculatePercentage();
    calculator.updateDisplay();
});

// Troll Modal Logic
const modalOverlay = document.getElementById('troll-modal');
const btnGimikClose = document.getElementById('btn-gimik-close');
const plans = document.querySelectorAll('.plan');
const btnSubscribe = document.querySelector('.btn-subscribe');

let dodgeCount = 0;
const MAX_DODGE = 10;

function showTrollModal() {
    modalOverlay.classList.add('active');
    dodgeCount = 0; // Reset dodge counter
    btnGimikClose.style.position = ''; // Reset position type
    btnGimikClose.style.left = '';
    btnGimikClose.style.top = '';
    btnGimikClose.style.transform = `translate(0px, 0px)`; // Reset transform
    btnGimikClose.innerText = "dawggg jas kiding laa"; // Reset text
}

function hideTrollModal() {
    modalOverlay.classList.remove('active');
}

// Plan Selection
plans.forEach(plan => {
    plan.addEventListener('click', () => {
        plans.forEach(p => p.classList.remove('active'));
        plan.classList.add('active');
    });
});

// Subscribe button (just another troll)
const rickrollVideo = document.getElementById('rickroll-video');
btnSubscribe.addEventListener('click', () => {
    alert("Mengalihkan ke halaman pembayaran aman (BCA/Mandiri/OVO/GoPay)...");
    hideTrollModal();
    rickrollVideo.classList.add('active');
    rickrollVideo.play();
});

// Hide video when it ends
rickrollVideo.addEventListener('ended', () => {
    rickrollVideo.classList.remove('active');
});

// Taunt text array
const taunts = [
    "Meleset! 😝", 
    "Kurang cepet dawg🤣", 
    "Yee ga kena! 😜", 
    "Sini dong! 🙈", 
    "Ayo tangkap! 🏃💨",
    "Masa gitu aja nyerah? 😂",
    "Lambat banget dah! 🐢",
    "Kanan kiri depan belakang! 🔄",
    "Ampunnnnn 🐒",
    "Oke oke, beneran ini terakhir 🙄"
    
    
];

// Function to make button dodge
function dodgeButton(e) {
    if (dodgeCount < MAX_DODGE) {
        // Prevent click if dodging on mobile
        if(e.type === 'touchstart') e.preventDefault();
        
        // Use fixed positioning to guarantee it stays inside the viewport
        btnGimikClose.style.position = 'fixed';
        btnGimikClose.style.transform = 'none'; // Remove translation
        
        const btnWidth = btnGimikClose.offsetWidth || 150;
        const btnHeight = btnGimikClose.offsetHeight || 40;
        
        // Random coordinates strictly within the window bounds (with 20px padding)
        const maxX = Math.max(0, window.innerWidth - btnWidth - 40);
        const maxY = Math.max(0, window.innerHeight - btnHeight - 40);
        
        const newX = Math.random() * maxX + 20;
        const newY = Math.random() * maxY + 20;
        
        btnGimikClose.style.left = `${newX}px`;
        btnGimikClose.style.top = `${newY}px`;
        
        // Use modulo to prevent index out of bounds just in case
        const tauntIndex = Math.min(dodgeCount, taunts.length - 1);
        btnGimikClose.innerText = taunts[tauntIndex];
        
        dodgeCount++;
    }
}

// Hover/Touch to dodge
btnGimikClose.addEventListener('mouseenter', dodgeButton);
btnGimikClose.addEventListener('touchstart', dodgeButton, {passive: false});

// Close button (Gimik)
btnGimikClose.addEventListener('click', () => {
    hideTrollModal();
    
    // Fake loading troll sequence
    currentOperandTextElement.style.fontSize = '1.2rem';
    currentOperandTextElement.innerText = 'Mencari jawaban di Google...';
    
    setTimeout(() => {
        currentOperandTextElement.innerText = 'ChatGPT berpikir....';
        
        setTimeout(() => {
            currentOperandTextElement.style.fontSize = ''; // Reset font size
            // Proceed with the actual calculation
            calculator.compute(false);
            calculator.updateDisplay();
            
            // Add success pulse
            currentOperandTextElement.classList.add('pulse-animation');
            setTimeout(() => {
                currentOperandTextElement.classList.remove('pulse-animation');
            }, 500);
        }, 1500);
    }, 1500);
});

// Helper for visual feedback
function animateButton(selector) {
    const btn = document.querySelector(selector);
    if (btn) {
        btn.classList.add('btn-active-state');
        setTimeout(() => btn.classList.remove('btn-active-state'), 150);
    }
}

// Keyboard Support
document.addEventListener('keydown', e => {
    if (modalOverlay.classList.contains('active')) return;

    if (e.key >= 0 && e.key <= 9) {
        animateButton(`[data-value="${e.key}"]`);
        calculator.appendNumber(e.key);
        calculator.updateDisplay();
    }
    if (e.key === '.' || e.key === ',') {
        animateButton(`[data-value="."]`);
        calculator.appendNumber('.');
        calculator.updateDisplay();
    }
    if (e.key === '=' || e.key === 'Enter') {
        e.preventDefault();
        animateButton(`[data-action="calculate"]`);
        if(calculator.previousOperand !== '' && calculator.currentOperand !== '') {
            triggerCalculateTroll();
        }
    }
    if (e.key === 'Backspace') {
        animateButton(`[data-action="delete"]`);
        calculator.delete();
        calculator.updateDisplay();
    }
    if (e.key === 'Escape') {
        animateButton(`[data-action="clear"]`);
        calculator.clear();
        calculator.updateDisplay();
    }
    if (e.key === '+' || e.key === '-' || e.key === '*' || e.key === '/') {
        animateButton(`[data-value="${e.key}"]`);
        calculator.chooseOperation(e.key);
        calculator.updateDisplay();
        shuffleButtons();
    }
    if (e.key === '%') {
        animateButton(`[data-action="percent"]`);
        calculator.calculatePercentage();
        calculator.updateDisplay();
    }
});
