package com.anandkumar.agridost;

import android.speech.tts.TextToSpeech;
import android.speech.tts.Voice;
import java.text.BreakIterator;
import java.util.ArrayList;
import java.util.Collections;
import java.util.List;
import java.util.Locale;
import java.util.Set;

/** Select only available, language-compatible voices and keep speech in natural phrases. */
final class SpeechVoices {
    private SpeechVoices() {}

    static boolean usable(Voice voice, Locale language, boolean allowNetwork) {
        return voice != null && voice.getLocale() != null
                && voice.getLocale().getLanguage().equals(language.getLanguage())
                && (allowNetwork || !voice.isNetworkConnectionRequired())
                && (voice.getFeatures() == null ||
                !voice.getFeatures().contains(TextToSpeech.Engine.KEY_FEATURE_NOT_INSTALLED));
    }

    static List<Voice> ranked(Set<Voice> voices, Locale language, boolean allowNetwork) {
        List<Voice> result = new ArrayList<>();
        if (voices == null) return result;
        for (Voice voice : voices) if (usable(voice, language, allowNetwork)) result.add(voice);
        // In the same language prefer the requested country/accent, then voice quality.
        // In enhanced mode prefer a network voice only when quality is otherwise equal.
        Collections.sort(result, (a, b) -> {
            int comparison = Boolean.compare(b.getLocale().getCountry().equals(language.getCountry()),
                    a.getLocale().getCountry().equals(language.getCountry()));
            if (comparison == 0) comparison = Integer.compare(b.getQuality(), a.getQuality());
            if (comparison == 0 && allowNetwork) comparison = Boolean.compare(
                    b.isNetworkConnectionRequired(), a.isNetworkConnectionRequired());
            if (comparison == 0) comparison = Integer.compare(a.getLatency(), b.getLatency());
            return comparison == 0 ? a.getName().compareTo(b.getName()) : comparison;
        });
        return result;
    }

    static List<String> phrases(String text, Locale locale, int limit) {
        if (limit < 2) throw new IllegalArgumentException("Speech limit too small");
        List<String> phrases = new ArrayList<>();
        BreakIterator sentences = BreakIterator.getSentenceInstance(locale);
        sentences.setText(text);
        int start = sentences.first();
        for (int end = sentences.next(); end != BreakIterator.DONE; start = end, end = sentences.next()) {
            String sentence = text.substring(start, end).trim();
            while (!sentence.isEmpty()) {
                if (sentence.length() <= limit) {
                    phrases.add(sentence);
                    break;
                }
                int split = limit;
                // Prefer a word boundary and never cut a UTF-16 surrogate pair.
                while (split > 0 && !Character.isWhitespace(sentence.charAt(split))) split--;
                if (split == 0) split = limit;
                if (Character.isHighSurrogate(sentence.charAt(split - 1))) split--;
                String phrase = sentence.substring(0, split).trim();
                if (!phrase.isEmpty()) phrases.add(phrase);
                sentence = sentence.substring(split).trim();
            }
        }
        return phrases;
    }
}
