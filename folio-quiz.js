(function () {
  "use strict";

  var root = document.getElementById("folio-try-one-question");
  if (!root) return;

  var dataNode = root.querySelector("#folio-quiz-data");
  var questionNode = root.querySelector("#folio-quiz-question");
  var optionsNode = root.querySelector("#folio-quiz-options");
  var toggle = root.querySelector("#folio-quiz-answer-toggle");
  var answerNode = root.querySelector("#folio-quiz-answer");
  var feedbackNode = root.querySelector("#folio-quiz-feedback");

  if (!dataNode || !questionNode || !optionsNode || !toggle || !answerNode) return;

  var quiz;
  try {
    quiz = JSON.parse(dataNode.textContent);
  } catch (error) {
    questionNode.textContent = "This practice question is temporarily unavailable.";
    return;
  }

  questionNode.textContent = quiz.question;
  quiz.options.forEach(function (option) {
    var button = document.createElement("button");
    button.type = "button";
    button.className = "folio-quiz-option";
    button.setAttribute("aria-pressed", "false");
    button.dataset.option = option.id;

    var letter = document.createElement("span");
    letter.className = "folio-quiz-option-letter";
    letter.textContent = option.id;

    var label = document.createElement("span");
    label.textContent = option.text;

    button.appendChild(letter);
    button.appendChild(label);
    button.addEventListener("click", function () {
      optionsNode.querySelectorAll(".folio-quiz-option").forEach(function (choice) {
        choice.setAttribute("aria-pressed", String(choice === button));
      });
      feedbackNode.textContent = "Selected: " + option.id + ". Reveal the answer when you are ready.";
    });
    optionsNode.appendChild(button);
  });

  var correct = quiz.options.find(function (option) {
    return option.id === quiz.answer;
  });
  answerNode.textContent = "";
  var answerLabel = document.createElement("strong");
  answerLabel.textContent = "Answer: " + quiz.answer + " — " + (correct ? correct.text : "");
  var explanation = document.createElement("p");
  explanation.textContent = quiz.explanation;
  explanation.style.margin = "6px 0 0";
  answerNode.appendChild(answerLabel);
  answerNode.appendChild(explanation);

  toggle.addEventListener("click", function () {
    var willShow = answerNode.hidden;
    answerNode.hidden = !willShow;
    toggle.setAttribute("aria-expanded", String(willShow));
    toggle.textContent = willShow ? "Hide the answer" : "Show the answer";
  });
}());
