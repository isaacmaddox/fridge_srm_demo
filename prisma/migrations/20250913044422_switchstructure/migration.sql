/*
  Warnings:

  - You are about to drop the column `sectionId` on the `Team` table. All the data in the column will be lost.
  - Added the required column `courseId` to the `Team` table without a default value. This is not possible if the table is not empty.

*/
-- DropForeignKey
ALTER TABLE "public"."Team" DROP CONSTRAINT "Team_sectionId_fkey";

-- AlterTable
ALTER TABLE "public"."Team" DROP COLUMN "sectionId",
ADD COLUMN     "courseId" TEXT NOT NULL;

-- AddForeignKey
ALTER TABLE "public"."Team" ADD CONSTRAINT "Team_courseId_fkey" FOREIGN KEY ("courseId") REFERENCES "public"."Course"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
