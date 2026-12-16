// <lia-abcjs> - renders ABC music notation with abcjs and plays it.
//
// The bundle targets Firefox 48 (KaiOS 2.5): a polyfill provides custom
// elements there, and without native shadow DOM the music is rendered into the
// element itself with a global stylesheet (the shadow DOM polyfills rewrite
// class names and break the styling). The code avoids APIs that Gecko 48
// lacks (isConnected, NodeList.forEach, globalThis, ...).

import '@webcomponents/webcomponentsjs/bundles/webcomponents-ce.js'
import ABCJS from 'abcjs'
import audioCss from 'abcjs/abcjs-audio.css'

type Kind = 'bool' | 'number' | 'string' | 'json'

// Every option can be set as an attribute (`program="40"`) or as a comment
// line within the ABC code (`% program: 40`), the comment wins.
const OPTIONS: { [name: string]: Kind } = {
  // display
  notes: 'bool',
  audio: 'bool',
  inline: 'bool',
  label: 'string',
  responsive: 'bool',
  cursor: 'bool',
  warning: 'bool',
  debug: 'bool',
  download: 'bool',
  staffwidth: 'number',
  scale: 'number',
  transpose: 'number',
  tablature: 'json',
  chordGrid: 'string',
  jazzchords: 'bool',
  germanAlphabet: 'bool',
  // sound
  autoplay: 'bool',
  program: 'number',
  channel: 'number',
  tempo: 'number',
  swing: 'number',
  voicesOff: 'bool',
  chordsOff: 'bool',
  stereo: 'bool',
  metronome: 'bool',
  countIn: 'number',
  // raw abcjs parameters for renderAbc and for the synth
  params: 'json',
  synth: 'json',
}

const DEFAULTS: { [name: string]: any } = {
  notes: true,
  audio: true,
  responsive: true,
  cursor: true,
}

const LOWER: { [lower: string]: string } = {}
for (const name in OPTIONS) LOWER[name.toLowerCase()] = name

const CSS =
  audioCss +
  `
.lia-abcjs { display: block; width: 100%; white-space: normal; }
.lia-abcjs .abcjs-container > svg { width: 100%; height: 100%; }
.lia-abcjs-warnings { color: rgb(var(--color-failure, 200,0,0)); font-size: 0.85em; }
.lia-abcjs-download a { color: rgb(var(--color-highlight, 20,115,117)); font-size: 0.85em; }
.lia-abcjs .abcjs-inline-audio { background-color: rgb(var(--color-highlight, 66,66,66)); border-radius: var(--global-radius, 3px); }
.lia-abcjs .abcjs-inline-audio .abcjs-midi-progress-background { background-color: rgba(0,0,0,0.25); }
.lia-abcjs .abcjs-highlight { fill: rgb(var(--color-highlight, 20,115,117)); color: rgb(var(--color-highlight, 20,115,117)); }
.lia-abcjs .abcjs-cursor { stroke: rgb(var(--color-highlight, 20,115,117)); stroke-width: 2; }
.lia-abcjs.inline { display: inline-block; width: auto; cursor: pointer; vertical-align: baseline; border-radius: 4px; line-height: 1; }
.lia-abcjs.inline:focus, .lia-abcjs.inline:hover { outline: 2px solid rgba(var(--color-highlight, 20,115,117), 0.6); }
.lia-abcjs.inline.playing { outline: 2px solid rgb(var(--color-highlight, 20,115,117)); }
.lia-abcjs.inline .lia-abcjs-paper svg { display: block; }
.lia-abcjs.inline .lia-abcjs-label { padding: 0 0.2em; white-space: nowrap; }
.lia-abcjs.inline .lia-abcjs-label:before { content: "\\25B6\\00A0"; color: rgb(var(--color-highlight, 20,115,117)); }
.lia-abcjs.inline.playing .lia-abcjs-label:before { content: "\\25A0\\00A0"; }
`

const NATIVE_SHADOW = typeof HTMLElement.prototype.attachShadow === 'function'

function addGlobalStyle() {
  if (document.getElementById('lia-abcjs-style')) return
  const style = document.createElement('style')
  style.id = 'lia-abcjs-style'
  style.textContent = CSS
  document.head.appendChild(style)
}

// The default sound fonts of abcjs. Browsers with an old certificate store,
// like Firefox 48, cannot open github.io; they get the jsDelivr mirror, which
// serves the files that are already cached there (the repository is too big
// for jsDelivr to fetch the rest), so it is only the fallback.
const SOUNDFONT = 'https://paulrosen.github.io/midi-js-soundfonts/FluidR3_GM/'
const SOUNDFONT_MIRROR =
  'https://cdn.jsdelivr.net/gh/paulrosen/midi-js-soundfonts@master/FluidR3_GM/'

let soundfont = SOUNDFONT
let probed = false

function probeSoundfont() {
  if (probed) return
  probed = true
  try {
    const xhr = new XMLHttpRequest()
    xhr.open('HEAD', SOUNDFONT + 'acoustic_grand_piano-mp3/C4.mp3', true)
    xhr.onload = () => {
      if (xhr.status !== 200) soundfont = SOUNDFONT_MIRROR
    }
    xhr.onerror = () => {
      soundfont = SOUNDFONT_MIRROR
    }
    xhr.send()
  } catch (e) {
    soundfont = SOUNDFONT_MIRROR
  }
}

// only one tune plays at a time
let playing: any = null

function stop(synth: any) {
  // SynthController.play() toggles between playing and paused
  if (synth && synth.isStarted) synth.play()
  if (synth && synth.cursorControl) synth.cursorControl.reset()
}

function parse(name: string, raw: string) {
  raw = raw.trim()
  switch (OPTIONS[name]) {
    case 'bool':
      return raw === '' || /^(true|1|yes|on)$/i.test(raw)
    case 'number': {
      const n = parseFloat(raw)
      return isNaN(n) ? undefined : n
    }
    case 'json':
      try {
        return JSON.parse(raw)
      } catch (e) {
        console.warn('lia-abcjs: ' + name + ' requires JSON, got', raw)
        return undefined
      }
    default:
      return raw
  }
}

// drop undefined values, abcjs treats some present keys as set
function clean(obj: { [key: string]: any }) {
  const out: { [key: string]: any } = {}
  for (const key in obj) if (obj[key] !== undefined) out[key] = obj[key]
  return out
}

// short snippets like "C D E F" get the minimal header they need
function completeHeader(abc: string) {
  let header = ''
  if (!/^\s*X:/m.test(abc)) header += 'X:1\n'
  if (!/^\s*L:/m.test(abc)) header += 'L:1/4\n'
  if (!/^\s*K:/m.test(abc)) header += 'K:C\n'
  return header + abc.trim()
}

// a click on every beat, the first one louder
function metronome(beats: number) {
  const n = Math.max(1, Math.round(beats) || 4)
  const pitch = [76],
    volume = [60]
  for (let i = 1; i < n; i++) {
    pitch.push(77)
    volume.push(30)
  }
  return 'd'.repeat(n) + ' ' + pitch.join(' ') + ' ' + volume.join(' ')
}

function div(className: string) {
  const el = document.createElement('div')
  el.className = className
  return el
}

class LiaABCjs extends HTMLElement {
  private paper!: HTMLElement
  private box!: HTMLElement
  private controls!: HTMLElement
  private warnings!: HTMLElement
  private extra!: HTMLElement
  private label!: HTMLElement

  private source?: string
  private tune: any
  private synth: any
  private pending = false
  private dirty = true

  static get observedAttributes() {
    return ['abc'].concat(Object.keys(LOWER))
  }

  connectedCallback() {
    if (!this.box) {
      // read the ABC code before the element gets its own content
      if (this.source === undefined) this.source = this.textContent || ''

      let root: Node
      if (NATIVE_SHADOW) {
        root = this.attachShadow({ mode: 'open' })
        const style = document.createElement('style')
        style.textContent = CSS
        root.appendChild(style)
      } else {
        addGlobalStyle()
        while (this.firstChild) this.removeChild(this.firstChild)
        root = this
      }

      this.box = div('lia-abcjs')
      this.warnings = div('lia-abcjs-warnings')
      this.paper = div('lia-abcjs-paper')
      this.label = document.createElement('span')
      this.label.className = 'lia-abcjs-label'
      this.controls = div('lia-abcjs-audio')
      this.extra = div('lia-abcjs-download')

      this.box.appendChild(this.warnings)
      this.box.appendChild(this.paper)
      this.box.appendChild(this.label)
      this.box.appendChild(this.controls)
      this.box.appendChild(this.extra)
      root.appendChild(this.box)

      this.box.addEventListener('click', (e) => this.onInlineClick(e))
      this.box.addEventListener('keydown', (e) => {
        if (this.box.tabIndex === 0 && (e.key === 'Enter' || e.key === ' ')) {
          e.preventDefault()
          this.onInlineClick(e)
        }
      })
    }

    if (this.dirty) this.schedule()
  }

  disconnectedCallback() {
    // leaving the slide stops the music and frees the audio buffer
    this.release()
    this.dirty = true
  }

  attributeChangedCallback(name: string, oldValue: string, newValue: string) {
    if (oldValue === newValue) return
    this.dirty = true
    if (this.box) this.schedule()
  }

  // collect all changes of one task into one render
  private schedule() {
    if (this.pending) return
    this.pending = true
    setTimeout(() => {
      this.pending = false
      if (this.dirty) this.render()
    }, 0)
  }

  get abc(): string {
    const attr = this.getAttribute('abc')
    if (attr !== null) return attr
    if (this.source === undefined) this.source = this.textContent || ''
    return this.source
  }

  set abc(value: string) {
    this.setAttribute('abc', value)
  }

  private options(abc: string) {
    const o: { [name: string]: any } = {}
    for (const name in DEFAULTS) o[name] = DEFAULTS[name]

    for (const name in OPTIONS) {
      const value = this.getAttribute(name)
      if (value !== null) o[name] = parse(name, value)
    }

    const comment = /^[ \t]*%(?!%)[ \t]*([A-Za-z]+)[ \t]*:(.*)$/gm
    let match
    while ((match = comment.exec(abc))) {
      const name = LOWER[match[1].toLowerCase()]
      if (name) o[name] = parse(name, match[2])
    }
    return o
  }

  private render() {
    this.dirty = false
    this.release()

    const raw = this.abc
    const o = this.options(raw)
    const abc = o.inline ? completeHeader(raw) : raw

    this.box.className = o.inline ? 'lia-abcjs inline' : 'lia-abcjs'
    this.box.style.verticalAlign = ''
    this.style.display = o.inline ? 'inline-block' : 'block'
    this.paper.innerHTML = ''
    this.warnings.innerHTML = ''
    this.extra.innerHTML = ''
    this.controls.innerHTML = ''
    this.paper.style.display = o.notes ? 'block' : 'none'
    this.label.style.display = o.inline && (!o.notes || o.label) ? '' : 'none'
    this.label.textContent = o.label || ''

    if (o.inline) {
      this.box.setAttribute('role', 'button')
      this.box.setAttribute('aria-label', o.label || 'play: ' + raw.trim())
      this.box.tabIndex = 0
    } else {
      this.box.removeAttribute('role')
      this.box.removeAttribute('aria-label')
      this.box.removeAttribute('tabindex')
    }

    const params = clean(
      Object.assign(
        {
          add_classes: true,
          responsive: o.responsive && !o.inline ? 'resize' : undefined,
          viewportHorizontal: !o.responsive && !o.inline ? true : undefined,
          showDebug: o.debug ? ['grid', 'box'] : undefined,
          clickListener: o.inline ? undefined : (el: any) => this.playNote(el),
          tablature: o.tablature,
          staffwidth: o.staffwidth,
          scale: o.scale,
          visualTranspose: o.transpose,
          chordGrid: o.chordGrid,
          jazzchords: o.jazzchords,
          germanAlphabet: o.germanAlphabet,
        },
        o.inline
          ? {
              paddingtop: 1,
              paddingbottom: 1,
              paddingleft: 1,
              paddingright: 1,
              // a click plays the snippet, it does not select single notes
              selectTypes: false,
            }
          : {},
        o.params
      )
    )

    try {
      this.tune = ABCJS.renderAbc(o.notes ? this.paper : '*', abc, params)[0]
    } catch (e) {
      this.tune = undefined
      this.warnings.textContent = 'abcjs: ' + e
      return
    }
    if (!this.tune) return

    if (o.warning && this.tune.warnings && this.tune.warnings.length) {
      // abcjs returns its warnings as HTML snippets
      this.warnings.innerHTML = this.tune.warnings.join('<br>')
    }

    if (o.inline && o.notes) this.cropInline(o.scale || 1)

    const audioOptions = this.audioOptions(o)

    if (o.download) this.addDownload(audioOptions)

    if (!o.audio && !o.inline) return
    probeSoundfont()
    if (!ABCJS.synth.supportsAudio()) {
      this.controls.textContent = 'audio is not supported by this browser'
      return
    }

    try {
      // assigns midiPitches to the notes, so that a click plays them
      this.tune.setUpAudio(audioOptions)
    } catch (e) {}

    const synth = new ABCJS.synth.SynthController()
    const cursor = this.cursor(o, synth)
    if (o.inline) {
      synth.cursorControl = cursor
    } else {
      synth.load(this.controls, cursor, {
        displayLoop: true,
        displayRestart: true,
        displayPlay: true,
        displayProgress: true,
        displayWarp: true,
      })
    }

    // false: audio and sound fonts are only loaded when play is pressed
    synth.setTune(this.tune, false, audioOptions)
    this.synth = synth

    if (o.autoplay) synth.play()
  }

  private audioOptions(o: { [name: string]: any }) {
    const drum =
      o.metronome || o.countIn
        ? metronome(this.tune.getBeatsPerMeasure())
        : undefined

    const options = clean(
      Object.assign(
        {
          program: o.program,
          channel: o.channel,
          midiTranspose: o.transpose,
          voicesOff: o.voicesOff,
          chordsOff: o.chordsOff,
          pan: o.stereo ? [-0.5, 0.5] : undefined,
          swing: o.swing,
          qpm: o.tempo,
          drum: drum,
          drumIntro: o.countIn,
          drumOff: drum && !o.metronome ? true : undefined,
        },
        o.synth
      )
    )

    if (!options.soundFontUrl) {
      // read when play is pressed, the probe may finish after the rendering;
      // abcjs raises the volume only for its own URL, the mirror needs it too
      Object.defineProperty(options, 'soundFontUrl', {
        enumerable: true,
        get: () => soundfont,
      })
      options.soundFontVolumeMultiplier = 3
    }
    return options
  }

  private cursor(o: { [name: string]: any }, synth: any) {
    const self = this
    let line: Element | null = null
    let marked: Element[] = []

    function unmark() {
      for (let i = 0; i < marked.length; i++)
        marked[i].classList.remove('abcjs-highlight')
      marked = []
    }

    function done() {
      unmark()
      if (line && line.parentNode) line.parentNode.removeChild(line)
      line = null
      self.box.classList.remove('playing')
      if (playing === synth) playing = null
    }

    return {
      beatSubdivisions: 2,
      extraMeasuresAtBeginning: o.countIn || 0,
      onStart() {
        if (playing && playing !== synth) stop(playing)
        playing = synth
        self.box.classList.add('playing')

        const svg = o.cursor && o.notes ? self.paper.querySelector('svg') : null
        if (svg && !o.inline && !line) {
          line = document.createElementNS('http://www.w3.org/2000/svg', 'line')
          line.setAttribute('class', 'abcjs-cursor')
          svg.appendChild(line)
        }
      },
      onEvent(ev: any) {
        if (ev.measureStart && ev.left === null) return
        unmark()
        if (!o.cursor || !ev.elements) return

        for (let i = 0; i < ev.elements.length; i++) {
          for (let j = 0; j < ev.elements[i].length; j++) {
            ev.elements[i][j].classList.add('abcjs-highlight')
            marked.push(ev.elements[i][j])
          }
        }

        if (line) {
          line.setAttribute('x1', String(ev.left - 2))
          line.setAttribute('x2', String(ev.left - 2))
          line.setAttribute('y1', String(ev.top))
          line.setAttribute('y2', String(ev.top + ev.height))
        }
      },
      onFinished: done,
      reset: done,
    }
  }

  // Inline notes are set like music symbols in text (SMuFL text fonts): the
  // staff is 1em high (times scale) and its bottom line sits on the baseline,
  // ledger lines reach above and below like ascenders and descenders. The svg
  // is cut to the drawn music, without the empty rest of the staff. The staff
  // position comes from abcjs, so this also works with clef=none and
  // stafflines=0 or 1, where no five lines are drawn.
  private cropInline(scale: number) {
    const svg = this.paper.querySelector('svg') as SVGSVGElement | null
    if (!svg) return

    let staffY: number | undefined
    try {
      staffY = (this.tune as any).engraver.staffgroups[0].staffs[0].absoluteY
    } catch (e) {}
    if (typeof staffY !== 'number') return

    // abcjs: one pitch step is 30 * 93 / 720, the bottom line is pitch 2 (E)
    // and the top line pitch 10 (F)
    const step = (30 * 93) / 720
    const staffTop = staffY - 10 * step
    const staffBottom = staffY - 2 * step

    let top = staffTop,
      bottom = staffBottom,
      left = Infinity,
      right = 0,
      drawn = false
    const children = svg.children || svg.childNodes
    for (let i = 0; i < children.length; i++) {
      try {
        const box = (children[i] as SVGGraphicsElement).getBBox()
        if (!box.height && !box.width) continue
        drawn = true
        top = Math.min(top, box.y)
        bottom = Math.max(bottom, box.y + box.height)
      } catch (e) {}
    }
    // getBBox is 0 while the element is hidden, then keep the abcjs size
    if (!drawn) {
      svg.style.height = '3.2em'
      svg.style.width = 'auto'
      return
    }

    // the staff lines run over the full width, the music ends earlier
    const parts = svg.querySelectorAll(
      '.abcjs-note, .abcjs-rest, .abcjs-bar, .abcjs-clef, .abcjs-key-signature, .abcjs-time-signature, .abcjs-chord, .abcjs-lyric, .abcjs-annotation'
    )
    for (let i = 0; i < parts.length; i++) {
      try {
        const box = (parts[i] as SVGGraphicsElement).getBBox()
        if (!box.width) continue
        left = Math.min(left, box.x)
        right = Math.max(right, box.x + box.width)
      } catch (e) {}
    }
    const lines = svg.querySelector('.abcjs-staff') as SVGGraphicsElement | null
    if (lines) {
      try {
        const box = lines.getBBox()
        if (box.width) left = Math.min(left, box.x)
      } catch (e) {}
    }
    if (left === Infinity || !right) return

    const x = Math.max(0, left - 1)
    const y = top - 1
    const width = right + 2 - x
    const height = bottom + 1 - y
    const em = (staffBottom - staffTop) / scale

    svg.setAttribute('viewBox', [x, y, width, height].join(' '))
    svg.removeAttribute('width')
    svg.removeAttribute('height')
    svg.style.overflow = 'hidden'
    svg.style.width = (width / em).toFixed(3) + 'em'
    svg.style.height = (height / em).toFixed(3) + 'em'
    // abcjs gives the container the pixel size of the uncut svg
    this.paper.style.height = ''
    this.paper.style.width = ''

    // the box ends at the lowest drawn point, the bottom staff line goes up
    // to the baseline
    this.box.style.verticalAlign = (-(y + height - staffBottom) / em).toFixed(3) + 'em'
  }

  private addDownload(audioOptions: { [name: string]: any }) {
    try {
      const title =
        (this.tune.metaText && this.tune.metaText.title) || 'music'
      const link = ABCJS.synth.getMidiFile(
        this.tune,
        Object.assign({}, audioOptions, {
          midiOutputType: 'link',
          fileName: title.replace(/[^\w\- ]+/g, '').trim() || 'music',
          downloadLabel: 'MIDI',
        })
      )
      this.extra.innerHTML = Array.isArray(link) ? link.join(' ') : link
    } catch (e) {
      console.warn('lia-abcjs: could not create MIDI file', e)
    }
  }

  private onInlineClick(e: Event) {
    if (this.box.tabIndex !== 0 || !this.synth) return
    e.preventDefault()
    e.stopPropagation()
    this.synth.play().catch((error: any) => {
      console.warn('lia-abcjs: cannot play', error)
      this.box.title = 'cannot play: ' + (error && error.message ? error.message : error)
    })
  }

  private playNote(abcElem: any) {
    if (!abcElem.midiPitches || !this.tune) return

    const synth = this.synth
    if (
      synth &&
      synth.isStarted &&
      synth.midiBuffer &&
      abcElem.currentTrackMilliseconds !== undefined
    ) {
      const ms = [].concat(abcElem.currentTrackMilliseconds)[0] as number
      synth.seek(ms / (synth.midiBuffer.duration * 1000))
      return
    }

    ABCJS.synth
      .playEvent(
        abcElem.midiPitches,
        abcElem.midiGraceNotePitches,
        this.tune.millisecondsPerMeasure()
      )
      .catch((error: any) => console.warn('lia-abcjs: cannot play note', error))
  }

  private release() {
    const synth = this.synth
    if (!synth) return
    this.synth = undefined
    if (synth.cursorControl && synth.cursorControl.reset)
      synth.cursorControl.reset()
    try {
      synth.destroy()
    } catch (e) {}
    synth.isStarted = false
  }
}

if (!customElements.get('lia-abcjs')) customElements.define('lia-abcjs', LiaABCjs)

// HTML for a <lia-abcjs> element, used by the macros: the ABC code goes into an
// escaped attribute, so that <, >, &, quotes and backticks survive unchanged.
;(window as any).LiaABCjs = {
  html(attributes: string, abc: string) {
    const escaped = String(abc)
      .replace(/&/g, '&amp;')
      .replace(/"/g, '&quot;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
    return '<lia-abcjs ' + (attributes || '') + ' abc="' + escaped + '"></lia-abcjs>'
  },
}
