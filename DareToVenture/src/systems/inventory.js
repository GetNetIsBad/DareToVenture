/* Inventory */
 
setup.items = {

};
 
function checkItem(id) {
    if (!setup.items[id]) throw new Error('Unknown item "' + id + '"');
}
 
setup.countItem = function (id) {
    checkItem(id);
    return State.variables.inventory[id] || 0;
};
 
setup.hasItem = function (id, qty = 1) {
    return setup.countItem(id) >= qty;
};
 
setup.giveItem = function (id, qty = 1) {
    checkItem(id);
    State.variables.inventory[id] = setup.countItem(id) + qty;
};
 
setup.takeItem = function (id, qty = 1) {
    if (!setup.hasItem(id, qty)) return false;
    var inv = State.variables.inventory;
    inv[id] -= qty;
    if (inv[id] <= 0) delete inv[id];
    return true;
};
 
setup.useItem = function (id) {
    if (!setup.hasItem(id) || !setup.items[id].use) return false;
    if (!setup.items[id].use()) return false;
    return setup.takeItem(id);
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
    action("giveitem", setup.giveItem);
    action("takeitem", setup.takeItem);
}());
 
Macro.add("inventory", {
    handler: function () {
        var $box = $('<div class="inventory"></div>').appendTo(this.output);
 
        function draw() {
            $box.empty();
            $box.append($("<p></p>").text("HP: " + State.variables.hp + "/" +
                State.variables.maxHp + " | Mana: " + State.variables.mana + "/" +
                State.variables.maxMana + " | Gold: " + State.variables.gold));
            var ids = Object.keys(State.variables.inventory);
            if (!ids.length) $box.append("<p>Your bag is empty.</p>");
            ids.forEach(function (id) {
                var item = setup.items[id];
                var $row = $("<p></p>")
                    .text(item.name + " x" + setup.countItem(id) + ": " + item.desc + " ")
                    .appendTo($box);
                if (item.use) {
                    $("<button>Use</button>")
                        .ariaClick(function () { setup.useItem(id); draw(); UIBar.update(); })
                        .appendTo($row);
                }
            });
        }
        draw();
    }
});
 