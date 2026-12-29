-- CreateSchema
CREATE SCHEMA IF NOT EXISTS "public";

-- CreateTable
CREATE TABLE "Project" (
    "id" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "url" TEXT NOT NULL,
    "imageUrl" TEXT,
    "iconUrl" TEXT,
    "tags" TEXT NOT NULL DEFAULT '[]',
    "order" INTEGER NOT NULL DEFAULT 0,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "islandId" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Project_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Island" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "posX" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "posZ" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "scale" DOUBLE PRECISION NOT NULL DEFAULT 1,
    "modelUrl" TEXT,
    "modelRotationY" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "modelYOffset" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "isDiscovered" BOOLEAN NOT NULL DEFAULT false,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Island_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Enemy" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "type" TEXT NOT NULL DEFAULT 'ship',
    "modelUrl" TEXT,
    "modelScale" DOUBLE PRECISION NOT NULL DEFAULT 1,
    "modelRotationY" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "modelYOffset" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "lootImageUrl" TEXT,
    "hitPoints" INTEGER NOT NULL DEFAULT 3,
    "cannonAccuracy" DOUBLE PRECISION NOT NULL DEFAULT 0.5,
    "difficulty" TEXT NOT NULL DEFAULT 'normal',
    "behavior" TEXT NOT NULL DEFAULT 'fight',
    "attackMode" TEXT NOT NULL DEFAULT 'cannon',
    "fleeThreshold" DOUBLE PRECISION NOT NULL DEFAULT 0.25,
    "lootValue" INTEGER NOT NULL DEFAULT 100,
    "lootDifficulty" TEXT NOT NULL DEFAULT 'normal',
    "zoneX" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "zoneZ" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "zoneRadius" DOUBLE PRECISION NOT NULL DEFAULT 200,
    "speed" DOUBLE PRECISION NOT NULL DEFAULT 1,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "spawnCount" INTEGER NOT NULL DEFAULT 1,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Enemy_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Ship" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "type" TEXT NOT NULL DEFAULT 'player',
    "modelUrl" TEXT,
    "modelScale" DOUBLE PRECISION NOT NULL DEFAULT 1,
    "modelRotationY" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "modelYOffset" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Ship_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "AdminUser" (
    "id" TEXT NOT NULL,
    "username" TEXT NOT NULL,
    "passwordHash" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "AdminUser_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "GameConfig" (
    "id" TEXT NOT NULL,
    "key" TEXT NOT NULL,
    "value" TEXT NOT NULL,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "GameConfig_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "AdminUser_username_key" ON "AdminUser"("username");

-- CreateIndex
CREATE UNIQUE INDEX "GameConfig_key_key" ON "GameConfig"("key");

-- AddForeignKey
ALTER TABLE "Project" ADD CONSTRAINT "Project_islandId_fkey" FOREIGN KEY ("islandId") REFERENCES "Island"("id") ON DELETE SET NULL ON UPDATE CASCADE;

