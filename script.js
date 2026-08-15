const display = document.getElementById("display");

const numberButtons = document.querySelectorAll(".number");
const operatorButtons = document.querySelectorAll(".operator");
const decimalButton = document.querySelector(".decimal");
const equalButton = document.querySelector(".equal");
const clearButton = document.querySelector(".clear");
const deleteButton = document.querySelector(".delete");

let firstNumber = "";
let secondNumber = "";
let operator = "";
let waitingForSecond = false;

function updateDisplay(value) {
    display.value = value;
}

numberButtons.forEach(button => {
    button.addEventListener("click", () => {

        if (!waitingForSecond) {

            firstNumber += button.textContent;
            updateDisplay(firstNumber);

        } else {

            secondNumber += button.textContent;
            updateDisplay(firstNumber + " " + operator + " " + secondNumber);

        }

    });
});

decimalButton.addEventListener("click", () => {

    if (!waitingForSecond) {

        if (!firstNumber.includes(".")) {

            firstNumber += firstNumber === "" ? "0." : ".";
            updateDisplay(firstNumber);

        }

    } else {

        if (!secondNumber.includes(".")) {

            secondNumber += secondNumber === "" ? "0." : ".";
            updateDisplay(firstNumber + " " + operator + " " + secondNumber);

        }

    }

});
operatorButtons.forEach(button => {

    button.addEventListener("click", () => {

        if (firstNumber === "") return;

        if (operator !== "" && secondNumber !== "") {
            calculate();
        }

        operator = button.textContent;
        waitingForSecond = true;

        updateDisplay(firstNumber + " " + operator);

    });

});

deleteButton.addEventListener("click", () => {

    if (!waitingForSecond) {

        firstNumber = firstNumber.slice(0, -1);
        updateDisplay(firstNumber);

    } else {

        secondNumber = secondNumber.slice(0, -1);

        if (secondNumber === "") {
            updateDisplay(firstNumber + " " + operator);
        } else {
            updateDisplay(firstNumber + " " + operator + " " + secondNumber);
        }

    }

});
deleteButton.addEventListener("click", () => {

    if (!waitingForSecond) {

        firstNumber = firstNumber.slice(0, -1);
        updateDisplay(firstNumber);

    } else {

        secondNumber = secondNumber.slice(0, -1);
        updateDisplay(secondNumber);

    }

});

function calculate() {

    const num1 = parseFloat(firstNumber);
    const num2 = parseFloat(secondNumber);

    let result;

    switch (operator) {

        case "+":
            result = num1 + num2;
            break;

        case "-":
            result = num1 - num2;
            break;

        case "*":
            result = num1 * num2;
            break;

        case "/":

            if (num2 === 0) {

                updateDisplay("Error");

                firstNumber = "";
                secondNumber = "";
                operator = "";
                waitingForSecond = false;

                return;
            }

            result = num1 / num2;
            break;

        default:
            return;
    }

    result = Number(result.toFixed(10));

    updateDisplay(result);

    firstNumber = result.toString();
    secondNumber = "";
    operator = "";
    waitingForSecond = false;

}