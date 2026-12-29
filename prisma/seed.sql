INSERT INTO "Island" ("id","name","posX","posZ","scale","modelUrl","updatedAt") VALUES
('island-showcase','Showcase Isle',0,-120,1.3,'/models/island.glb',now()),
('island-discovery','Discovery Cove',200,-200,0.95,'/models/island.glb',now()),
('island-horizon','Horizon Reach',-180,-220,1.0,'/models/island.glb',now());
INSERT INTO "Ship" ("id","name","type","modelUrl","updatedAt") VALUES
('ship-player','The Black Barnacle','player','/models/pirate-ship.glb',now());
INSERT INTO "Enemy" ("id","name","type","modelUrl","modelScale","modelYOffset","hitPoints","cannonAccuracy","difficulty","behavior","attackMode","fleeThreshold","lootValue","lootDifficulty","zoneX","zoneZ","zoneRadius","speed","updatedAt") VALUES
('enemy-sloop','Corsair Sloop','ship','/models/small-ship.glb',1,0,3,0.45,'easy','fight','cannon',0.1,75,'easy',150,-100,180,0.9,now()),
('enemy-galleon','Dread Galleon','ship','/models/historical-ship.glb',1.3,0,6,0.65,'hard','fight','cannon',0.15,300,'hard',-200,-180,220,0.7,now()),
('enemy-frigate','Rogue Frigate','ship','/models/cargo-ship.glb',1.1,0,4,0.55,'normal','fleeBeforeSink','cannon',0.25,150,'normal',0,-320,200,0.8,now()),
('enemy-kraken','Kraken','monster','/models/kraken.glb',1,-4,10,0.8,'legendary','fight','tentacle',0.05,1000,'legendary',200,-400,300,0.5,now()),
('enemy-serpent','Sea Serpent','monster','/models/kraken.glb',0.7,-3,7,0.6,'hard','fleeBeforeSink','bite',0.3,500,'hard',-350,-250,250,1.2,now());
