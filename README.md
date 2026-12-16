<!--
author:   André Dietrich

email:    LiaScript@web.de

version:  0.1.0

language: en

logo:     logo.png

narrator: US English Female

comment:  LiaScript macros to write music in ABC notation, render it as
          sheet music, inline in the text or as an editable code block, and
          play it with a cursor that follows the notes.

script:   ./dist/index.js

attribute: [abcjs](https://github.com/paulrosen/abcjs) by Paul Rosen and
           Gregory Dyke is licensed under [MIT](https://opensource.org/licenses/MIT)

@ABCJS.render: @ABCJS.renderWith( ,```@0```)

@ABCJS.renderWith
<script run-once modify="false" style="display: block">
"HTML: <lia-abcjs @'0 abc=\"" + "@'1".replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;") + "\"></lia-abcjs>"
</script>
@end

@ABCJS.eval: @ABCJS.evalWith( ,@0)

@ABCJS.evalWith
<script>
console.html("<lia-abcjs @'0 abc=\"" + "@'input".replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;") + "\"></lia-abcjs>")
"LIA: stop"
</script>
@end

@ABCJS.inline: @ABCJS.inlineWith( ,```@0```)

@ABCJS.inlineWith: <script run-once modify="false">"HTML: <lia-abcjs inline @'0 abc=\"" + "@'1".replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;") + "\"></lia-abcjs>"</script>

@ABCJS.play: @ABCJS.inlineWith(notes="false",```@0```)

-->

# ABCjs - Template

          --{{0}}--
This template lets you write music in the
[ABC notation](https://en.wikipedia.org/wiki/ABC_notation) and turns it into
sheet music that can be played aloud, using the JavaScript library
[abcjs](https://www.abcjs.net). Music can be shown as a block, edited
interactively in a code block, or placed inline in a sentence, where a click
plays it. While the music plays, a cursor follows the notes.

__Try it on LiaScript:__

https://liascript.github.io/course/?https://raw.githubusercontent.com/liaTemplates/ABCjs/main/README.md

__See the project on Github:__

https://github.com/liaTemplates/ABCjs

          --{{1}}--
There are three ways to use this template. The easiest way is to use the
`import` statement and the url of the raw text-file of the main branch or any
other branch or version. But you can also copy the required functionality
directly into the header of your Markdown document, see therefore the
[last slide](#implementation). And of course, you could also clone this project
and change it, as you wish.

           {{1}}
1. Load the macros via

   `import: https://raw.githubusercontent.com/liaTemplates/ABCjs/main/README.md`

   or use this specific version and your course will be stable:

   `import: https://raw.githubusercontent.com/LiaTemplates/ABCjs/0.1.0/README.md`

2. Copy the definitions into your Project

3. Clone this repository on GitHub

## `@ABCJS.render`

          --{{0}}--
Display the ABC defined music with default options, which will render them as
musical notes and add a the possibility to play the music aloud.


```` markdown
``` abc  @ABCJS.render
X: 1
T: Shche ne Vmerla Ukrayiny ni Slava, ni volya
T: Ukrainian National Anthem
C: trad.
R: march
S: https://www.8notes.com/scores/34640.asp
Z: 2022 John Chambers <jc:trillian.mit.edu>
M: C
L: 1/8
K: F
[|\
"F"[A3F3][AF] ([AF][GE][AF])[BG] | [c3A3][BG] "A7"[A2F2][G2E2^C2] | "Dm"[F2D2][A2F2] "A"[E2^C2][A2C2] | "Dm"[D3D3][E^C] [F2D2]"C"[G2E2] |
"F"[A3F3][AF] ([AF][GE][AF])[BG] | [c3A3][BG] "A7"[A2F2][G2E2^C2] | "Dm"[F2D2][A2F2] "A"[E2^C2][A2C2] | "Dm"[D4D4] D2z2 |
"A"[E2^C2][E2C2] ([AC][GE][FD])[EC] | ("Dm"[DD3-]EF)[DD] "A"[E2^C2][E2C2] | "Dm"[F2D2][F2D2] "C"[G2E2][G2E2] | "F"[A4F4] [A2F2]z2 |
"A"[E2^C2][E2C2] ([AC][GE][FD])[EC] | ("Dm"[DD3-]EF)[DD] "A"[E2^C2][E2C2] | "Dm"[F2D2][A2F2] "A"[E2^C2][A2C2] | "Dm"[D3D3][E^C] ([FD][GE][AF])[BG] |
|:\
"F"[c3A3][=B^G] [c2A2][A2F2] | "C"[G2E2][G2E2] ([cE][BG]"^A7/C#"[AF])[GE] | "Dm"[F2D2][F2D2] "C"[G2E2][G2C2] | ("F"[A3F3][GE][A2F2])"C7"[B2G2] |
"F"[c3A3][=B^G] [c2A2][A2F2] | "C"[G2E2][G2E2] ([cE][BG]"^A7/C#"[AF])[GE] | "Dm"[F2D2][A2F2] "A"[E2^C2][A2C2] | "Dm"[D4D4] [D2D2]z2 :|
```
````

---

``` abc  @ABCJS.render
X: 1
T: Shche ne Vmerla Ukrayiny ni Slava, ni volya
T: Ukrainian National Anthem
C: trad.
R: march
S: https://www.8notes.com/scores/34640.asp
Z: 2022 John Chambers <jc:trillian.mit.edu>
M: C
L: 1/8
K: F
[|\
"F"[A3F3][AF] ([AF][GE][AF])[BG] | [c3A3][BG] "A7"[A2F2][G2E2^C2] | "Dm"[F2D2][A2F2] "A"[E2^C2][A2C2] | "Dm"[D3D3][E^C] [F2D2]"C"[G2E2] |
"F"[A3F3][AF] ([AF][GE][AF])[BG] | [c3A3][BG] "A7"[A2F2][G2E2^C2] | "Dm"[F2D2][A2F2] "A"[E2^C2][A2C2] | "Dm"[D4D4] D2z2 |
"A"[E2^C2][E2C2] ([AC][GE][FD])[EC] | ("Dm"[DD3-]EF)[DD] "A"[E2^C2][E2C2] | "Dm"[F2D2][F2D2] "C"[G2E2][G2E2] | "F"[A4F4] [A2F2]z2 |
"A"[E2^C2][E2C2] ([AC][GE][FD])[EC] | ("Dm"[DD3-]EF)[DD] "A"[E2^C2][E2C2] | "Dm"[F2D2][A2F2] "A"[E2^C2][A2C2] | "Dm"[D3D3][E^C] ([FD][GE][AF])[BG] |
|:\
"F"[c3A3][=B^G] [c2A2][A2F2] | "C"[G2E2][G2E2] ([cE][BG]"^A7/C#"[AF])[GE] | "Dm"[F2D2][F2D2] "C"[G2E2][G2C2] | ("F"[A3F3][GE][A2F2])"C7"[B2G2] |
"F"[c3A3][=B^G] [c2A2][A2F2] | "C"[G2E2][G2E2] ([cE][BG]"^A7/C#"[AF])[GE] | "Dm"[F2D2][A2F2] "A"[E2^C2][A2C2] | "Dm"[D4D4] [D2D2]z2 :|
```


## `@ABCJS.renderWith`

          --{{0}}--
Use the render with option to change the default settings. A list of all
possible parameters is defined in section [Options](#options). Additionally it
is possible to set these parameters as comments within the ABC-code, as it is
demonstrated [here](#@ABCJS.eval).

```` markdown
``` abc  @ABCJS.renderWith(channel="10" audio="true" notes="false")
X: 1
T: Cooley's
M: 4/4
L: 1/8
K: Emin
|:D2|"Em"EBBA B2 EB|~B2 AB dBAG|"D"FDAD BDAD|FDAD dAFD|
"Em"EBBA B2 EB|B2 AB defg|"D"afe^c dBAF|"Em"DEFD E2:|
|:gf|"Em"eB B2 efge|eB B2 gedB|"D"A2 FA DAFA|A2 FA defg|
"Em"eB B2 eBgB|eB B2 defg|"D"afe^c dBAF|"Em"DEFD E2:|
```
````

---

``` abc  @ABCJS.renderWith(channel="10" audio="true" notes="false")
X: 1
T: Cooley's
M: 4/4
L: 1/8
K: Emin
|:D2|"Em"EBBA B2 EB|~B2 AB dBAG|"D"FDAD BDAD|FDAD dAFD|
"Em"EBBA B2 EB|B2 AB defg|"D"afe^c dBAF|"Em"DEFD E2:|
|:gf|"Em"eB B2 efge|eB B2 gedB|"D"A2 FA DAFA|A2 FA defg|
"Em"eB B2 eBgB|eB B2 defg|"D"afe^c dBAF|"Em"DEFD E2:|
```


## `@ABCJS.eval`

          --{{0}}--
Next to just showing the notes, it is also possible to directly edit music with
the LiaScript editor. All states and versions will be preserved. Simply add the
`@ABCJS.eval` macro to the end of the code-block. This will run `eval` with the
default settings and print out the result within the console. The code-example
contains a list of settings that can be changed by the user, this will
overwrite the default settings and gives you more control over your composition.

``` abc
% audio: true
% autoplay: false
% channel: 0
% debug: false
% notes: true
% program: 60
% responsive: true
% tablature: [{"instrument": "violin","tuning": ["G,", "D", "A", "e"]}]
% voicesOff: false
% chordsOff: false
% stereo: true
% warning: true
X: 1
T: Cooley's
M: 4/4
L: 1/8
K: Emin
|:D2|"Em"EBBA B2 EB|~B2 AB dBAG|"D"FDAD BDAD|FDAD dAFD|
"Em"EBBA B2 EB|B2 AB defg|"D"afe^c dBAF|"Em"DEFD E2:|
|:gf|"Em"eB B2 efge|eB B2 gedB|"D"A2 FA DAFA|A2 FA defg|
"Em"eB B2 eBgB|eB B2 defg|"D"afe^c dBAF|"Em"DEFD E2:|
```
@ABCJS.eval


## `@ABCJS.evalWith`

          --{{0}}--
This is similar to the `@ABCJS.renderWith` version and allows you to configure
the output more precisely. Additionally it is also possible, to overwrite these
settings within the comments, as shown in the previous section.

``` abc
X: 1
T: Cooley's
M: 4/4
L: 1/8
K: Emin
|:D2|"Em"EBBA B2 EB|~B2 AB dBAG|"D"FDAD BDAD|FDAD dAFD|
"Em"EBBA B2 EB|B2 AB defg|"D"afe^c dBAF|"Em"DEFD E2:|
|:gf|"Em"eB B2 efge|eB B2 gedB|"D"A2 FA DAFA|A2 FA defg|
"Em"eB B2 eBgB|eB B2 defg|"D"afe^c dBAF|"Em"DEFD E2:|
```
@ABCJS.evalWith(transpose="2" countIn="1")


## `@ABCJS.inline`

          --{{0}}--
Short pieces of music can be placed directly into a sentence. They are drawn
as a small staff, and a click on them plays the music, a second click stops it.
With the keyboard, move the focus onto them and press Enter or Space. Missing
header fields are added: `X:1`, `L:1/4` (every note is a quarter by default)
and `K:C`. Like music symbols in text fonts, the staff is as high as the text
and its bottom line sits on the baseline of the text.

``` markdown
The C major scale @ABCJS.inline(C D E F G A B c) sounds different
from the A minor scale @ABCJS.inline([K:Am] A B c d e f g a).
A chord is written in brackets @ABCJS.inline([CEG]2 [FAc]2 [GBd]2 [CEGc]2).
```

The C major scale @ABCJS.inline(C D E F G A B c) sounds different
from the A minor scale @ABCJS.inline([K:Am] A B c d e f g a).
A chord is written in brackets @ABCJS.inline([CEG]2 [FAc]2 [GBd]2 [CEGc]2).

__Commas:__ A low octave is written with a comma in ABC (`C,`), and a comma
separates macro parameters. Put such music into backticks:

``` markdown
Low notes @ABCJS.inline(`C, E, G, C`)
```

Low notes @ABCJS.inline(`C, E, G, C`)

__Without clef and lines:__ `clef=none` hides the clef, `stafflines=0` the
staff lines (or `stafflines=1` for one line, as in rhythm notation). Set them
in a `K:` or `V:` field at the start. The notes keep their height, a `G` sits
just above the baseline like a note symbol in a text font.

``` markdown
A quarter @ABCJS.inline([K:clef=none stafflines=0] G),
two eighths @ABCJS.inline([K:clef=none stafflines=0] G/G/)
and a half note @ABCJS.inline([K:clef=none stafflines=0] G2).
A rhythm on one line: @ABCJS.inline([V:1 clef=none stafflines=1 stem=up] B B/B/ B2 z)
```

A quarter @ABCJS.inline([K:clef=none stafflines=0] G),
two eighths @ABCJS.inline([K:clef=none stafflines=0] G/G/)
and a half note @ABCJS.inline([K:clef=none stafflines=0] G2).
A rhythm on one line: @ABCJS.inline([V:1 clef=none stafflines=1 stem=up] B B/B/ B2 z)


### `@ABCJS.inlineWith`

          --{{0}}--
All [options](#options) can also be used inline, they are passed as the first
parameter.

``` markdown
Transposed up a fifth: @ABCJS.inlineWith(transpose="7",C D E F G)
played by a violin: @ABCJS.inlineWith(program="40",C D E F G)
and with German chord names: @ABCJS.inlineWith(germanAlphabet,"Bb"_B2 "B"B2)
```

Transposed up a fifth: @ABCJS.inlineWith(transpose="7",C D E F G)
played by a violin: @ABCJS.inlineWith(program="40",C D E F G)
and with German chord names: @ABCJS.inlineWith(germanAlphabet,"Bb"_B2 "B"B2)


### `@ABCJS.play`

          --{{0}}--
If only the sound matters, `@ABCJS.play` shows a small play button instead of
notes, for example for ear training. Use `label` to add a text to the button.

``` markdown
Which interval do you hear? @ABCJS.play(C2 G2)

A fifth sounds like this: @ABCJS.inlineWith(notes="false" label="fifth",[CG]4)
```

Which interval do you hear? @ABCJS.play(C2 G2)

[( )] third
[(X)] fifth
[( )] octave

A fifth sounds like this: @ABCJS.inlineWith(notes="false" label="fifth",[CG]4)


## Playing

          --{{0}}--
While the music plays, the current notes are highlighted and a line marks the
position, this can be switched off with `cursor="false"`. A click on a note
plays this note, during playback it jumps to this position. Only one piece of
music plays at a time, starting another one stops the first, and leaving the
slide stops the music too.

* `cursor="false"` turns the highlighting off
* `tempo="90"` sets the tempo in beats per minute, if the music has no `Q:`
* `countIn="1"` plays one bar of metronome clicks before the music starts
* `metronome` plays the metronome along with the whole music
* `swing="60"` adds swing to eighth notes (50 is straight, 75 is a lot)

``` abc  @ABCJS.renderWith(countIn="1" tempo="100")
X: 1
T: Frère Jacques
M: 4/4
L: 1/4
K: F
FGAF | FGAF | AB c2 | AB c2 |
w: Frè-re Jac-ques, Frè-re Jac-ques, dor-mez vous? dor-mez vous?
c/d/c/B/ AF | c/d/c/B/ AF | FC F2 | FC F2 |]
w: Son-nez les ma-ti-nes, son-nez les ma-ti-nes, ding dang dong, ding dang dong.
```


## Transpose, chords and tabs

          --{{0}}--
`transpose` moves the notes and the sound by half tones. Chord symbols can be
printed with the German `H` and as a chord grid. Tablature is shown for guitar,
bass, violin and other string instruments.

``` abc  @ABCJS.renderWith(transpose="-2" germanAlphabet)
X: 1
T: From A down to G, with German chord names
M: 4/4
L: 1/4
K: A
"A"A,CEA | "C#m"CEGc | "D"DFAd | "E7"EGBd | "A"c2 A2 |]
```

---

``` abc  @ABCJS.renderWith(chordGrid="withMusic")
X: 1
T: Chord grid
M: 4/4
L: 1/4
K: C
"C"C2 E2 | "Am"A,2 C2 | "F"F2 A2 | "G7"G2 B2 :|
```

---

``` abc  @ABCJS.renderWith(tablature='[{"instrument": "guitar"}]')
X: 1
T: Guitar tablature
M: 3/4
L: 1/8
K: G
G2 B2 d2 | g4 d2 | B2 G2 B2 | A6 |]
```


## Options

          --{{0}}--
All options can be set as attributes of the `...With` macros, for example
`@ABCJS.renderWith(program="40" tempo="90")`, or as a comment line in the ABC
code, like `% program: 40`. A comment overrides the attribute. A boolean option
without a value, like `germanAlphabet`, is switched on. Values with commas, like
most JSON values, are put into backticks, so that they stay one macro parameter:

``` markdown
@ABCJS.renderWith(`tablature='[{"instrument": "violin", "tuning": ["G,", "D", "A", "e"]}]'`)
```

| option           | Description                                                                                                                                                  |
| ---------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `audio`          | Display the audio controls, by default true.                                                                                                                  |
| `autoplay`       | Start playing immediately when the music is shown (browsers allow this only after a first click on the page).                                               |
| `channel`        | The "midi channel" to use. Channel 10 uses the percussion sounds.                                                                                            |
| `chordGrid`      | Show the chord symbols as a chord grid: `"withMusic"` above the music or `"noMusic"` instead of it.                                                          |
| `chordsOff`      | If true, the chord symbols are not played.                                                                                                                   |
| `countIn`        | Number of bars of metronome clicks before the music starts.                                                                                                  |
| `cursor`         | Highlight the playing notes and show a cursor, by default true.                                                                                              |
| `debug`          | Show the visual debug information of abcjs (`grid` and `box`).                                                                                               |
| `download`       | Add a link to download the music as a MIDI file.                                                                                                             |
| `germanAlphabet` | Print chord symbols with the German `H` for B and `B` for Bb.                                                                                                |
| `inline`         | Show the music inline in a sentence, a click plays it (used by `@ABCJS.inline`).                                                                             |
| `jazzchords`     | Print chord symbols in jazz style.                                                                                                                           |
| `label`          | Text of the inline play button.                                                                                                                              |
| `metronome`      | Play metronome clicks along with the music.                                                                                                                  |
| `notes`          | Show the notes, by default true. Set it to false to hide them and to display only the "playback".                                                            |
| `program`        | A number for the midi program (aka "instrument") to use, if not specified in the ABC string, 0 is piano, 40 violin, 73 flute.                              |
| `responsive`     | Scale the music to the width of the slide, by default true. If false, a scrollbar is shown on small screens.                                                |
| `scale`          | Size of the music, 1 is normal, 0.7 is smaller. Inline it is the height of the staff in lines of text, 1 by default.                                         |
| `staffwidth`     | Width of the staff in pixels.                                                                                                                                |
| `stereo`         | Use pan to mimic stereo sound (by default set to false).                                                                                                     |
| `swing`          | Swing for eighth notes, from 50 (straight) to 75.                                                                                                            |
| `tablature`      | Add tablature as defined [here](https://paulrosen.github.io/abcjs/visual/tablature.html#tablature-options), for example `[{"instrument": "guitar"}]`.      |
| `tempo`          | Tempo in beats per minute, if the music does not define one with `Q:`.                                                                                       |
| `transpose`      | Transpose notes and sound by this number of half tones, `-2` is a whole tone down.                                                                           |
| `voicesOff`      | If true, play the metronome and accompaniment, but not the melody lines.                                                                                    |
| `warning`        | Show the warnings of the ABC parser above the music, helpful while writing.                                                                                  |
| `params`         | Any further [abcjs render parameters](https://paulrosen.github.io/abcjs/visual/render-abc-options.html) as JSON, for example `params='{"wrap": {"preferredMeasuresPerLine": 4}}'`. |
| `synth`          | Any further [abcjs audio parameters](https://paulrosen.github.io/abcjs/audio/synthesized-sound.html) as JSON.                                               |


## Small devices and KaiOS

          --{{0}}--
The web component is built for old browsers as well, down to Firefox 48, the
engine of KaiOS 2.5 feature phones. Audio files are only downloaded when the
play button is pressed, and the memory for the sound is freed when the slide is
left, which matters on phones with little memory. On phones without a mouse,
inline music is reached with the arrow keys and played with the center key.

          --{{0}}--
The sounds are the FluidR3 sound fonts of abcjs from GitHub. Browsers that
cannot connect to GitHub, like Firefox 48 with its old certificates, get them
from a copy on jsDelivr instead. Other sound fonts can be set with the `synth`
option. Its JSON value contains commas, so it is put into backticks, which
makes it one macro parameter.

``` abc  @ABCJS.renderWith(`synth='{"soundFontUrl": "https://paulrosen.github.io/midi-js-soundfonts/MusyngKite/", "soundFontVolumeMultiplier": 3}'`)
X: 1
T: MusyngKite sound font
M: 3/4
L: 1/4
K: C
C E G | c3 |]
```


## ABC Tutorial

You can search https://abcnotation.com for a vast amount of songs and resources.
Additionally, it might be helpful to have a look at the following videos:


!?[How to get started with abc notaion](https://www.youtube.com/watch?v=jwzzueA5siQ&list=PLfRXRZpfgshJU-1rDD91AP1SF13VHYqbh)

!?[How to understand abc notation ... the basics](https://www.youtube.com/watch?v=H8hWKP5cEXE&list=PLfRXRZpfgshJU-1rDD91AP1SF13VHYqbh&index=2)

!?[How to understand abc notation ... next steps](https://www.youtube.com/watch?v=u6_tjcKE42A&list=PLfRXRZpfgshJU-1rDD91AP1SF13VHYqbh&index=3)

!?[How to become an EasyABC virtuoso ... tips & tricks](https://www.youtube.com/watch?v=u6_tjcKE42A&list=PLfRXRZpfgshJU-1rDD91AP1SF13VHYqbh&index=3)

!?[How to include lyrics in abc notation](https://www.youtube.com/watch?v=RWNeCjid0zc&list=PLfRXRZpfgshJU-1rDD91AP1SF13VHYqbh&index=5)

!?[How to write abc notation for multiple voices (polyphony)](https://www.youtube.com/watch?v=HxLKo4HL19g&list=PLfRXRZpfgshJU-1rDD91AP1SF13VHYqbh&index=6)


## Implementation

          --{{0}}--
The macros only create a `<lia-abcjs>` web component, which is defined in
`dist/index.js`. The ABC code is passed as an escaped attribute, so that `<`,
`>`, `&`, quotes and backticks reach abcjs unchanged.

``` html
script:   https://cdn.jsdelivr.net/gh/liatemplates/abcjs@0.1.0/dist/index.js

@ABCJS.render: @ABCJS.renderWith( ,```@0```)

@ABCJS.renderWith
<script run-once modify="false" style="display: block">
"HTML: <lia-abcjs @'0 abc=\"" + "@'1".replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;") + "\"></lia-abcjs>"
</script>
@end

@ABCJS.eval: @ABCJS.evalWith( ,@0)

@ABCJS.evalWith
<script>
console.html("<lia-abcjs @'0 abc=\"" + "@'input".replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;") + "\"></lia-abcjs>")
"LIA: stop"
</script>
@end

@ABCJS.inline: @ABCJS.inlineWith( ,```@0```)

@ABCJS.inlineWith: <script run-once modify="false">"HTML: <lia-abcjs inline @'0 abc=\"" + "@'1".replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;") + "\"></lia-abcjs>"</script>

@ABCJS.play: @ABCJS.inlineWith(notes="false",```@0```)
```

### Development

The web component lives in `src/index.ts` and is bundled together with abcjs
and the web components polyfills into `dist/index.js`:

``` bash
npm install
npm run build   # esbuild bundles, SWC transpiles for Firefox 48
npm run check   # fails if the bundle uses syntax that Firefox 48 lacks
npm run watch   # rebuild on every change
```

`dist/index.js` has to be committed, LiaScript loads it directly from the
repository.
