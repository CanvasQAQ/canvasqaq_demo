const colors = {
  reset: '\x1b[0m',
  bold: '\x1b[1m',
  dim: '\x1b[2m',
  green: '\x1b[32m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
  magenta: '\x1b[35m',
  cyan: '\x1b[36m',
  red: '\x1b[31m'
}

const rows = [
  ['dataset.csv', '1,240', 'clean', '98.4%'],
  ['assay-a.tsv', '860', 'warning', '91.2%'],
  ['plate-07.xlsx', '2,018', 'clean', '99.1%'],
  ['bad-row.log', '13', 'error', '12.5%']
]

function write(line = '') {
  process.stdout.write(`${line}\n`)
}

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms))
}

function statusColor(status) {
  if (status === 'clean') return colors.green
  if (status === 'warning') return colors.yellow
  return colors.red
}

function progressBar(percent) {
  const width = 32
  const filled = Math.round((percent / 100) * width)
  return `${colors.cyan}${'#'.repeat(filled)}${colors.dim}${'-'.repeat(width - filled)}${colors.reset}`
}

async function main() {
  write(`${colors.bold}${colors.blue}Terminal rich output demo${colors.reset}`)
  write(`${colors.dim}Testing ANSI colors, live progress, tables, stderr, and dense logs.${colors.reset}`)
  write()

  for (let percent = 0; percent <= 100; percent += 5) {
    process.stdout.write(`\r${colors.magenta}Progress${colors.reset} [${progressBar(percent)}] ${String(percent).padStart(3)}%`)
    await sleep(80)
  }
  write('\n')

  write(`${colors.bold}Input files${colors.reset}`)
  write('+---------------+-------+----------+---------+')
  write('| file          | rows  | status   | quality |')
  write('+---------------+-------+----------+---------+')
  for (const [file, count, status, quality] of rows) {
    write(
      `| ${file.padEnd(13)} | ${count.padStart(5)} | ${statusColor(status)}${status.padEnd(8)}${colors.reset} | ${quality.padStart(7)} |`
    )
    await sleep(120)
  }
  write('+---------------+-------+----------+---------+')
  write()

  process.stderr.write(`${colors.yellow}warning:${colors.reset} assay-a.tsv has missing optional metadata\n`)
  await sleep(150)
  process.stderr.write(`${colors.red}error sample:${colors.reset} bad-row.log contains malformed rows, continuing demo\n`)

  write()
  for (let i = 1; i <= 24; i += 1) {
    write(`${colors.dim}[chunk ${String(i).padStart(2, '0')}]${colors.reset} streamed output line ${i}`)
    await sleep(25)
  }

  write()
  write(`${colors.green}${colors.bold}Done.${colors.reset} Rich terminal output demo completed.`)
}

main().catch((error) => {
  process.stderr.write(`${colors.red}fatal:${colors.reset} ${error instanceof Error ? error.message : String(error)}\n`)
  process.exitCode = 1
})
