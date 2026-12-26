/* Classes and their starting gear */
 
setup.classes = {
    warrior: { name: "Warrior", stats: { str: 8, dex: 4, sta: 8, int: 2, cha: 3 }, gear: { sword: 1, potion: 2 } },
    mage:    { name: "Mage",    stats: { str: 2, dex: 4, sta: 4, int: 9, cha: 6 }, gear: { staff: 1, manaPotion: 2 } },
    rogue:   { name: "Rogue",   stats: { str: 4, dex: 9, sta: 5, int: 3, cha: 4 }, gear: { dagger: 1, potion: 1 } }
};
 
setup.chooseClass = function (id) {
    var c = setup.classes[id];
    if (!c) throw new Error('Unknown class "' + id + '"');
    var v = State.variables;
    v.playerClass = id;
    v.stats = Object.assign({}, c.stats);   // copy, so the class stays unchanged
    setup.recalcStats();
    Object.entries(c.gear).forEach(function (entry) {
        setup.giveItem(entry[0], entry[1]);
    });
    v.hp = v.maxHp;           // start full
    v.mana = v.maxMana;
};
 
/* <<chooseclass "mage">> */
Macro.add("chooseclass", {
    handler: function () {
        try { setup.chooseClass(this.args[0]); }
        catch (e) { return this.error(e.message); }
    }
});

