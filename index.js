var c = document.getElementById("mainCanvas");
var ctx = c.getContext("2d");

function roundTo(x, decimals) {
    var expand = Math.pow(10, decimals);
    return (Math.round(x * expand) / expand);
}

var mouseX = 5000;
var mouseY = 5000;
c.addEventListener("mousemove", function(ev) {
    mouseX = ev.clientX - c.getBoundingClientRect().left;
    mouseY = ev.clientY - c.getBoundingClientRect().top;
});

var mouseDown = false;
c.addEventListener("mousedown", function(ev) {
    mouseDown = true;
});
c.addEventListener("mouseup", function(ev) {
    mouseDown = false;
});

var movingPoint = false;

const plusAngle = -(Math.PI) * (1/6);
const minusAngle = -Math.PI * (5/6);
const pleccAngle = -Math.PI * (3/2);

var tickDistance = 20;
var tickDistanceSlider = document.getElementById("tickDistanceSlider");
var tickDistanceLabel = document.getElementById("tickDistanceLabel");

tickDistanceSlider.addEventListener("input", function() {
    tickDistance = tickDistanceSlider.value * 4;
    tickDistanceLabel.innerText = tickDistance / 4;
});

var pointX = 0;
var pointY = 0;

var func = ["x", "2", "pow"];

const operators = ["comb", "lmin", "rmin", "mul", "div", "pow"];

var functionDisplaySpan = document.getElementById("functionDisplaySpan");

function updateFunctionDisplay() {
    functionDisplaySpan.innerText = func.join(", ");
}

var numInputButton = document.getElementById("numInputButton");
var varInputButton = document.getElementById("varInputButton");
var combInputButton = document.getElementById("combInputButton");
var lminInputButton = document.getElementById("lminInputButton");
var rminInputButton = document.getElementById("rminInputButton");
var mulInputButton = document.getElementById("mulInputButton");
var divInputButton = document.getElementById("divInputButton");
var powInputButton = document.getElementById("powInputButton");
var delInputButton = document.getElementById("delInputButton");

function isPER(x) {
    if (typeof x !== "string") {
        return false;
    }
    if (x.length == 1 && x[0] === "0") {
        return true;
    }
    if (x.length > 1 && (x[0] === "+" || x[0] === "-" || x[0] === "|") && Number.isFinite(Number(x.substring(1))) && Number(x.substring(1)) > 0 && x[1] !== "+") {
        return true;
    }
    return false;
}

numInputButton.addEventListener("click", function() {
    var num = prompt("Please type the number in sign-magnitude format (e.g., +2, -3, or |4), or 0 if it is simply zero.");
    if (isPER(num)) {
        func.push(num);
    }
    updateFunctionDisplay();
});
varInputButton.addEventListener("click", function() {
    func.push("x");
    updateFunctionDisplay();
});
combInputButton.addEventListener("click", function() {
    func.push("comb");
    updateFunctionDisplay();
});
lminInputButton.addEventListener("click", function() {
    func.push("lmin");
    updateFunctionDisplay();
});
rminInputButton.addEventListener("click", function() {
    func.push("rmin");
    updateFunctionDisplay();
});
mulInputButton.addEventListener("click", function() {
    func.push("mul");
    updateFunctionDisplay();
});
divInputButton.addEventListener("click", function() {
    func.push("div");
    updateFunctionDisplay();
});
powInputButton.addEventListener("click", function() {
    var num = prompt("Please type the power as a strictly positive integer.");
    if (num.length > 0) {
        if (Number.isInteger(Number(num)) && Number(num) > 0) {
            func.push(num);
            func.push("pow");
        }
    }
    updateFunctionDisplay();
});
delInputButton.addEventListener("click", function() {
    var deleted = func.pop();
    if (deleted === "pow") {
        func.pop(); // remove exponent too
    }
    updateFunctionDisplay();
});

var showDerivatives = false;
var showDerivativesCheckbox = document.getElementById("showDerivativesCheckbox");
showDerivativesCheckbox.addEventListener("change", function(ev) {
    showDerivatives = ev.target.checked;
});

function drawBackground() {
    ctx.beginPath();
    ctx.fillStyle = "#000000ff";
    ctx.fillRect(0, 0, 512, 512);
}

function drawAxes() {
    // +
    ctx.beginPath();
    ctx.lineWidth = 3;
    ctx.strokeStyle = "#ff0000ff";
    ctx.moveTo(200, 200);
    ctx.lineTo(200 + 300*Math.cos(plusAngle), 200 + 300*Math.sin(plusAngle));
    ctx.stroke();
    // -
    ctx.beginPath();
    ctx.strokeStyle = "#0000ffff";
    ctx.moveTo(200, 200);
    ctx.lineTo(200 + 300*Math.cos(minusAngle), 200 + 300*Math.sin(minusAngle));
    ctx.stroke();
    // |
    ctx.beginPath();
    ctx.strokeStyle = "#00ff00ff";
    ctx.moveTo(200, 200);
    ctx.lineTo(200 + 300*Math.cos(pleccAngle), 200 + 300*Math.sin(pleccAngle));
    ctx.stroke();
    // 0
    ctx.beginPath();
    ctx.fillStyle = "#ffffffff";
    ctx.arc(200, 200, 3, 0, 2*Math.PI, true);
    ctx.fill();
}

function drawTicks() {
    var numTicks = 300 / tickDistance;
    for (var i = 1; i <= numTicks; i++) {
        var dist = tickDistance * i;
        // +
        ctx.beginPath();
        ctx.fillStyle = "#ff0000ff";
        ctx.arc(200 + dist*Math.cos(plusAngle), 200 + dist*Math.sin(plusAngle), 3, 0, 2*Math.PI, true);
        ctx.fill();
        // -
        ctx.beginPath();
        ctx.fillStyle = "#0000ffff";
        ctx.arc(200 + dist*Math.cos(minusAngle), 200 + dist*Math.sin(minusAngle), 3, 0, 2*Math.PI, true);
        ctx.fill();
        // |
        ctx.beginPath();
        ctx.fillStyle = "#00ff00ff";
        ctx.arc(200 + dist*Math.cos(pleccAngle), 200 + dist*Math.sin(pleccAngle), 3, 0, 2*Math.PI, true);
        ctx.fill();
    }
}

function dist(x1, y1, x2, y2) {
    return Math.sqrt(Math.pow((x1-x2), 2) + Math.pow((y1-y2), 2));
}

function PERdist(p, q) {
    if (isPER(p) && isPER(q)) {
        if (p === q) {
            return 0;
        } else {
            if (p === "0") {
                return Number(q.substring(1));
            } else if (q === "0") {
                return Number(p.substring(1));
            } else {
                var sp = p[0];
                var sq = q[0];
                var mp = Number(p.substring(1));
                var mq = Number(q.substring(1));
                if (sp === sq) {
                    return Math.abs(mp-mq);
                } else {
                    return mp+mq;
                }
            }
        }
    } else {
        return -1;
    }
}

function roundPER(p) {
    if (isPER(p)) {
        if (p === "0") {
            return "0";
        }
        var s = p[0];
        var m = Number(p.substring(1));
        if (roundTo(m, 2) == 0) {
            return "0";
        }
        return s + String(roundTo(m, 2));
    }
    return "ERROR";
}

function drawPoint() {
    ctx.beginPath();
    ctx.arc(200 + pointX, 200 + pointY, 5, 0, 2*Math.PI, true);
    if (dist(mouseX, mouseY, 200 + pointX, 200 + pointY) < 50 || movingPoint) {
        ctx.strokeStyle = "#ff00ffff";
        if (mouseDown) {
            movingPoint = true;

            var theta = Math.atan2(mouseY - 200, mouseX - 200);
            if (theta >= Math.atan2(-1,0) && theta < Math.atan2(Math.sin(Math.PI/6), Math.cos(Math.PI/6))) {
                // +
                var dot = ((mouseX - 200) * Math.cos(plusAngle)) + ((mouseY - 200) * Math.sin(plusAngle));
                pointX = dot * Math.cos(plusAngle);
                pointY = dot * Math.sin(plusAngle);
            } else if (theta >= Math.atan2(Math.sin(Math.PI/6), Math.cos(Math.PI/6)) && theta < Math.atan2(Math.sin(5*Math.PI/6), Math.cos(5*Math.PI/6))) {
                // |
                var dot = ((mouseX - 200) * Math.cos(pleccAngle)) + ((mouseY - 200) * Math.sin(pleccAngle));
                pointX = dot * Math.cos(pleccAngle);
                pointY = dot * Math.sin(pleccAngle);
            } else {
                // -
                var dot = ((mouseX - 200) * Math.cos(minusAngle)) + ((mouseY - 200) * Math.sin(minusAngle));
                pointX = dot * Math.cos(minusAngle);
                pointY = dot * Math.sin(minusAngle);
            }
        } else {
            movingPoint = false;
        }
    } else {
        ctx.strokeStyle = "#ffffffff";
    }
    ctx.stroke();
}

function getPointValue() {
    var value = dist(0, 0, pointX, pointY) / tickDistance;
    var str = "";
    if (value == 0) {
        str = "0";
    } else {
        if (pointX > -1 && pointX < 1) {
            // |
            str = "|" + value;
        } else if (pointX > 0) {
            // +
            str = "+" + value;
        } else {
            // -
            str = "-" + value;
        }
    }
    return str;
}

function writePointValue() {
    ctx.beginPath();
    ctx.fillStyle = "#ffffffff";
    ctx.font = "12px Comic Sans MS";
    ctx.fillText("x: " + roundPER(getPointValue()), 10, 20);
}

var signValues = ["+", "-", "|"];

var stack = [];

function performOperator(op) {
    switch (op) {
        case "comb": {
            var p = stack.pop();
            var q = stack.pop();
            if (isPER(p) && isPER(q)) {
                if (p === "0") {
                    stack.push(q);
                } else if (q === "0") {
                    stack.push(p);
                } else {
                    var sp = p[0];
                    var sq = q[0];
                    var mp = Number(p.substring(1));
                    var mq = Number(q.substring(1));
                    if (sp === sq) {
                        stack.push(sp + String(mp+mq));
                    } else if (mp > mq) {
                        stack.push(sp + String(mp-mq));
                    } else if (mq > mp) {
                        stack.push(sq + String(mq-mp));
                    } else {
                        stack.push("0");
                    }
                }
            } else {
                stack.push("ERROR");
            }
            break;
        }
        case "mul": {
            var p = stack.pop();
            var q = stack.pop();
            if (isPER(p) && isPER(q)) {
                if (p === "0" || q === "0") {
                    stack.push("0");
                } else {
                    var sp = signValues.indexOf(p[0]);
                    var sq = signValues.indexOf(q[0]);
                    var s = signValues[(sp + sq) % 3];
                    var mp = Number(p.substring(1));
                    var mq = Number(q.substring(1));
                    stack.push(s + String(mp*mq));
                }
            } else {
                stack.push("ERROR");
            }
            break;
        }
        case "div": {
            // q / p
            var p = stack.pop();
            var q = stack.pop();
            if (isPER(p) && isPER(q)) {
                if (p === "0") {
                    stack.push("ERROR");
                } else if (q === "0") {
                    stack.push("0");
                } else {
                    var sp = signValues.indexOf(p[0]);
                    var sq = signValues.indexOf(q[0]);
                    var s = signValues[(3 + (sq - sp)) % 3]; // js why is ur modulo bs
                    var mp = Number(p.substring(1));
                    var mq = Number(q.substring(1));
                    stack.push(s + String(mq/mp));
                }
            } else {
                stack.push("ERROR");
            }
            break;
        }
        case "pow": {
            // q ^ p
            var p = stack.pop();
            var q = stack.pop();
            if (Number.isInteger(Number(p)) && Number(p) > 0 && isPER(q)) {
                if (q === "0") {
                    stack.push("0");
                } else {
                    var sq = signValues.indexOf(q[0]);
                    var mq = Number(q.substring(1));
                    var s = signValues[(p * sq) % 3];
                    stack.push(s + String(Math.pow(mq, p)));
                }
            } else {
                stack.push("ERROR");
            }
            break;
        }
        case "lmin": {
            stack.push("-1");
            performOperator("mul");
            performOperator("comb");
            break;
        }
        case "rmin": {
            stack.push("|1");
            performOperator("mul");
            performOperator("comb");
        }
        default: {
            break;
        }
    }
}

function calculateValue(xstr) {
    stack = [];
    for (var i = 0; i < func.length; i++) {
        if (operators.includes(func[i])) {
            performOperator(func[i]);
        } else {
            if (func[i] === "x") {
                stack.push(xstr);
            } else {
                // num
                stack.push(func[i]);
            }
        }
    }
    if (stack.length != 1) {
        return "ERROR";
    }
    return stack[0];
}

function drawOutput() {
    var y = calculateValue(getPointValue());
    if (y !== "ERROR") {
        var outputX = 0;
        var outputY = 0;
        if (y === "0") {
            outputX = 0;
            outputY = 0;
        } else {
            var sign = y[0];
            var magnitude = Number(y.substring(1));
            if (sign === "+") {
                outputX = magnitude * Math.cos(plusAngle);
                outputY = magnitude * Math.sin(plusAngle);
            } else if (sign === "-") {
                outputX = magnitude * Math.cos(minusAngle);
                outputY = magnitude * Math.sin(minusAngle);
            } else {
                outputX = magnitude * Math.cos(pleccAngle);
                outputY = magnitude * Math.sin(pleccAngle);
            }
        }
        outputX *= tickDistance;
        outputY *= tickDistance;
        ctx.beginPath();
        ctx.arc(200 + outputX, 200 + outputY, 5, 0, 2*Math.PI, true);
        ctx.strokeStyle = "#00ffffff";
        ctx.stroke();
    }
}

function writeOutputValue() {
    var y = roundPER(calculateValue(getPointValue()));
    if (y === "ERROR") {
        ctx.beginPath();
        ctx.fillStyle = "#ffffffff";
        ctx.font = "12px Comic Sans MS";
        ctx.fillText("f(x): undefined", 10, 40);
    } else  {
        ctx.beginPath();
        ctx.fillStyle = "#ffffffff";
        ctx.font = "12px Comic Sans MS";
        ctx.fillText("f(x): " + y, 10, 40);
    }
}

// direction = "lmin" or "rmin"
function findDerivative(direction) {
    var xstr = getPointValue();
    var h = 0.0000001 * tickDistance;
    var ystr = calculateValue(xstr);

    // plus-side limit
    stack = [xstr, "+" + String(h)];
    performOperator("comb");
    var xplus = stack[0];
    var yplus = calculateValue(xplus);
    stack = [yplus, ystr];
    performOperator(direction);
    var dy = stack[0];
    stack = [xplus, xstr];
    performOperator(direction);
    var dx = stack[0];
    stack = [dy, dx];
    performOperator("div");
    var dplus = stack[0];

    // minus-side limit
    stack = [xstr, "-" + String(h)];
    performOperator("comb");
    var xminus = stack[0];
    var yminus = calculateValue(xminus);
    stack = [yminus, ystr];
    performOperator(direction);
    dy = stack[0];
    stack = [xminus, xstr];
    performOperator(direction);
    dx = stack[0];
    stack = [dy, dx];
    performOperator("div");
    var dminus = stack[0];

    // plecc-side limit
    stack = [xstr, "|" + String(h)];
    performOperator("comb");
    var xplecc = stack[0];
    var yplecc = calculateValue(xplecc);
    stack = [yplecc, ystr];
    performOperator(direction);
    dy = stack[0];
    stack = [xplecc, xstr];
    performOperator(direction);
    dx = stack[0];
    stack = [dy, dx];
    performOperator("div");
    var dplecc = stack[0];

    console.log(h);
    console.log("d+: " + dplus + ", d-: " + dminus + ", d|: " + dplecc);

    var err = 1000 * h;
    if (PERdist(dplus, dminus) < err && PERdist(dminus, dplecc) < err && PERdist(dplecc, dplus) < err) {
        return dplus;
    }
    return "ERROR";
}

function writeDerivative() {
    var dl = findDerivative("lmin");
    var dr = findDerivative("rmin");
    if (dl === "ERROR" || dr === "ERROR") {
        ctx.beginPath();
        ctx.fillStyle = "#ffffffff";
        ctx.font = "12px Comic Sans MS";
        ctx.fillText("∂f(x): undefined", 110, 20);
    } else {
        ctx.beginPath();
        ctx.fillStyle = "#ffffffff";
        ctx.font = "12px Comic Sans MS";
        ctx.fillText("∂f(x): " + roundPER(dl), 110, 20);
    }
}

function drawDerivative() {
    var dl = findDerivative("lmin");
    var dr = findDerivative("rmin");
    if (dl !== "ERROR" && dr !== "ERROR") {
        if (dl !== "0") {
            var sd = dl[0];
            var md = Number(dl.substring(1));
            var y = calculateValue(getPointValue());
            var sy = y[0];
            var my = Number(y.substring(1));
            var outputX;
            var outputY;
            if (sy === "+") {
                outputX = my * Math.cos(plusAngle);
                outputY = my * Math.sin(plusAngle);
            } else if (sy === "-") {
                outputX = my * Math.cos(minusAngle);
                outputY = my * Math.sin(minusAngle);
            } else {
                outputX = my * Math.cos(pleccAngle);
                outputY = my * Math.sin(pleccAngle);
            }
            outputX *= tickDistance;
            outputY *= tickDistance;
            var dx;
            var dy;
            if (sd === "+") {
                dx = md * Math.cos(plusAngle);
                dy = md * Math.sin(plusAngle);
            } else if (sd === "-") {
                dx = md * Math.cos(minusAngle);
                dy = md * Math.sin(minusAngle);
            } else {
                dx = md * Math.cos(pleccAngle);
                dy = md * Math.sin(pleccAngle);
            }
            dx *= tickDistance;
            dy *= tickDistance;
            ctx.beginPath();
            ctx.moveTo(200 + outputX, 200 + outputY);
            ctx.lineTo(200 + outputX + dx, 200 + outputY + dy);
            ctx.strokeStyle = "#ff8800ff";
            ctx.lineWidth = 3;
            ctx.stroke();

            // arrowhead
            ctx.beginPath();
            ctx.arc(200 + outputX + dx, 200 + outputY + dy, 3, 0, 2*Math.PI);
            ctx.fillStyle = "#ff8800ff";
            ctx.fill();
        }
    }
}

function main() {
    drawBackground();
    drawTicks();
    drawAxes();

    drawOutput();
    writeOutputValue();

    drawPoint();
    writePointValue();

    if (showDerivatives) {
        writeDerivative();
        drawDerivative();
    }
}

function loop() {
    main();
    window.requestAnimationFrame(loop);
}
window.requestAnimationFrame(loop);