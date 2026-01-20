/**
 * Spaced Repetition Algorithm (SM-2) Implementation
 */
export interface SM2Result {
    interval: number;
    repetitions: number;
    easeFactor: number;
}

class FlashcardService {
    /**
     * Calculate next review stats using SM-2 Algorithm
     * @param quality user rating 0-5
     * @param repetitions current number of repetitions
     * @param easeFactor current ease factor
     * @param interval current interval in days
     */
    public calculateSM2(
        quality: number,
        repetitions: number,
        easeFactor: number,
        interval: number
    ): SM2Result {
        let nextInterval: number;
        let nextRepetitions: number;
        let nextEaseFactor: number;

        // Quality < 3 means the word was forgotten; reset repetitions and interval
        if (quality < 3) {
            nextRepetitions = 0;
            nextInterval = 1;
            nextEaseFactor = easeFactor;
        } else {
            // Correct response
            if (repetitions === 0) {
                nextInterval = 1;
            } else if (repetitions === 1) {
                nextInterval = 6;
            } else {
                nextInterval = Math.round(interval * easeFactor);
            }

            nextRepetitions = repetitions + 1;

            // Calculate new Ease Factor
            // EF' = f(EF, q) = EF + (0.1 - (5 - q) * (0.08 + (5 - q) * 0.02))
            nextEaseFactor = easeFactor + (0.1 - (5 - quality) * (0.08 + (5 - quality) * 0.02));

            // Minimum Ease Factor should be 1.3
            if (nextEaseFactor < 1.3) {
                nextEaseFactor = 1.3;
            }
        }

        return {
            interval: nextInterval,
            repetitions: nextRepetitions,
            easeFactor: nextEaseFactor,
        };
    }

    /**
     * Get the date for the next review
     * @param intervalInDays 
     */
    public getNextReviewDate(intervalInDays: number): Date {
        const now = new Date();
        now.setDate(now.getDate() + intervalInDays);
        return now;
    }
}

export default new FlashcardService();
