import Phaser from 'phaser';
import './style.css';
import { BootScene } from './game/scenes/BootScene';
import { LoginScene } from './game/scenes/LoginScene';
import { LobbyScene } from './game/scenes/LobbyScene';
import { HeroScene } from './game/scenes/HeroScene';
import { MapScene } from './game/scenes/MapScene';
import { BattleScene } from './game/scenes/BattleScene';
import { EventScene } from './game/scenes/EventScene';
import { ShopScene } from './game/scenes/ShopScene';
import { CampfireScene } from './game/scenes/CampfireScene';
import { ResultScene } from './game/scenes/ResultScene';

new Phaser.Game({
  type: Phaser.CANVAS,
  parent: 'app',
  width: window.innerWidth,
  height: window.innerHeight,
  backgroundColor: '#17100c',
  scale: {
    mode: Phaser.Scale.RESIZE,
    parent: 'app',
    width: '100%',
    height: '100%'
  },
  scene: [BootScene, LoginScene, LobbyScene, HeroScene, MapScene, BattleScene, EventScene, ShopScene, CampfireScene, ResultScene]
});
