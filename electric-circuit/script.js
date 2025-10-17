// ============================================
// ФИЗИЧЕСКАЯ МОДЕЛЬ ЭЛЕКТРИЧЕСКОЙ ЦЕПИ
// ============================================
class ElectricCircuit {
    constructor() {
        this.emf = 10.0;
        this.internalResistance = 1.0;
        this.externalResistance = 5.0;
        this.isClosed = false;
        this.current = 0;
        this.voltage = 0;
        this.calculate();
    }

    calculate() {
        if (!this.isClosed) {
            this.current = 0;
            this.voltage = 0;
            return;
        }
        const totalResistance = this.externalResistance + this.internalResistance;
        this.current = this.emf / totalResistance;
        this.voltage = this.current * this.externalResistance;
    }

    toggleSwitch() {
        this.isClosed = !this.isClosed;
        this.calculate();
    }

    setRheostatPosition(percentage) {
        this.externalResistance = 0.1 + (percentage / 100) * 9.9;
        this.calculate();
    }

    setEMF(value) {
        this.emf = value;
        this.calculate();
    }
}

class CircuitRenderer {
    constructor(canvas, circuit) {
        this.canvas = canvas;
        this.ctx = canvas.getContext('2d');
        this.circuit = circuit;
        this.points = {
            batteryTop: {x: 150, y: 100},
            batteryBottom: {x: 150, y: 180},
            switchLeft: {x: 150, y: 100},
            switchRight: {x: 350, y: 100},
            rheostatLeft: {x: 350, y: 100},
            rheostatRight: {x: 550, y: 100},
            ammeterLeft: {x: 550, y: 100},
            ammeterRight: {x: 650, y: 100},
            cornerRight: {x: 650, y: 100},
            voltmeterTop: {x: 650, y: 400},
            bottomRight: {x: 650, y: 500},
            bottomLeft: {x: 150, y: 500}
        };
        this.rheostatSliderPos = 50;
    }

    draw() {
        this.clearCanvas();
        this.drawWires();
        this.drawBattery();
        this.drawSwitch();
        this.drawRheostat();
        this.drawAmmeter();
        this.drawVoltmeter();
        if (this.circuit.isClosed) {
            this.animateCurrent();
        }
    }

    clearCanvas() {
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
    }

    drawWires() {
        const p = this.points;
        this.ctx.strokeStyle = '#2c3e50';
        this.ctx.lineWidth = 3;
        this.ctx.beginPath();
        this.ctx.moveTo(p.batteryTop.x, p.batteryTop.y);
        this.ctx.lineTo(p.switchLeft.x, p.switchLeft.y);
        this.ctx.moveTo(p.switchRight.x, p.switchRight.y);
        this.ctx.lineTo(p.rheostatLeft.x, p.rheostatLeft.y);
        this.ctx.moveTo(p.rheostatRight.x, p.rheostatRight.y);
        this.ctx.lineTo(p.ammeterLeft.x, p.ammeterLeft.y);
        this.ctx.moveTo(p.ammeterRight.x, p.ammeterRight.y);
        this.ctx.lineTo(p.cornerRight.x, p.cornerRight.y + 100);
        this.ctx.lineTo(p.cornerRight.x, p.voltmeterTop.y);
        this.ctx.moveTo(p.bottomRight.x, p.bottomRight.y);
        this.ctx.lineTo(p.bottomLeft.x, p.bottomLeft.y);
        this.ctx.lineTo(p.batteryBottom.x, p.batteryBottom.y);
        this.ctx.stroke();

        this.ctx.beginPath();
        this.ctx.moveTo(p.rheostatLeft.x, p.rheostatLeft.y);
        this.ctx.lineTo(p.rheostatLeft.x, p.rheostatLeft.y + 300);
        this.ctx.lineTo(p.voltmeterTop.x - 50, p.voltmeterTop.y);
        this.ctx.stroke();

        this.ctx.beginPath();
        this.ctx.moveTo(p.rheostatRight.x, p.rheostatRight.y);
        this.ctx.lineTo(p.rheostatRight.x, p.rheostatRight.y + 300);
        this.ctx.lineTo(p.voltmeterTop.x + 50, p.voltmeterTop.y);
        this.ctx.stroke();
    }

    drawBattery() {
        const x = this.points.batteryTop.x;
        const centerY = (this.points.batteryTop.y + this.points.batteryBottom.y) / 2;
        this.ctx.strokeStyle = '#2c3e50';
        this.ctx.lineWidth = 4;
        this.ctx.beginPath();
        this.ctx.moveTo(x - 20, centerY - 15);
        this.ctx.lineTo(x + 20, centerY - 15);
        this.ctx.stroke();
        this.ctx.beginPath();
        this.ctx.moveTo(x - 10, centerY + 15);
        this.ctx.lineTo(x + 10, centerY + 15);
        this.ctx.stroke();
        this.ctx.fillStyle = '#e74c3c';
        this.ctx.font = 'bold 16px Arial';
        this.ctx.fillText(`E = ${this.circuit.emf.toFixed(1)} В`, x - 40, centerY - 40);
    }

    drawSwitch() {
        const left = this.points.switchLeft;
        const right = this.points.switchRight;
        const centerX = (left.x + right.x) / 2;
        const centerY = left.y;
        this.ctx.fillStyle = '#34495e';
        this.ctx.beginPath();
        this.ctx.arc(left.x, left.y, 5, 0, Math.PI * 2);
        this.ctx.fill();
        this.ctx.beginPath();
        this.ctx.arc(right.x, right.y, 5, 0, Math.PI * 2);
        this.ctx.fill();
        this.ctx.strokeStyle = this.circuit.isClosed ? '#27ae60' : '#e74c3c';
        this.ctx.lineWidth = 4;
        this.ctx.beginPath();
        this.ctx.moveTo(left.x, left.y);
        if (this.circuit.isClosed) {
            this.ctx.lineTo(right.x, right.y);
        } else {
            this.ctx.lineTo(right.x - 20, right.y - 40);
        }
        this.ctx.stroke();
        this.ctx.fillStyle = this.circuit.isClosed ? '#27ae60' : '#e74c3c';
        this.ctx.font = 'bold 14px Arial';
        this.ctx.fillText(this.circuit.isClosed ? 'ЗАМКНУТ' : 'РАЗОМКНУТ', centerX - 35, centerY - 50);
    }

    drawRheostat() {
        const left = this.points.rheostatLeft;
        const right = this.points.rheostatRight;
        const width = right.x - left.x;
        const y = left.y;
        this.ctx.strokeStyle = '#34495e';
        this.ctx.fillStyle = '#ecf0f1';
        this.ctx.lineWidth = 3;
        this.ctx.fillRect(left.x, y - 20, width, 40);
        this.ctx.strokeRect(left.x, y - 20, width, 40);
        this.ctx.strokeStyle = '#e74c3c';
        this.ctx.lineWidth = 2;
        this.ctx.beginPath();
        const zigzagCount = 8;
        const step = width / zigzagCount;
        for (let i = 0; i <= zigzagCount; i++) {
            const x = left.x + i * step;
            const yOffset = (i % 2 === 0) ? -10 : 10;
            this.ctx.lineTo(x, y + yOffset);
        }
        this.ctx.stroke();
        const sliderX = left.x + (this.rheostatSliderPos / 100) * width;
        this.ctx.fillStyle = '#3498db';
        this.ctx.beginPath();
        this.ctx.moveTo(sliderX, y - 25);
        this.ctx.lineTo(sliderX - 8, y - 35);
        this.ctx.lineTo(sliderX + 8, y - 35);
        this.ctx.closePath();
        this.ctx.fill();
        this.ctx.fillStyle = '#2c3e50';
        this.ctx.font = 'bold 14px Arial';
        this.ctx.fillText(`R = ${this.circuit.externalResistance.toFixed(1)} Ом`, left.x + width/2 - 40, y + 45);
    }

    drawAmmeter() {
        const x = (this.points.ammeterLeft.x + this.points.ammeterRight.x) / 2;
        const y = this.points.ammeterLeft.y;
        const radius = 30;
        this.ctx.strokeStyle = '#2c3e50';
        this.ctx.fillStyle = '#fff';
        this.ctx.lineWidth = 3;
        this.ctx.beginPath();
        this.ctx.arc(x, y, radius, 0, Math.PI * 2);
        this.ctx.fill();
        this.ctx.stroke();
        this.ctx.fillStyle = '#2c3e50';
        this.ctx.font = 'bold 24px Arial';
        this.ctx.fillText('A', x - 10, y + 8);
        const reading = this.circuit.current.toFixed(2);
        this.ctx.font = 'bold 14px Arial';
        this.ctx.fillStyle = '#e74c3c';
        this.ctx.fillText(`${reading} А`, x - 20, y + 50);
    }

    drawVoltmeter() {
        const x = this.points.voltmeterTop.x;
        const y = this.points.voltmeterTop.y;
        const radius = 30;
        this.ctx.strokeStyle = '#2c3e50';
        this.ctx.fillStyle = '#fff';
        this.ctx.lineWidth = 3;
        this.ctx.beginPath();
        this.ctx.arc(x, y, radius, 0, Math.PI * 2);
        this.ctx.fill();
        this.ctx.stroke();
        this.ctx.fillStyle = '#2c3e50';
        this.ctx.font = 'bold 24px Arial';
        this.ctx.fillText('V', x - 10, y + 8);
        const reading = this.circuit.voltage.toFixed(2);
        this.ctx.font = 'bold 14px Arial';
        this.ctx.fillStyle = '#27ae60';
        this.ctx.fillText(`${reading} В`, x - 20, y + 50);
    }

    animateCurrent() {
        const time = Date.now() / 100;
        const spacing = 40;
        this.ctx.fillStyle = '#3498db';
        const pathPoints = [
            {x: 150, y: 100}, {x: 250, y: 100}, {x: 450, y: 100},
            {x: 600, y: 100}, {x: 650, y: 200}, {x: 650, y: 350},
            {x: 650, y: 500}, {x: 400, y: 500}, {x: 150, y: 500}, {x: 150, y: 300}
        ];
        for (let i = 0; i < pathPoints.length - 1; i++) {
            const start = pathPoints[i];
            const end = pathPoints[i + 1];
            const dx = end.x - start.x;
            const dy = end.y - start.y;
            const length = Math.sqrt(dx * dx + dy * dy);
            for (let t = ((time + i * 20) % spacing) / spacing; t < 1; t += spacing / length) {
                const x = start.x + dx * t;
                const y = start.y + dy * t;
                this.ctx.beginPath();
                this.ctx.arc(x, y, 4, 0, Math.PI * 2);
                this.ctx.fill();
            }
        }
    }

    setRheostatSlider(percentage) {
        this.rheostatSliderPos = percentage;
    }
}

document.addEventListener('DOMContentLoaded', () => {
    const canvas = document.getElementById('circuitCanvas');
    const circuit = new ElectricCircuit();
    const renderer = new CircuitRenderer(canvas, circuit);
    const switchButton = document.getElementById('switchButton');
    const rheostatSlider = document.getElementById('rheostatSlider');
    const emfSlider = document.getElementById('emfSlider');
    const rheostatValue = document.getElementById('rheostatValue');
    const resistanceValue = document.getElementById('resistanceValue');
    const emfValue = document.getElementById('emfValue');
    const ammeterReading = document.getElementById('ammeterReading');
    const voltmeterReading = document.getElementById('voltmeterReading');

    switchButton.addEventListener('click', () => {
        circuit.toggleSwitch();
        if (circuit.isClosed) {
            switchButton.textContent = '🔌 Разомкнуть цепь';
            switchButton.classList.remove('off');
            switchButton.classList.add('on');
        } else {
            switchButton.textContent = '🔌 Замкнуть цепь';
            switchButton.classList.remove('on');
            switchButton.classList.add('off');
        }
        updateDisplay();
    });

    rheostatSlider.addEventListener('input', (e) => {
        const percentage = parseFloat(e.target.value);
        circuit.setRheostatPosition(percentage);
        renderer.setRheostatSlider(percentage);
        rheostatValue.textContent = percentage;
        resistanceValue.textContent = circuit.externalResistance.toFixed(1);
        updateDisplay();
    });

    emfSlider.addEventListener('input', (e) => {
        const value = parseFloat(e.target.value);
        circuit.setEMF(value);
        emfValue.textContent = value.toFixed(1);
        updateDisplay();
    });

    function updateDisplay() {
        ammeterReading.textContent = `${circuit.current.toFixed(3)} А`;
        voltmeterReading.textContent = `${circuit.voltage.toFixed(3)} В`;
    }

    function animate() {
        renderer.draw();
        requestAnimationFrame(animate);
    }

    animate();
    updateDisplay();
});