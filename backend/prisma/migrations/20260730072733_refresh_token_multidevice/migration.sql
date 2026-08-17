/*
  Warnings:

  - You are about to drop the column `token` on the `refreshtoken` table. All the data in the column will be lost.
  - A unique constraint covering the columns `[tokenHash]` on the table `RefreshToken` will be added. If there are existing duplicate values, this will fail.
  - Added the required column `tokenHash` to the `RefreshToken` table without a default value. This is not possible if the table is not empty.

*/
-- DropForeignKey
ALTER TABLE `refreshtoken` DROP FOREIGN KEY `RefreshToken_userId_fkey`;

-- DropIndex
DROP INDEX `RefreshToken_token_key` ON `refreshtoken`;

-- DropIndex
DROP INDEX `RefreshToken_userId_key` ON `refreshtoken`;

-- AlterTable
ALTER TABLE `refreshtoken` DROP COLUMN `token`,
    ADD COLUMN `ip` VARCHAR(191) NULL,
    ADD COLUMN `tokenHash` VARCHAR(191) NOT NULL,
    ADD COLUMN `userAgent` TEXT NULL;

-- CreateIndex
CREATE UNIQUE INDEX `RefreshToken_tokenHash_key` ON `RefreshToken`(`tokenHash`);

-- CreateIndex
CREATE INDEX `RefreshToken_userId_idx` ON `RefreshToken`(`userId`);

-- AddForeignKey
ALTER TABLE `RefreshToken` ADD CONSTRAINT `RefreshToken_userId_fkey` FOREIGN KEY (`userId`) REFERENCES `User`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;
