/* Levelling: each level costs 50% more XP than the one before. */
setup.pointsPerLevel = 3;
setup.xpToNext = function (level) {
    return Math.round(100 * Math.pow(1.5, level - 1));
};

/* Only plain data goes in State.variables, so saves work. */
setup.initPlayer = function () {
    var v = State.variables;
    v.playerClass = "";
    v.name = "";
    v.stats = { str: 0, dex: 0, sta: 0, int: 0, cha: 0 };
    v.level = 1;
    v.xp = 0;
    v.statPoints = 0;
    v.hp = v.maxHp = 0;
    v.mana = v.maxMana = 0;
    v.gold = 0;
    v.inventory = {};
    v.quests = {};
};

setup.gainXp = function (amount) {
    var v = State.variables;
    v.xp += amount;
    while (v.xp >= setup.xpToNext(v.level)) {
        v.xp -= setup.xpToNext(v.level);
        v.level += 1;
        v.statPoints += setup.pointsPerLevel;
    }
};

setup.spendPoint = function (stat) {
    var v = State.variables;
    if (v.statPoints < 1) return false;
    var oldHp = v.maxHp, oldMana = v.maxMana;
    setup.addStat(stat, 1);
    v.statPoints -= 1;
    v.hp += v.maxHp - oldHp;
    v.mana += v.maxMana - oldMana;
    return true;
};

/* Returns false if there isn't enough mana. */
setup.spendMana = function (cost) {
    var v = State.variables;
    if (v.mana < cost) return false;
    v.mana -= cost;
    return true;
};

setup.recalcStats = function () {
    var v = State.variables;
    v.maxHp = 50 + v.stats.sta * 10;
    v.maxMana = 20 + v.stats.int * 8;
    v.hp = Math.min(v.hp, v.maxHp);
    v.mana = Math.min(v.mana, v.maxMana);
};

setup.addStat = function (stat, amount = 1) {
    var stats = State.variables.stats;
    if (!(stat in stats)) throw new Error('Unknown stat "' + stat + '"');
    stats[stat] += amount;
    setup.recalcStats();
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
    action("addstat", setup.addStat);
    action("gainxp", setup.gainXp);
}());

Macro.add("charsheet", {
    handler: function () {
        var $box = $('<div class="charsheet"></div>').appendTo(this.output);

        function draw() {
            var v = State.variables;
            $box.empty();
            $box.append($("<p></p>").text(v.name + ", level " + v.level + " " +
                setup.classes[v.playerClass].name));
            $box.append($("<p></p>").text("XP: " + v.xp + " / " + setup.xpToNext(v.level) +
                " | Stat points: " + v.statPoints));
            Object.keys(setup.statNames).forEach(function (stat) {
                var $row = $("<p></p>")
                    .text(setup.statNames[stat] + ": " + v.stats[stat] + " ")
                    .appendTo($box);
                if (v.statPoints > 0) {
                    $("<button>+</button>")
                        .ariaClick(function () {
                            setup.spendPoint(stat);
                            draw();
                            UIBar.update();
                        })
                        .appendTo($row);
                }
            });
        }
        draw();
    }
});
