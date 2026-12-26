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
