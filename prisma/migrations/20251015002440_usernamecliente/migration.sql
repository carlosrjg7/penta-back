/*
  Warnings:

  - You are about to drop the column `userName` on the `Cliente` table. All the data in the column will be lost.
  - A unique constraint covering the columns `[username]` on the table `Cliente` will be added. If there are existing duplicate values, this will fail.

*/
-- DropIndex
DROP INDEX "public"."Cliente_userName_key";

-- AlterTable
ALTER TABLE "Cliente" DROP COLUMN "userName",
ADD COLUMN     "username" TEXT;

-- CreateIndex
CREATE UNIQUE INDEX "Cliente_username_key" ON "Cliente"("username");
