# JC Pure-Tone Demo

This is a standalone, unvalidated interaction prototype at `/tools/pure-tone-demo/`.
It is not linked from the live JC participant workflow and must not be used for clinical decisions.
It does not read or write iDIN storage, call result APIs, or automatically persist participant information.
Completed demo records can be explicitly downloaded as JSON; unfinished runs are discarded.

## Reference and Level Definition

- Reuses the unchanged Cantonese iDIN noise file at `/tools/digit-in-noise-test/audio/cantonese/noise.wav`.
- Matches iDIN's channel-averaged RMS normalization to 0.05, with gain 1 as in JC mode.
- Staff attest that this reference, on the same hardware and system-volume setting, was calibrated to 65 dBA. This is an attestation, not a browser measurement.
- This does NOT inherit a research-mode iDIN gain other than 1. Re-establish the reference if hardware, system volume, audio processing or the original gain differs.
- Pure-tone plateau RMS is `0.05 * 10^(offsetDb/20)`. Default offset: -30 dB for each ear/frequency. This is an arbitrary demonstration starting point, NOT a 65 dBA to 35 dB HL conversion.
- Each of six offsets can be set from -60 to 0 dB. Outputs are always labelled uncalibrated, even after an offset is manually edited. Actual dB HL is exported as null.
- Stereo buffers explicitly silence the opposite channel; no equal-power panner is used. Disable mono-audio accessibility settings and sound enhancement processing, and verify physical left/right routing before measurement.
- Tones: 1 second, sine wave, 20 ms linear onset/offset ramps, generated at the AudioContext sample rate. Plateau RMS excludes the ramps.
- No noise is mixed into the pure-tone test. The noise is only a reference for staff setup and stops automatically within 10 seconds.

## Demo Procedure

One practice at right-ear 1000 Hz, 10 dB above its selected demo offset (capped at 0 dB relative to reference); no automatic escalation after a missed practice.
A detected practice is required before the formal demo. Then right and left ears, at 1000, 2000 and 4000 Hz, with three presentations each.
Three silent checks are interspersed. A 1-2 second randomized wait precedes each presentation; response window is four seconds from scheduled audio onset.
There is no visual onset cue. Duplicate clicks within a response window do not count twice.

Each ear/frequency needs two of three responses. At least two false alarms across silent checks produces an unreliable result rather than pass/recheck.
The silent-check policy and timing are local demo design decisions, not requirements attributed to WHO.
Pausing, backgrounding or audio interruption discards the currently unfinished presentation and repeats it on resume. No timeout on an interrupted presentation is counted as failure.
The response data are descriptive only until the equipment and entire protocol have been calibrated and validated.

## Before Clinical Use

Establish per-ear, per-frequency acoustic calibration using suitable equipment and appropriate transducer reference levels; verify frequency, level, distortion, channel routing and permissible ambient noise.
Version and identify device-specific calibration profiles; establish routine checks and protocols for changed volume, device, sound processing, headphones or output route.
Validate response timing, reliability criteria, retesting and pass/refer outcomes against an appropriate reference assessment in the intended population.
Clinical storage/integration, formal referral policy and device management are deliberately outside this prototype.

## Sources

- [WHO older-person hearing-screening guidance](https://www.who.int/publications/i/item/9789240032767): separate ears, 1/2/4 kHz and a 35 dB HL screening criterion. The criterion is not claimed by this demo.
- [WHOears FAQ](https://cdn.who.int/media/docs/default-source/documents/health-topics/deafness-and-hearing-loss/whoears_faqs.pdf): two responses out of three per frequency, equipment/environment check and retest before referral.
- [ISO reference-zero calibration overview](https://www.iso.org/standard/69855.html).

## Verification

`npm run test:tone-demo` verifies digital signal levels, channel isolation, frequencies, ramps, exact agreement with iDIN noise normalization, scoring and production-data isolation.
Browser QA should include desktop/tablet/mobile layouts, real reference decoding, reference stop, practice, pause/restart, invalid input, local export, and audio/background interruption.
