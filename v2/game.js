const config = {
  type: Phaser.AUTO,
  width: 720,
  height: 1280,
  physics: { default: "arcade" },
  scene: [PreloadScene, MainScene, CTAScene]
};

new Phaser.Game(config);

function PreloadScene() {
  Phaser.Scene.call(this, { key: "PreloadScene" });
}
PreloadScene.prototype = Object.create(Phaser.Scene.prototype);
PreloadScene.prototype.constructor = PreloadScene;

PreloadScene.prototype.preload = function () {
  this.load.image("train", "assets/T_Train_Main_02.png");
  this.load.image("log", "assets/icon_tree_512.png");
  this.load.image("hero", "assets/Texture-DefaultMan.png");
  this.load.image("crystal", "assets/Gatherable-Crystal001.png");
  this.load.image("uiBase", "assets/Atlas-UIBase.png");
  this.load.image("ground", "assets/T_Ground_01.png");
};

PreloadScene.prototype.create = function () {
  this.scene.start("MainScene");
};

function MainScene() {
  Phaser.Scene.call(this, { key: "MainScene" });
}
MainScene.prototype = Object.create(Phaser.Scene.prototype);
MainScene.prototype.constructor = MainScene;

MainScene.prototype.create = function () {
  const { width, height } = this.scale;

  // Train enters
  this.train = this.add.sprite(-200, height / 2, "train").setScale(0.5);
  this.tweens.add({
    targets: this.train,
    x: width / 2,
    duration: 2000,
    onComplete: () => this.stopTrain()
  });

  // Log obstacle
  this.log = this.add.sprite(width / 2 + 200, height / 2, "log").setScale(0.3);
};
MainScene.prototype.stopTrain = function () {
  const { width, height } = this.scale;

  // Add hero
  this.hero = this.add.sprite(this.train.x - 100, height / 2 + 100, "hero").setScale(0.4);

  // Resource counters
  this.crystals = 0;
  this.wood = 0;

  this.resourceText = this.add.text(20, 20, "Crystals: 0 | Wood: 0", {
    fontSize: "32px",
    fill: "#fff"
  });

  // Add crystal (collectible)
  this.crystal = this.add.sprite(width / 2 - 150, height / 2 + 250, "crystal").setInteractive().setScale(0.5);
  this.crystal.on("pointerdown", () => this.collectResource("crystal"));

  // Add tree (collectible for wood)
  this.tree = this.add.sprite(width / 2 + 150, height / 2 + 250, "log").setInteractive().setScale(0.4);
  this.tree.on("pointerdown", () => this.collectResource("wood"));
};

MainScene.prototype.collectResource = function (type) {
  const { width, height } = this.scale;

  if (type === "crystal" && this.crystal) {
    this.crystal.destroy();
    this.crystals += 1;

    // Floating text
    const popup = this.add.text(width / 2 - 150, height / 2 + 250, "+1 Crystal", {
      fontSize: "40px",
      fill: "#00ffcc",
      fontStyle: "bold"
    }).setOrigin(0.5);
    this.tweens.add({ targets: popup, y: popup.y - 100, alpha: 0, duration: 1000, onComplete: () => popup.destroy() });
  }

  if (type === "wood" && this.tree) {
    this.tree.destroy();
    this.wood += 1;

    // Floating text
    const popup = this.add.text(width / 2 + 150, height / 2 + 250, "+1 Wood", {
      fontSize: "40px",
      fill: "#ffaa00",
      fontStyle: "bold"
    }).setOrigin(0.5);
    this.tweens.add({ targets: popup, y: popup.y - 100, alpha: 0, duration: 1000, onComplete: () => popup.destroy() });
  }

  // Update resource HUD
  this.resourceText.setText(`Crystals: ${this.crystals} | Wood: ${this.wood}`);

  // If both resources are collected → show blocked tile
  if (this.crystals > 0 && this.wood > 0 && !this.blockedTile) {
    this.blockedTile = this.add.sprite(width / 2, height / 2 + 350, "ground").setInteractive().setScale(0.5);

    this.blockedTile.on("pointerdown", () => {
      if (this.crystals > 0 && this.wood > 0) {
        this.crystals -= 1;
        this.wood -= 1;
        this.resourceText.setText(`Crystals: ${this.crystals} | Wood: ${this.wood}`);

        // Make hero walk to tile
        this.tweens.add({
          targets: this.hero,
          x: this.blockedTile.x - 50,
          y: this.blockedTile.y,
          duration: 1500,
          onComplete: () => this.clearBlockedTile()
        });
      }
    });
  }
};


MainScene.prototype.clearBlockedTile = function () {
  // Hero does a quick scale animation (like chopping)
  this.tweens.add({
    targets: this.hero,
    scaleX: 0.45,
    scaleY: 0.45,
    yoyo: true,
    repeat: 2,
    duration: 200,
    onComplete: () => {
      // Animate tile removal
      this.tweens.add({
        targets: this.blockedTile,
        alpha: 0,
        duration: 1000,
        onComplete: () => {
          this.blockedTile.destroy();

          // Now clear the final log
          this.tweens.add({
            targets: this.log,
            alpha: 0,
            duration: 1000,
            onComplete: () => {
              this.scene.start("CTAScene");
            }
          });
        }
      });
    }
  });
};

function CTAScene() {
  Phaser.Scene.call(this, { key: "CTAScene" });
}
CTAScene.prototype = Object.create(Phaser.Scene.prototype);
CTAScene.prototype.constructor = CTAScene;

CTAScene.prototype.create = function () {
  const { width, height } = this.scale;

  this.add.text(width / 2, height / 2 - 100, "Clear the Path!", {
    fontSize: "48px",
    fill: "#fff"
  }).setOrigin(0.5);

  const playNowBtn = this.add.sprite(width / 2, height / 2 + 100, "uiBase").setInteractive().setScale(0.5);

  this.add.text(width / 2, height / 2 + 100, "PLAY NOW", {
    fontSize: "32px",
    fill: "#000"
  }).setOrigin(0.5);

  playNowBtn.on("pointerdown", () => {
    window.open("https://your-game-store-link.com", "_blank");
  });
};
