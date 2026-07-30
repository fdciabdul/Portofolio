<script setup lang="ts">
import { nextTick, ref } from 'vue'
import { useWindowManager } from '../useWindowManager'

const { openWindow, closeWindow } = useWindowManager()

interface Line {
  text: string
  dim?: boolean
}

const BANNER = [
  'Microsoft Windows [Version 6.1.7601]',
  'Copyright (c) 2009 Microsoft Corporation.  All rights reserved.',
  '',
]

const FS: Record<string, string[]> = {
  desktop: ['About Me', 'Projects', 'CV', 'Contact Me', 'Paint', 'Notepad', 'Games', 'GitHub', 'LinkedIn', 'Writing', 'Recycle Bin'],
}

const KNOWN_APPS = ['about', 'projects', 'contact', 'computer', 'paint', 'notepad', 'games', 'cv', 'recycle', 'calculator', 'cmd', 'controlpanel']

const lines = ref<Line[]>(BANNER.map((text) => ({ text })))
const input = ref('')
const scrollRef = ref<HTMLDivElement | null>(null)
const promptText = 'C:\\Users\\Abdul>'

function print(text: string, dim = false) {
  for (const l of text.split('\n')) lines.value.push({ text: l, dim })
}

async function scrollDown() {
  await nextTick()
  scrollRef.value?.scrollTo({ top: scrollRef.value.scrollHeight })
}

function run(raw: string) {
  const cmdline = raw.trim()
  lines.value.push({ text: `${promptText}${raw}` })
  if (!cmdline) return
  const [cmd, ...args] = cmdline.split(/\s+/)
  const c = cmd!.toLowerCase()

  switch (c) {
    case 'help':
      print(
        [
          'DIR             Lists desktop shortcuts.',
          'ECHO            Displays a message.',
          'VER             Displays the Windows version.',
          'CLS             Clears the screen.',
          'WHOAMI          Displays the current user.',
          'DATE / TIME     Displays the current date / time.',
          'IPCONFIG        Displays network configuration.',
          'SYSTEMINFO      Displays machine information.',
          'START <app>     Opens an app (' + KNOWN_APPS.slice(0, 5).join(', ') + ', ...).',
          'EXIT            Closes this window.',
        ].join('\n'),
      )
      break
    case 'ver':
      print('Microsoft Windows [Version 6.1.7601]')
      break
    case 'echo':
      print(args.join(' '))
      break
    case 'cls':
      lines.value = []
      break
    case 'whoami':
      print('desktop\\abdul')
      break
    case 'date':
      print('The current date is: ' + new Date().toLocaleDateString())
      break
    case 'time':
      print('The current time is: ' + new Date().toLocaleTimeString())
      break
    case 'dir':
      print(' Volume in drive C has no label.')
      print(' Directory of C:\\Users\\Abdul\\Desktop\n')
      for (const name of FS.desktop!) {
        print(`${new Date().toLocaleDateString()}  10:00    <DIR>          ${name}`)
      }
      print(`               ${FS.desktop!.length} Dir(s)   2,147,483,647 bytes free`)
      break
    case 'ipconfig':
      print(
        'Windows IP Configuration\n\n' +
          'Ethernet adapter Local Area Connection:\n\n' +
          '   Connection-specific DNS Suffix  . : lan\n' +
          '   IPv4 Address. . . . . . . . . . . : 192.168.1.7\n' +
          '   Subnet Mask . . . . . . . . . . . : 255.255.255.0\n' +
          '   Default Gateway . . . . . . . . . : 192.168.1.1',
      )
      break
    case 'systeminfo':
      print(
        'Host Name:                 DESKTOP-ABDUL\n' +
          'OS Name:                   Microsoft Windows 7 Professional\n' +
          'OS Version:                6.1.7601 Service Pack 1 Build 7601\n' +
          'System Manufacturer:       EmulatorJS\n' +
          'System Model:              Browser VM\n' +
          'System Type:               x64-based PC\n' +
          'Total Physical Memory:     8,192 MB',
      )
      break
    case 'start': {
      const app = (args[0] ?? '').toLowerCase()
      if (KNOWN_APPS.includes(app)) {
        print(`Starting ${app}...`)
        openWindow(app)
      } else {
        print(`START: unknown app '${args[0] ?? ''}'. Try one of: ${KNOWN_APPS.join(', ')}`)
      }
      break
    }
    case 'exit':
      closeWindow('cmd')
      return
    default:
      print(`'${cmd}' is not recognized as an internal or external command,`)
      print('operable program or batch file.')
  }
}

function onKeydown(e: KeyboardEvent) {
  if (e.key !== 'Enter') return
  run(input.value)
  input.value = ''
  scrollDown()
}
</script>

<template>
  <div class="cmd-app" @click="($refs.cmdInput as HTMLInputElement)?.focus()">
    <div ref="scrollRef" class="cmd-scroll">
      <div v-for="(l, i) in lines" :key="i" class="cmd-line" :class="{ dim: l.dim }">
        {{ l.text || ' ' }}
      </div>
      <div class="cmd-input-row">
        <span class="cmd-prompt">{{ promptText }}</span>
        <input
          ref="cmdInput"
          v-model="input"
          class="cmd-input"
          type="text"
          spellcheck="false"
          autocomplete="off"
          @keydown="onKeydown"
        />
      </div>
    </div>
  </div>
</template>

<style scoped>
.cmd-app {
  height: 100%;
  background: #0c0c0c;
  color: #cccccc;
  font-family: 'Consolas', 'Lucida Console', 'Courier New', monospace;
  font-size: 13px;
  cursor: text;
}
.cmd-scroll {
  height: 100%;
  overflow-y: auto;
  padding: 4px 8px 10px;
  box-sizing: border-box;
}
.cmd-line {
  white-space: pre-wrap;
  word-break: break-all;
  line-height: 1.25;
}
.cmd-line.dim {
  color: #888;
}
.cmd-input-row {
  display: flex;
  align-items: baseline;
}
.cmd-prompt {
  white-space: pre;
}
.cmd-input {
  flex: 1;
  min-width: 0;
  background: transparent;
  border: none;
  outline: none;
  color: inherit;
  font: inherit;
  padding: 0;
  caret-color: #cccccc;
}
</style>
