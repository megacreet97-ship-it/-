const L = require("./logic.js");

function sum(option) {
  return L.SKILLS.reduce(function (total, skill) {
    return total + (option.scores[skill.id] || 0);
  }, 0);
}

function bestAnswers() {
  const answers = {};
  L.QUESTIONS.forEach(function (question) {
    const best = question.options.reduce(function (lead, option) {
      return sum(option) > sum(lead) ? option : lead;
    });
    answers[question.id] = best.id;
  });
  return answers;
}

function assert(condition, message) {
  if (!condition) throw new Error(message);
}

const strong = L.buildProfile({
  name: "Тест Сильный",
  grade: "10",
  city: "Москва",
  answers: bestAnswers(),
});
assert(strong.level.id === "strong", "best path should be strong, got " + strong.level.id + " " + JSON.stringify(strong.scores));
assert(strong.blurb.indexOf("уровень один") >= 0, "even profile should not invent a weak skill: " + strong.blurb);
assert(strong.plan[1].title === "Один кейс глубже", "even plan week 2 drifted");
assert(strong.scores.fin === 10 && strong.scores.cyber === 10, "best skills should normalize to 10");
assert(strong.review.every(function (item) { return item.ok; }), "best review should be all ok");

const weak = L.buildProfile({
  name: "Тест",
  grade: "9",
  city: "Омск",
  answers: { q1: "a", q2: "a", q3: "a", q4: "a", q5: "a" },
});
assert(weak.level.id === "start", "worst path should be start");
assert(weak.avg === 0, "worst average should be 0");

const maria = L.buildProfile(L.SAMPLES[0]);
const artem = L.buildProfile(L.SAMPLES[1]);
assert(maria.verified && maria.code === "PS-10428", "maria sample drifted");
assert(maria.level.id === "strong", "maria should be strong");
assert(artem.level.id === "steady", "artem should sit in the middle, got " + artem.level.id + " " + JSON.stringify(artem.scores));
assert(artem.scores.cyber < artem.scores.fin, "artem should be weaker on scams than on money");
assert(artem.blurb.indexOf("защита от мошенников") >= 0, "artem blurb should name the weak skill: " + artem.blurb);
assert(artem.plan[1].title === "Слабое место", "uneven plan should focus the weak skill");

const again = L.buildProfile({ name: "Тест Сильный", grade: "10", city: "Москва", answers: bestAnswers() });
assert(again.code === strong.code, "code should be stable");
assert(L.makeCode("а") !== L.makeCode("б"), "different names should differ");

assert(strong.plan.length === 6, "plan is six weeks");
assert(strong.courses[0].id === strong.top, "first course follows the strong skill");

console.log("logic ok", strong.level.title, artem.scores);
