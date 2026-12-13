const expressionDisplay = document.querySelector("#expression");
const resultDisplay = document.querySelector("#result");
const buttons = document.querySelectorAll(".key");

let expression = "";
let hasError = false;
let justEvaluated = false;

function isOperator(character) {
  return ["+", "-", "*", "/"].includes(character);
}

function formatNumber(number) {
  if (!Number.isFinite(number)) {
    return String(number);
  }

  return String(Number(number.toPrecision(12)));
}

function evaluateExpression(value) {
  const numbers = [];
  const operators = [];
  let index = 0;
  let expectingNumber = true;

  while (index < value.length) {
    if (expectingNumber) {
      const start = index;
      if (value[index] === "+" || value[index] === "-") {
        index += 1;
      }

      let digitCount = 0;
      let decimalCount = 0;
      while (index < value.length && /[\d.]/.test(value[index])) {
        if (value[index] === ".") {
          decimalCount += 1;
        } else {
          digitCount += 1;
        }
        index += 1;
      }

      if (digitCount === 0 || decimalCount > 1) {
        return null;
      }

      const number = parseFloat(value.slice(start, index));
      if (!Number.isFinite(number)) {
        return null;
      }
      numbers.push(number);
      expectingNumber = false;
    } else {
      if (!isOperator(value[index])) {
        return null;
      }
      operators.push(value[index]);
      index += 1;
      expectingNumber = true;
    }
  }

  if (expectingNumber || numbers.length !== operators.length + 1) {
    return null;
  }

  for (let index = 0; index < operators.length;) {
    if (operators[index] === "*" || operators[index] === "/") {
      if (operators[index] === "/" && numbers[index + 1] === 0) {
        return { error: "Cannot divide by zero" };
      }

      const result = operators[index] === "*"
        ? numbers[index] * numbers[index + 1]
        : numbers[index] / numbers[index + 1];
      numbers.splice(index, 2, result);
      operators.splice(index, 1);
    } else {
      index += 1;
    }
  }

  let result = numbers[0];
  for (let index = 0; index < operators.length; index += 1) {
    if (operators[index] === "+") {
      result += numbers[index + 1];
    } else {
      result -= numbers[index + 1];
    }
  }

  return Number.isFinite(result) ? { value: result } : { error: "Result is too large" };
}

function currentOperand() {
  const lastOperator = Math.max(
    expression.lastIndexOf("+"),
    expression.lastIndexOf("-"),
    expression.lastIndexOf("*"),
    expression.lastIndexOf("/")
  );
  return expression.slice(lastOperator + 1);
}

function render() {
  expressionDisplay.textContent = expression || "0";
  if (!expression) {
    resultDisplay.textContent = "0";
    return;
  }

  const evaluation = evaluateExpression(expression);
  if (evaluation && evaluation.error) {
    resultDisplay.textContent = evaluation.error;
  } else if (evaluation) {
    resultDisplay.textContent = formatNumber(evaluation.value);
  } else {
    resultDisplay.textContent = currentOperand() || "0";
  }
}

function clearCalculator() {
  expression = "";
  hasError = false;
  justEvaluated = false;
  render();
}

function enterDigit(digit) {
  if (hasError || justEvaluated) {
    expression = "";
    hasError = false;
    justEvaluated = false;
  }

  if (expression === "0") {
    expression = digit;
  } else {
    expression += digit;
  }
  render();
}

function enterDecimal() {
  if (hasError || justEvaluated) {
    expression = "";
    hasError = false;
    justEvaluated = false;
  }

  const operand = currentOperand();
  if (!operand.includes(".")) {
    expression += operand ? "." : "0.";
  }
  render();
}

function enterOperator(operator) {
  if (hasError) {
    clearCalculator();
  }

  if (!expression) {
    if (operator === "-") {
      expression = "-";
    } else {
      return;
    }
  } else if (isOperator(expression.slice(-1))) {
    expression = expression.slice(0, -1) + operator;
  } else {
    expression += operator;
  }

  justEvaluated = false;
  render();
}

function deleteLastCharacter() {
  if (hasError || justEvaluated) {
    clearCalculator();
    return;
  }

  expression = expression.slice(0, -1);
  render();
}

function calculate() {
  const evaluation = evaluateExpression(expression);
  if (!evaluation) {
    return;
  }

  if (evaluation.error) {
    hasError = true;
    resultDisplay.textContent = evaluation.error;
    return;
  }

  expression = formatNumber(evaluation.value);
  justEvaluated = true;
  render();
}

function handleAction(action) {
  switch (action) {
    case "clear":
      clearCalculator();
      break;
    case "delete":
      deleteLastCharacter();
      break;
    case "decimal":
      enterDecimal();
      break;
    case "equals":
      calculate();
      break;
    default:
      break;
  }
}

buttons.forEach((button) => {
  button.addEventListener("click", () => {
    if (button.dataset.digit !== undefined) {
      enterDigit(button.dataset.digit);
    } else if (button.dataset.operator) {
      enterOperator(button.dataset.operator);
    } else {
      handleAction(button.dataset.action);
    }
  });
});

document.addEventListener("keydown", (event) => {
  if (/^\d$/.test(event.key)) {
    enterDigit(event.key);
  } else if (["+", "-", "*", "/"].includes(event.key)) {
    enterOperator(event.key);
  } else if (event.key === ".") {
    enterDecimal();
  } else if (event.key === "Enter" || event.key === "=") {
    event.preventDefault();
    calculate();
  } else if (event.key === "Backspace") {
    deleteLastCharacter();
  } else if (event.key === "Escape" || event.key.toLowerCase() === "c") {
    clearCalculator();
  }
});

render();