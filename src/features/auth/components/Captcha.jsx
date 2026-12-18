import { forwardRef, useCallback, useEffect, useImperativeHandle, useRef } from "react";
import { IconRefresh } from "@tabler/icons-react";

const addNoise = (context, width, height) => {
  for (let index = 0; index < 4; index += 1) {
    context.beginPath();
    context.moveTo(Math.random() * width, Math.random() * height);
    context.lineTo(Math.random() * width, Math.random() * height);
    context.strokeStyle = "rgba(74, 180, 115, 0.4)";
    context.lineWidth = 1.5;
    context.stroke();
  }

  for (let index = 0; index < 40; index += 1) {
    context.beginPath();
    context.arc(Math.random() * width, Math.random() * height, 1, 0, Math.PI * 2);
    context.fillStyle = "rgba(74, 180, 115, 0.5)";
    context.fill();
  }
};

const drawCaptcha = (canvas, answerRef) => {
  if (!canvas) return;
  const context = canvas.getContext("2d");
  if (!context) return;

  const { width, height } = canvas;
  let first = Math.floor(Math.random() * 9) + 1;
  let second = Math.floor(Math.random() * 90) + 10;
  const operation = Math.floor(Math.random() * 3);
  let question;
  let answer;

  if (operation === 0) {
    question = `${first} + ${second} = ?`;
    answer = first + second;
  } else if (operation === 1) {
    if (second > first) [first, second] = [second, first];
    question = `${first} - ${second} = ?`;
    answer = first - second;
  } else {
    question = `${first} × ${second} = ?`;
    answer = first * second;
  }

  answerRef.current = String(answer);
  context.clearRect(0, 0, width, height);
  context.fillStyle = "#f2fbf5";
  context.fillRect(0, 0, width, height);
  context.font = "bold 18px Arial";
  context.textAlign = "center";
  context.textBaseline = "middle";
  context.fillStyle = "#02542d";
  context.fillText(question, width / 2, height / 2);
  addNoise(context, width, height);
};

const Captcha = forwardRef((_, ref) => {
  const canvasRef = useRef(null);
  const answerRef = useRef("");
  const refresh = useCallback(() => drawCaptcha(canvasRef.current, answerRef), []);

  useImperativeHandle(ref, () => ({
    validate(userAnswer) {
      if (!userAnswer?.trim()) {
        return { isValid: false, message: "Please enter the security code." };
      }
      const answer = userAnswer.trim();
      if (!/^\d+$/.test(answer) || Number(answer) !== Number(answerRef.current)) {
        refresh();
        return { isValid: false, message: "That security code wasn't correct. Please try the new code." };
      }
      return { isValid: true };
    },
    refresh,
  }), [refresh]);

  useEffect(() => {
    refresh();
  }, [refresh]);

  return (
    <div className="auth-captcha-card captcha-canvas">
      <canvas ref={canvasRef} width={160} height={38} />
      <button
        type="button"
        className="captcha-refresh-circle"
        onClick={refresh}
        aria-label="Refresh captcha"
      >
        <IconRefresh size={16} />
      </button>
    </div>
  );
});

export default Captcha;
