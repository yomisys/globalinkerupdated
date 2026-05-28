-- CreateEnum
CREATE TYPE "SubmissionStatus" AS ENUM ('PENDING', 'APPROVED', 'REJECTED', 'CHANGES_REQUESTED');

-- AlterTable
ALTER TABLE "JobListing" ADD COLUMN     "adminNotes" TEXT,
ADD COLUMN     "submissionStatus" "SubmissionStatus",
ADD COLUMN     "submittedByEmail" TEXT,
ADD COLUMN     "submittedByName" TEXT,
ADD COLUMN     "submittedByPhone" TEXT;
