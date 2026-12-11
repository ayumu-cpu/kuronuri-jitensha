//=============================================================================
// KuronuriSystem.js
//=============================================================================
/*:
 * @plugindesc 「黒塗りの自転車」用：メニューに探偵手帳を足し、証拠品だけを見せる
 * @author Claude
 *
 * @help
 * ・メインメニューに「探偵手帳」を追加（コモンイベント1を呼ぶ）
 * ・アイテム画面のカテゴリを「証拠品」ひとつにする
 * ・所持金の表示を消す
 */
(function() {
    var _addMain = Window_MenuCommand.prototype.addMainCommands;
    Window_MenuCommand.prototype.addMainCommands = function() {
        _addMain.call(this);
        this.addCommand('探偵手帳', 'techo', true);
    };
    var _createCmd = Scene_Menu.prototype.createCommandWindow;
    Scene_Menu.prototype.createCommandWindow = function() {
        _createCmd.call(this);
        this._commandWindow.setHandler('techo', this.commandTecho.bind(this));
    };
    Scene_Menu.prototype.commandTecho = function() {
        $gameTemp.reserveCommonEvent(1);
        SceneManager.goto(Scene_Map);
    };
    // 所持金ウィンドウを隠す
    var _createGold = Scene_Menu.prototype.createGoldWindow;
    Scene_Menu.prototype.createGoldWindow = function() {
        _createGold.call(this);
        this._goldWindow.hide();
    };
    // 証拠品だけ
    Window_ItemCategory.prototype.maxCols = function() { return 1; };
    Window_ItemCategory.prototype.makeCommandList = function() {
        this.addCommand('証拠品', 'keyItem');
    };
    // 証拠品の説明を3行まで
    Window_Help.prototype.initialize = function(numLines) {
        var width = Graphics.boxWidth;
        var height = this.fittingHeight(numLines || 3);
        Window_Base.prototype.initialize.call(this, 0, 0, width, height);
        this._text = '';
    };
    // スマホ用：画面右上のメニューボタン
    var _smCreate = Scene_Map.prototype.createDisplayObjects;
    Scene_Map.prototype.createDisplayObjects = function() {
        _smCreate.call(this);
        var w = 132, h = 44;
        var bmp = new Bitmap(w, h);
        bmp.fillRect(0, 0, w, h, 'rgba(0,0,0,0.55)');
        bmp.fontSize = 22;
        bmp.drawText('≡ メニュー', 0, 0, w, h, 'center');
        this._menuButton = new Sprite(bmp);
        this._menuButton.x = Graphics.boxWidth - w - 8;
        this._menuButton.y = 8;
        this.addChild(this._menuButton);
    };
    Scene_Map.prototype.isMenuButtonTouched = function() {
        var b = this._menuButton;
        if (!b || !b.visible) return false;
        var x = TouchInput.x, y = TouchInput.y;
        return x >= b.x && x < b.x + b.width && y >= b.y && y < b.y + b.height;
    };
    var _smUpdate = Scene_Map.prototype.update;
    Scene_Map.prototype.update = function() {
        if (this._menuButton) this._menuButton.visible = !$gameMap.isEventRunning() && !$gameMessage.isBusy();
        _smUpdate.call(this);
    };
    var _isMenuCalled = Scene_Map.prototype.isMenuCalled;
    Scene_Map.prototype.isMenuCalled = function() {
        return _isMenuCalled.call(this) || (TouchInput.isTriggered() && this.isMenuButtonTouched());
    };
    var _processMapTouch = Scene_Map.prototype.processMapTouch;
    Scene_Map.prototype.processMapTouch = function() {
        if ((TouchInput.isTriggered() || TouchInput.isPressed()) && this.isMenuButtonTouched()) return;
        _processMapTouch.call(this);
    };
})();
