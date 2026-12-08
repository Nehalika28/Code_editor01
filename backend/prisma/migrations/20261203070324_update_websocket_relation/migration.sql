-- CreateTable
CREATE TABLE "Websocket" (
    "id" SERIAL NOT NULL,
    "userId" INTEGER NOT NULL,
    "username" VARCHAR(255) NOT NULL,
    "roomid" VARCHAR(255) NOT NULL,

    CONSTRAINT "Websocket_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "Websocket_roomid_idx" ON "Websocket"("roomid");

-- CreateIndex
CREATE UNIQUE INDEX "Websocket_userId_roomid_key" ON "Websocket"("userId", "roomid");

-- AddForeignKey
ALTER TABLE "Websocket" ADD CONSTRAINT "Websocket_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
