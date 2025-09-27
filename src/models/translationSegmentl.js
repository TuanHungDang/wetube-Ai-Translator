export class TranslationSegment {
    constructor({index, start, end, originalText, translatedText}) {
        this.index = index;
        this.start = start;
        this.end = end;
        this.originalText = originalText;
        this.translatedText = translatedText;
    }
}