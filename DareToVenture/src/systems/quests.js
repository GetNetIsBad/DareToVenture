/* Quests */
 
setup.quests = {
    TheGoodLife: {
        name: "The Good Life",
        stages: ["live a good life", "The event", "The aftermath"],
        reward: {xp: 25}
    }
};
 
function getQuestData(id) {
    if (!setup.quests[id]) throw new Error('Unknown quest "' + id + '"');
    return setup.quests[id];
}
 
setup.startQuest = function (id) {
    getQuestData(id);
    var q = State.variables.quests;
    if (!q[id]) q[id] = { stage: 0, done: false };
};
 
setup.questActive = function (id) {
    var q = State.variables.quests[id];
    return !!q && !q.done;
};
 
setup.questDone = function (id) {
    var q = State.variables.quests[id];
    return !!q && q.done;
};
 
/* Returns the stage number, or -1 if not active. */
setup.questStage = function (id) {
    return setup.questActive(id) ? State.variables.quests[id].stage : -1;
};
 
/* Moves to the next stage. Passing the last one completes the quest. */
setup.advanceQuest = function (id) {
    var data = getQuestData(id);
    if (!setup.questActive(id)) return;
    var q = State.variables.quests[id];
    q.stage += 1;
    if (q.stage >= data.stages.length) {
        q.done = true;
        var reward = data.reward || {};
        State.variables.gold += reward.gold || 0;
        setup.gainXp(reward.xp || 0);
        Object.entries(reward.items || {}).forEach(function (entry) {
            setup.giveItem(entry[0], entry[1]);
        });
    }
};
 
/* Macros */
(function () {
    function action(name, fn) {
        Macro.add(name, {
            handler: function () {
                try { fn.apply(null, this.args); }
                catch (e) { return this.error(e.message); }
            }
        });
    }
    action("startquest", setup.startQuest);
    action("advancequest", setup.advanceQuest);
}());
 
Macro.add("questlog", {
    handler: function () {
        var $box = $('<div class="questlog"></div>').appendTo(this.output);
        var ids = Object.keys(State.variables.quests);
        if (!ids.length) $box.append("<p>No quests yet.</p>");
        ids.forEach(function (id) {
            var data = setup.quests[id];
            var q = State.variables.quests[id];
            $("<h3></h3>").text(data.name).appendTo($box);
            $("<p></p>").text(q.done ? "Completed" : data.stages[q.stage]).appendTo($box);
        });
    }
});
 